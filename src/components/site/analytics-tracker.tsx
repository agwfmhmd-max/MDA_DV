import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import { setIgnoreTracking, track } from "@/lib/analytics";

const SECTIONS = ["home", "about", "education", "experience", "skills", "projects", "contact"];

/** Records page views, viewed sections and outbound link clicks. Renders nothing. */
export function AnalyticsTracker() {
  const { lang } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const langRef = useRef(lang);
  langRef.current = lang;
  const sessionChecked = useRef<Promise<void> | null>(null);

  // Ignore the owner: any signed-in session means "this is the admin browsing".
  useEffect(() => {
    sessionChecked.current = supabase.auth.getSession().then(({ data }) => {
      setIgnoreTracking(!!data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setIgnoreTracking(!!session));
    return () => sub.subscription.unsubscribe();
  }, []);

  // One page view per navigation.
  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/reset-password")) return;
    let cancelled = false;
    void (sessionChecked.current ?? Promise.resolve()).then(() => {
      if (!cancelled) track("view", langRef.current);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Which sections people actually reach (once each per page load).
  useEffect(() => {
    if (pathname !== "/") return;
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = (entry.target as HTMLElement).id;
          if (entry.isIntersecting && !seen.has(id)) {
            seen.add(id);
            observer.unobserve(entry.target);
            void (sessionChecked.current ?? Promise.resolve()).then(() => track("section", langRef.current, id));
          }
        });
      },
      { threshold: 0.4 },
    );
    const timer = window.setTimeout(() => {
      SECTIONS.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }, 600);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [pathname]);

  // Outbound link clicks (projects, social links, e-mail...).
  useEffect(() => {
    let last = "";
    let lastAt = 0;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      let target: string | null = null;
      if (href.startsWith("mailto:")) target = "mailto";
      else if (href.startsWith("tel:")) target = "tel";
      else {
        try {
          const url = new URL(href, window.location.href);
          if (url.origin !== window.location.origin) {
            target = `${url.host.replace(/^www\./, "")}${url.pathname === "/" ? "" : url.pathname}`;
          }
        } catch {
          /* ignore malformed links */
        }
      }
      if (!target) return;
      const now = Date.now();
      if (target === last && now - lastAt < 1000) return;
      last = target;
      lastAt = now;
      track("click", langRef.current, target);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
