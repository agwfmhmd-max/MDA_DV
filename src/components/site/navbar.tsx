import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useI18n, type Lang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useLocalized } from "@/lib/localized";
import { useProfile } from "@/lib/portfolio";
import { DeveloperLogin } from "./developer-login";

const SECTIONS = ["home", "about", "education", "experience", "skills", "projects", "contact"] as const;

const LANGS: Lang[] = ["en", "fr", "ar"];

/** "Mohamed Dah Agove" → "MDA" (max 3 letters). Works for any script. */
function initialsOf(name: string) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => Array.from(w)[0] ?? "")
    .join("");
  return Array.from(letters).slice(0, 3).join("").toUpperCase();
}

export function Navbar() {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const { tr } = useLocalized();
  const { data: profile } = useProfile();
  const [active, setActive] = useState<string>("home");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const clicks = useRef<number[]>([]);

  const fullName = tr(profile, "full_name") || profile.full_name;
  const words = fullName.split(/\s+/).filter(Boolean);
  const lastWord = words.length > 1 ? words[words.length - 1] : "";
  const firstWords = words.length > 1 ? words.slice(0, -1).join(" ") : fullName;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 140;
      let current = SECTIONS[0] as string;
      SECTIONS.forEach((s) => {
        const el = document.getElementById(s);
        if (el && el.offsetTop <= y) current = s;
      });
      setActive(current);
      setScrolled(window.scrollY > 24);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressRef.current?.style.setProperty("--progress", String(p));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "A" || e.key === "a")) {
        e.preventDefault();
        setLoginOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleLogoClick() {
    const now = Date.now();
    clicks.current = [...clicks.current, now].filter((ts) => now - ts < 2500);
    if (clicks.current.length >= 5) {
      clicks.current = [];
      setLoginOpen(true);
    }
  }

  return (
    <>
      {/* reading-progress hairline */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5" aria-hidden="true">
        <div
          ref={progressRef}
          className="scroll-progress h-full w-full"
          style={{ background: "var(--gradient-accent)" }}
        />
      </div>

      <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
        <nav
          aria-label="Main"
          className={cn(
            "mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 transition-all duration-500 sm:gap-3 sm:px-6 lg:flex lg:justify-between",
            scrolled ? "lg:max-w-5xl" : "",
          )}
        >
          <button
            type="button"
            onClick={handleLogoClick}
            className="glass flex min-w-0 items-center gap-2.5 rounded-full py-1.5 pe-4 ps-1.5 transition-transform duration-300 hover:-translate-y-0.5"
            aria-label={fullName}
          >
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full font-display text-[0.72rem] font-extrabold tracking-wide text-mint-foreground"
              style={{ background: "var(--gradient-accent)" }}
            >
              {initialsOf(profile.full_name)}
            </span>
            <span className="hidden truncate font-display text-sm font-bold 2xl:inline">
              {firstWords}
              {lastWord ? (
                <>
                  &nbsp;<span className="text-primary">{lastWord}.</span>
                </>
              ) : null}
            </span>
          </button>

          <ul className="glass hidden items-center gap-0.5 rounded-full p-1.5 lg:flex">
            {SECTIONS.map((s) => (
              <li key={s}>
                <a
                  href={`#${s}`}
                  aria-current={active === s ? "true" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-all duration-300 xl:px-3.5",
                    active === s
                      ? "bg-primary text-primary-foreground shadow-glow"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  {t(`nav.${s}`)}
                </a>
              </li>
            ))}
          </ul>

          <div className="glass flex shrink-0 items-center gap-1 rounded-full p-1.5">
            <div
              className="flex items-center rounded-full bg-secondary/80 p-0.5"
              role="group"
              aria-label="Language"
            >
              {LANGS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={cn(
                    "rounded-full px-2 py-1 text-[11px] font-bold uppercase transition-all duration-300 sm:text-xs",
                    lang === l
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              aria-label={t("nav.theme")}
              className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full lg:hidden"
              aria-label={t("nav.menu")}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>

            <Button asChild size="sm" className="ms-1 hidden min-h-9 rounded-full px-4 lg:inline-flex">
              <a href="#contact">{t("nav.talk")}</a>
            </Button>
          </div>
        </nav>

        {open ? (
          <div className="glass mx-3 mt-2 overflow-hidden rounded-3xl p-2 lg:hidden">
            <ul>
              {SECTIONS.map((s) => (
                <li key={s}>
                  <a
                    href={`#${s}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === s ? "true" : undefined}
                    className={cn(
                      "block rounded-2xl px-4 py-3 text-base font-medium transition-colors hover:bg-secondary",
                      active === s ? "bg-secondary text-primary" : "text-foreground",
                    )}
                  >
                    {t(`nav.${s}`)}
                  </a>
                </li>
              ))}
              <li className="mt-1 px-2 pb-1">
                <Button asChild className="min-h-11 w-full rounded-full">
                  <a href="#contact" onClick={() => setOpen(false)}>
                    {t("nav.talk")}
                  </a>
                </Button>
              </li>
            </ul>
          </div>
        ) : null}
      </header>

      <DeveloperLogin open={loginOpen} onOpenChange={setLoginOpen} />
    </>
  );
}
