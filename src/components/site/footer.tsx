import { ArrowRight, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "./section";
import { useI18n } from "@/lib/i18n";
import { useLocalized } from "@/lib/localized";
import { useLiveTr } from "@/lib/live-translate";
import { useProfile, useSocialLinks } from "@/lib/portfolio";
import { externalUrl } from "@/lib/links";
import { nameAlias } from "@/lib/seo";
import { socialIcon } from "./social-icon";

const LINKS = ["home", "about", "education", "experience", "skills", "projects", "contact"] as const;

export function FinalCta() {
  const { t } = useI18n();
  return (
    <section className="px-4 pb-20 pt-4 sm:px-6">
      <Reveal className="ink-panel noise relative mx-auto w-full max-w-6xl overflow-hidden px-6 py-16 text-center sm:py-20">
        <span className="aurora pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-mint/25 blur-3xl" aria-hidden="true" />
        <span className="aurora-slow pointer-events-none absolute -bottom-24 end-1/4 h-72 w-72 rounded-full bg-violet/25 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-balance text-3xl font-extrabold sm:text-5xl">{t("cta.title")}</h2>
          <Button asChild size="lg" className="group mt-9 min-h-12 rounded-full bg-mint px-8 text-mint-foreground shadow-glow hover:bg-mint/90">
            <a href="#contact">
              {t("cta.button")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
            </a>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  const { t } = useI18n();
  const { tr } = useLocalized();
  const { ltr } = useLiveTr();
  const { data: profile } = useProfile();
  const { data: socials = [] } = useSocialLinks();

  const alias = nameAlias(profile.full_name);
  const visibleSocials = socials
    .map((s) => ({ href: externalUrl(s.url), label: tr(s, "platform") || s.platform, Icon: socialIcon(s.icon, s.platform) }))
    .filter((s) => s.href);

  return (
    <footer className="border-t border-border bg-surface/60 pt-14 pb-8">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-xl font-extrabold">
            {tr(profile, "full_name")}
            <span className="text-mint">.</span>
            {alias ? <span className="ms-2 align-middle text-xs font-bold tracking-widest text-muted-foreground">({alias})</span> : null}
          </p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">{ltr(profile, "headline")}</p>
        </div>

        <nav aria-label="Footer">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-primary">{t("footer.nav")}</p>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-2.5">
            {LINKS.map((l) => (
              <li key={l}>
                <a href={`#${l}`} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                  {t(`nav.${l}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-primary">{t("footer.connect")}</p>
          <ul className="flex flex-wrap gap-2.5">
            {visibleSocials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href!}
                  target={href!.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noreferrer noopener"
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-all hover:-translate-y-1 hover:bg-mint hover:text-mint-foreground"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 flex w-full max-w-6xl items-center justify-between gap-4 border-t border-border px-4 pt-6 sm:px-6">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {tr(profile, "full_name")}{alias ? ` (${alias})` : ""}. {t("footer.rights")}
        </p>
        <a
          href="#home"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground transition-all hover:-translate-y-0.5 hover:text-primary"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          {t("footer.backToTop")}
        </a>
      </div>
    </footer>
  );
}
