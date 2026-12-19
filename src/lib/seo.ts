import type { Education, Experience, Profile, Project, SiteSettingsLike, Skill, SocialLink } from "@/data/types";
import { externalUrl } from "@/lib/links";

/**
 * Pure SEO builders (no I/O): meta tags, hreflang, Open Graph, JSON-LD, sitemap, robots.
 * Shared by the server loader (SSR <head>) and the /sitemap.xml and /robots.txt routes.
 */

export type SeoLang = "en" | "fr" | "ar";
export const SEO_LANGS: SeoLang[] = ["en", "fr", "ar"];

export type SeoContent = {
  settings: SiteSettingsLike;
  profile: Profile;
  socials: SocialLink[];
  skills: Skill[];
  projects: Project[];
  education: Education[];
  experience: Experience[];
};

export type SeoMeta = {
  lang: SeoLang;
  title: string;
  description: string;
  keywords: string;
  canonical: string;
  alternates: { hreflang: string; href: string }[];
  image: { url: string; width?: number; height?: number; alt: string };
  locale: string;
  alternateLocales: string[];
  siteName: string;
  firstName: string;
  lastName: string;
  /** JSON-LD graph, already serialised (server → client safe). */
  jsonLd: string;
};

const LOCALES: Record<SeoLang, string> = { en: "en_US", fr: "fr_FR", ar: "ar_AR" };
const PROJECTS_LABEL: Record<SeoLang, string> = { en: "Projects", fr: "Projets", ar: "المشاريع" };

export function isSeoLang(v: unknown): v is SeoLang {
  return v === "en" || v === "fr" || v === "ar";
}

/** "example.com/" → "https://example.com"; rejects anything that is not a plain http(s) origin. */
export function normalizeSiteUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  let v = value.trim();
  if (!v || /\[YOUR/i.test(v)) return null;
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  try {
    const url = new URL(v);
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".") && url.hostname !== "localhost") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function pick(row: object | null | undefined, key: string, lang: SeoLang): string {
  if (!row) return "";
  const r = row as Record<string, unknown>;
  const localized = lang === "en" ? null : r[`${key}_${lang}`];
  const base = r[key];
  const v = typeof localized === "string" && localized.trim() ? localized : base;
  return typeof v === "string" ? v.trim() : "";
}

function absolute(origin: string, value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith("//")) return `https:${v}`;
  if (v.startsWith("/")) return `${origin}${v}`;
  return null;
}

export function languageUrl(origin: string, lang: SeoLang): string {
  return lang === "en" ? `${origin}/` : `${origin}/?lang=${lang}`;
}

/** "Mohamed Dah Agove" → "MDA" (only for Latin names of 2–4 words). Used as the brand alias. */
export function nameAlias(name: string): string | null {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length < 2 || words.length > 4) return null;
  if (!words.every((w) => /^[A-Za-z\u00C0-\u024F]/.test(w))) return null;
  return words.map((w) => (w[0] ?? "").toUpperCase()).join("");
}

function compact<T extends Record<string, unknown>>(obj: T): T {
  Object.keys(obj).forEach((k) => {
    const v = obj[k];
    if (v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) delete obj[k];
  });
  return obj;
}

export function latestUpdate(content: SeoContent): string | undefined {
  const dates = [
    content.profile.updated_at,
    content.settings.updated_at,
    ...content.projects.map((p) => (p as { updated_at?: string }).updated_at),
  ].filter((d): d is string => typeof d === "string" && !Number.isNaN(Date.parse(d)));
  if (dates.length === 0) return undefined;
  return new Date(Math.max(...dates.map((d) => Date.parse(d)))).toISOString();
}

