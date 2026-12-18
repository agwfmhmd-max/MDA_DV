import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";
import { z } from "zod";
import { buildSeo, isSeoLang, type SeoLang, type SeoMeta } from "./seo";
import { loadHomeContent, resolveOrigin, type HomeContent } from "./seo.server";

export type HomePayload = { seo: SeoMeta; content: HomeContent };

/**
 * Called by the home route loader (during SSR, and on client navigation).
 * Returns the <head> data (title, description, canonical, hreflang, Open Graph, JSON-LD)
 * together with the database content, so the very first HTML already contains the real text.
 */
export const getHomePayload = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ lang: z.enum(["en", "fr", "ar"]).default("en") }).parse(data ?? {}))
  .handler(async ({ data }): Promise<HomePayload> => {
    const lang: SeoLang = isSeoLang(data.lang) ? data.lang : "en";
    const content = await loadHomeContent();
    const origin = resolveOrigin(
      content.settings,
      getRequestUrl(),
      getRequestHeader("x-forwarded-host"),
      getRequestHeader("x-forwarded-proto"),
    );
    return { seo: buildSeo(origin, lang, content), content };
  });
