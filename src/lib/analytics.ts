import { supabase } from "@/lib/supabase";

/**
 * Privacy-friendly visitor analytics.
 *  - no cookies, no IP address, no fingerprinting: just a random id kept in localStorage
 *  - respects "Do Not Track", ignores bots, ignores the signed-in admin
 *  - fire-and-forget: tracking can never break or slow the site
 */

export type EventType = "view" | "section" | "click";
export type DeviceType = "mobile" | "tablet" | "desktop";

const VID_KEY = "mda_vid";
const SID_KEY = "mda_sid";

let memoryVid: string | null = null;
let memorySid: string | null = null;
let freshVisitor = false;
let firstViewSent = false;

/** Set by <AnalyticsTracker/> when an admin session exists — the owner's own visits are not counted. */
let ignoreSession = false;
export function setIgnoreTracking(value: boolean) {
  ignoreSession = value;
}

function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function visitorId(): string {
  try {
    let id = localStorage.getItem(VID_KEY);
    if (!id) {
      id = randomId();
      localStorage.setItem(VID_KEY, id);
      freshVisitor = true;
    }
    return id;
  } catch {
    if (!memoryVid) {
      memoryVid = randomId();
      freshVisitor = true;
    }
    return memoryVid;
  }
}

function sessionId(): string {
  try {
    let id = sessionStorage.getItem(SID_KEY);
    if (!id) {
      id = randomId();
      sessionStorage.setItem(SID_KEY, id);
    }
    return id;
  } catch {
    return (memorySid ??= randomId());
  }
}

const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|axios|node-fetch/i;

export function parseUserAgent(ua: string): { device: DeviceType; browser: string; os: string } {
  const device: DeviceType = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))
    ? "tablet"
    : /Mobi|iPhone|iPod|Android/i.test(ua)
      ? "mobile"
      : "desktop";

  let browser = "Other";
  if (/FBAN|FBAV|Instagram|Line\//i.test(ua)) browser = "In-app";
  else if (/Edg(e|A|iOS)?\//.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/.test(ua)) browser = "Opera";
  else if (/SamsungBrowser/.test(ua)) browser = "Samsung";
  else if (/Firefox\/|FxiOS/.test(ua)) browser = "Firefox";
  else if (/Chrome\/|CriOS/.test(ua)) browser = "Chrome";
  else if (/Safari\//.test(ua)) browser = "Safari";

  let os = "Other";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/CrOS/i.test(ua)) os = "ChromeOS";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  return { device, browser, os };
}

function shouldTrack(): boolean {
  if (typeof window === "undefined" || ignoreSession) return false;
  const nav = navigator as Navigator & { doNotTrack?: string; msDoNotTrack?: string };
  const winDnt = (window as Window & { doNotTrack?: string }).doNotTrack;
  if (nav.doNotTrack === "1" || winDnt === "1" || nav.msDoNotTrack === "1") return false;
  if (nav.webdriver) return false;
  if (BOT_RE.test(nav.userAgent)) return false;
  const path = window.location.pathname;
  if (path.startsWith("/admin") || path.startsWith("/reset-password")) return false;
  return true;
}

function referrerInfo(): { host: string | null; full: string | null } {
  try {
    if (!document.referrer) return { host: null, full: null };
    const url = new URL(document.referrer);
    if (url.host === window.location.host) return { host: null, full: null };
    return { host: url.host.replace(/^www\./, "").slice(0, 200), full: `${url.origin}${url.pathname}`.slice(0, 500) };
  } catch {
    return { host: null, full: null };
  }
}

export function track(type: EventType, lang: string, target?: string) {
  if (!shouldTrack()) return;
  try {
    const ua = parseUserAgent(navigator.userAgent);
    const vid = visitorId();
    const isNew = type === "view" && freshVisitor && !firstViewSent;
    if (type === "view") firstViewSent = true;
    const ref = type === "view" ? referrerInfo() : { host: null, full: null };

    const row = {
      type,
      visitor_id: vid,
      session_id: sessionId(),
      path: window.location.pathname.slice(0, 200),
      target: target ? target.slice(0, 300) : null,
      referrer_host: ref.host,
      referrer: ref.full,
      device: ua.device,
      browser: ua.browser,
      os: ua.os,
      lang: lang === "fr" || lang === "ar" ? lang : "en",
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone?.slice(0, 64) ?? null,
      screen_w: Math.round(window.screen?.width ?? window.innerWidth) || null,
      is_new: isNew,
    };
    void supabase
      .from("analytics_events")
      .insert(row as never)
      .then(
        () => undefined,
        () => undefined,
      );
  } catch {
    /* analytics must never break the site */
  }
}
