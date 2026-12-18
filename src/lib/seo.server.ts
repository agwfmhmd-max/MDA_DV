import { createClient } from "@supabase/supabase-js";
import {
  fallbackEducation,
  fallbackExperience,
  fallbackProfile,
  fallbackProjects,
  fallbackSiteSettings,
  fallbackSkills,
  fallbackSocialLinks,
  fallbackStats,
} from "@/data/fallback";
import type { Education, Experience, Profile, Project, SiteSettingsLike, Skill, SocialLink, Stat } from "@/data/types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabase-config";
import { normalizeSiteUrl, type SeoContent } from "./seo";

/**
 * Server-only data access for SEO + server-side rendering of the public page.
 * Uses the publishable key (public read policies only) and never throws: any failure
 * falls back to the built-in content so the site can always render.
 */

export type HomeContent = SeoContent & { stats: Stat[] };

const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(2500) }) },
});

async function rows<T>(table: string): Promise<T[] | null> {
  try {
    const { data, error } = await client.from(table).select("*").order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return null;
    return data as T[];
  } catch {
    return null;
  }
}

async function single<T>(table: string): Promise<T | null> {
  try {
    const { data, error } = await client.from(table).select("*").limit(1).maybeSingle();
    if (error) return null;
    return (data as T | null) ?? null;
  } catch {
    return null;
  }
}

let cache: { at: number; value: HomeContent } | null = null;
const TTL_MS = 60_000;

export async function loadHomeContent(): Promise<HomeContent> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.value;

  const [settings, profile, education, experience, skills, projects, socials, stats] = await Promise.all([
    single<SiteSettingsLike>("site_settings"),
    single<Profile>("profile"),
    rows<Education>("education"),
    rows<Experience>("experience"),
    rows<Skill>("skills"),
    rows<Project>("projects"),
    rows<SocialLink>("social_links"),
    rows<Stat>("stats"),
  ]);

  const value: HomeContent = {
    settings: settings ?? fallbackSiteSettings,
    profile: profile ?? fallbackProfile,
    education: education ?? fallbackEducation,
    experience: experience ?? fallbackExperience,
    skills: skills ?? fallbackSkills,
    projects: (projects ?? fallbackProjects).map((p) => ({
      ...p,
      technologies: Array.isArray(p.technologies) ? p.technologies : [],
    })),
    socials: (socials ?? fallbackSocialLinks).filter((l) => l.enabled),
    stats: stats ?? fallbackStats,
  };
  cache = { at: Date.now(), value };
  return value;
}

/**
 * The public origin used for canonical URLs, sitemap and social tags.
 * Priority: dashboard "Site URL" → SITE_URL env var → the host that served this request.
 */
export function resolveOrigin(settings: SiteSettingsLike, requestUrl: URL, forwardedHost?: string, forwardedProto?: string): string {
  const fromSettings = normalizeSiteUrl(settings.site_url);
  if (fromSettings) return fromSettings;

  const fromEnv = normalizeSiteUrl(process.env["SITE_URL"] ?? process.env["VITE_SITE_URL"]);
  if (fromEnv) return fromEnv;

  const host = (forwardedHost?.split(",")[0] ?? requestUrl.host).trim();
  const isLocal = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(host);
  const proto = (forwardedProto?.split(",")[0] ?? (isLocal ? requestUrl.protocol.replace(":", "") : "https")).trim();
  return `${proto}://${host}`;
}