export function buildSeo(origin: string, lang: SeoLang, content: SeoContent): SeoMeta {
  const { settings, profile, socials, skills, projects, education } = content;

  const name = pick(profile, "full_name", lang) || profile.full_name;
  const headline = pick(profile, "headline", lang);
  const bio = pick(profile, "bio", lang);
  const title = pick(settings, "site_title", lang) || settings.site_title || name;
  const description = (pick(settings, "site_description", lang) || bio || headline).replace(/\s+/g, " ").trim();
  const keywords = pick(settings, "keywords", lang);

  const canonical = languageUrl(origin, lang);
  const alternates = [
    ...SEO_LANGS.map((l) => ({ hreflang: l, href: languageUrl(origin, l) })),
    { hreflang: "x-default", href: languageUrl(origin, "en") },
  ];

  const customImage = absolute(origin, settings.og_image_url);
  const image = customImage
    ? { url: customImage, alt: [name, headline].filter(Boolean).join(" — ") }
    : { url: `${origin}/og-image.png`, width: 1200, height: 630, alt: [name, headline].filter(Boolean).join(" — ") };

  const nameParts = name.split(/\s+/).filter(Boolean);
  const lastName = nameParts.length > 1 ? (nameParts[nameParts.length - 1] ?? "") : "";
  const firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : name;

  // ---- structured data ---------------------------------------------------
  const personId = `${origin}/#person`;
  const websiteId = `${origin}/#website`;

  const sameAs = Array.from(
    new Set(
      [
        externalUrl(profile.github_url),
        externalUrl(profile.linkedin_url),
        ...socials.map((s) => externalUrl(s.url)),
      ].filter((u): u is string => !!u && /^https?:\/\//i.test(u)),
    ),
  );

  const loc = pick(profile, "location", lang);
  const locParts = loc.split(/[,،]/).map((s) => s.trim()).filter(Boolean);
  const address = locParts.length
    ? compact({
        "@type": "PostalAddress",
        addressLocality: locParts.length > 1 ? locParts[0] : undefined,
        addressCountry: locParts.length > 1 ? locParts[locParts.length - 1] : locParts[0],
      })
    : undefined;

  const siteName = pick(profile, "full_name", "en") || profile.full_name;
  const alias = nameAlias(siteName);
  const otherNames = Array.from(
    new Set(
      [alias, alias ? `${name} (${alias})` : null, ...SEO_LANGS.map((l) => pick(profile, "full_name", l))].filter(
        (n): n is string => !!n && n !== name,
      ),
    ),
  );

  const person = compact({
    "@type": "Person",
    "@id": personId,
    name,
    alternateName: otherNames.length ? otherNames : undefined,
    url: `${origin}/`,
    image: absolute(origin, profile.profile_image) ?? undefined,
    jobTitle: headline,
    description: bio || description,
    address,
    sameAs,
    knowsAbout: Array.from(new Set(skills.map((s) => pick(s, "name", lang)).filter(Boolean))).slice(0, 30),
    alumniOf: education
      .map((e) => pick(e, "institution", lang))
      .filter(Boolean)
      .map((n) => ({ "@type": "EducationalOrganization", name: n })),
  });

  const website = compact({
    "@type": "WebSite",
    "@id": websiteId,
    url: `${origin}/`,
    // One site = one name in every language; the other spellings are alternates.
    name: siteName,
    alternateName: Array.from(
      new Set(
        [alias, alias ? `${siteName} (${alias})` : null, ...SEO_LANGS.map((l) => pick(profile, "full_name", l))].filter(
          (n): n is string => !!n && n !== siteName,
        ),
      ),
    ),
    description,
    inLanguage: SEO_LANGS,
    publisher: { "@id": personId },
  });

  const modified = latestUpdate(content);
  const page = compact({
    "@type": "ProfilePage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: lang,
    isPartOf: { "@id": websiteId },
    about: { "@id": personId },
    mainEntity: { "@id": personId },
    primaryImageOfPage: { "@type": "ImageObject", url: image.url },
    dateModified: modified,
  });

  const projectList = compact({
    "@type": "ItemList",
    "@id": `${origin}/#projects`,
    name: PROJECTS_LABEL[lang],
    numberOfItems: projects.length,
    itemListElement: projects.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: compact({
        "@type": "CreativeWork",
        name: pick(p, "title", lang) || p.title,
        description: pick(p, "short_description", lang) || pick(p, "full_description", lang),
        url: externalUrl(p.live_url) ?? `${origin}/#projects`,
        image: absolute(origin, p.image_url) ?? undefined,
        keywords: Array.isArray(p.technologies) ? p.technologies.join(", ") : undefined,
        genre: pick(p, "category", lang),
        inLanguage: lang,
        creator: { "@id": personId },
      }),
    })),
  });

  return {
    lang,
    title,
    description,
    keywords,
    canonical,
    alternates,
    image,
    locale: LOCALES[lang],
    alternateLocales: SEO_LANGS.filter((l) => l !== lang).map((l) => LOCALES[l]),
    siteName: name,
    firstName,
    lastName,
    jsonLd: JSON.stringify({ "@context": "https://schema.org", "@graph": [website, person, page, projectList] }),
  };
}

/** Everything that goes in <head> for the home page, as TanStack Router head() entries. */
export function seoHead(seo: SeoMeta) {
  const meta: Record<string, string>[] = [
    { title: seo.title },
    { name: "description", content: seo.description },
    ...(seo.keywords ? [{ name: "keywords", content: seo.keywords }] : []),
    { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
    { name: "googlebot", content: "index, follow, max-image-preview:large, max-snippet:-1" },
    { name: "author", content: seo.siteName },
    { name: "application-name", content: seo.siteName },
    { name: "apple-mobile-web-app-title", content: seo.siteName },
    { property: "og:type", content: "profile" },
    { property: "og:site_name", content: seo.siteName },
    { property: "og:title", content: seo.title },
    { property: "og:description", content: seo.description },
    { property: "og:url", content: seo.canonical },
    { property: "og:locale", content: seo.locale },
    ...seo.alternateLocales.map((l) => ({ property: "og:locale:alternate", content: l })),
    { property: "og:image", content: seo.image.url },
    { property: "og:image:secure_url", content: seo.image.url },
    ...(seo.image.width ? [{ property: "og:image:width", content: String(seo.image.width) }] : []),
    ...(seo.image.height ? [{ property: "og:image:height", content: String(seo.image.height) }] : []),
    { property: "og:image:alt", content: seo.image.alt },
    { property: "profile:first_name", content: seo.firstName },
    ...(seo.lastName ? [{ property: "profile:last_name", content: seo.lastName }] : []),
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: seo.title },
    { name: "twitter:description", content: seo.description },
    { name: "twitter:image", content: seo.image.url },
    { name: "twitter:image:alt", content: seo.image.alt },
  ];
  const links = [
    { rel: "canonical", href: seo.canonical },
    ...seo.alternates.map((a) => ({ rel: "alternate", hreflang: a.hreflang, href: a.href })),
  ];
  const scripts = [{ type: "application/ld+json", children: seo.jsonLd }];
  return { meta, links, scripts };
}

/* -------------------------------------------------------------- sitemap */
const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function buildSitemap(origin: string, lastmod?: string): string {
  const alt = [
    ...SEO_LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${xml(languageUrl(origin, l))}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${xml(languageUrl(origin, "en"))}"/>`,
  ].join("\n");
  const urls = SEO_LANGS.map(
    (l) => `  <url>
    <loc>${xml(languageUrl(origin, l))}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
    <changefreq>weekly</changefreq>
    <priority>${l === "en" ? "1.0" : "0.9"}</priority>
${alt}
  </url>`,
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

export function buildRobots(origin: string): string {
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /reset-password

Sitemap: ${origin}/sitemap.xml
`;
}
