import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { localizedValue } from "@/lib/localized";
import { useSiteSettings } from "@/lib/portfolio";
import { isValidColor, readableForeground } from "@/lib/color";

/**
 * Applies the dashboard "Site Settings" (and the profile) to the live document:
 * browser-tab title, SEO / social meta tags, JSON-LD, favicon and brand colours.
 * Renders nothing. Everything is reverted to the built-in defaults when a field is emptied.
 */

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

const COLOR_VARS = {
  primary: ["--primary", "--ring", "--sidebar-ring"],
  primaryFg: ["--primary-foreground"],
  accent: ["--mint"],
  accentFg: ["--mint-foreground"],
} as const;

function setVars(names: readonly string[], value: string | null) {
  const root = document.documentElement;
  names.forEach((n) => {
    if (value) root.style.setProperty(n, value);
    else root.style.removeProperty(n);
  });
}

export function SiteSettingsApplier() {
  const { lang } = useI18n();
  const { data: settings } = useSiteSettings();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // ---- brand colours (every page, including the dashboard) -----------------
  useEffect(() => {
    const primary = settings.primary_color?.trim() ?? "";
    const accent = settings.accent_color?.trim() ?? "";
    const okPrimary = primary && isValidColor(primary);
    const okAccent = accent && isValidColor(accent);
    setVars(COLOR_VARS.primary, okPrimary ? primary : null);
    setVars(COLOR_VARS.primaryFg, okPrimary ? readableForeground(primary) : null);
    setVars(COLOR_VARS.accent, okAccent ? accent : null);
    setVars(COLOR_VARS.accentFg, okAccent ? readableForeground(accent) : null);
  }, [settings.primary_color, settings.accent_color]);

  // ---- favicon (replaces every <link rel="icon"> + the touch icon; restores defaults when emptied) ----
  useEffect(() => {
    const links = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"]'));
    const custom = settings.favicon_url?.trim();
    links.forEach((link) => {
      if (link.dataset["defaultHref"] === undefined) {
        link.dataset["defaultHref"] = link.getAttribute("href") ?? "";
        link.dataset["defaultType"] = link.getAttribute("type") ?? "";
      }
      if (custom) {
        link.setAttribute("href", custom);
        link.removeAttribute("type");
      } else {
        link.setAttribute("href", link.dataset["defaultHref"] ?? "");
        if (link.dataset["defaultType"]) link.setAttribute("type", link.dataset["defaultType"]);
      }
    });
  }, [settings.favicon_url]);

  // ---- title / SEO (public pages only — the dashboard sets its own title) ----
  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/reset-password")) return;

    const apply = () => {
      const title = localizedValue(settings, "site_title", lang) || settings.site_title;
      const description =
        localizedValue(settings, "site_description", lang) || settings.site_description || "";
      if (title) {
        document.title = title;
        upsertMeta("property", "og:title", title);
        upsertMeta("name", "twitter:title", title);
      }
      if (description) {
        upsertMeta("name", "description", description);
        upsertMeta("property", "og:description", description);
        upsertMeta("name", "twitter:description", description);
      }
    };

    apply();
    // The router re-writes <title> right after navigation; re-assert ours once it settled.
    const timer = window.setTimeout(apply, 150);
    return () => window.clearTimeout(timer);
  }, [pathname, lang, settings]);

  return null;
}
