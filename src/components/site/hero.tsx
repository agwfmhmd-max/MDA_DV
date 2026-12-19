import { ArrowRight, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useLocalized } from "@/lib/localized";
import { useLiveTr } from "@/lib/live-translate";
import { useProfile, useSocialLinks } from "@/lib/portfolio";
import { emailHref, externalUrl, githubUrl, linkedinUrl } from "@/lib/links";
import { Github, Linkedin, Mail } from "lucide-react";
import { socialIcon } from "./social-icon";

export function Hero() {
  const { t } = useI18n();
  const { tr } = useLocalized();
  const { ltr } = useLiveTr();
  const { data: profile } = useProfile();
  const { data: managedSocials = [] } = useSocialLinks();

  const socials =
    managedSocials.length > 0
      ? managedSocials.map((item) => ({
          href: externalUrl(item.url),
          label: tr(item, "platform") || item.platform,
          Icon: socialIcon(item.icon, item.platform),
        }))
      : [
          { href: githubUrl(profile.github_url), label: "GitHub", Icon: Github },
          { href: linkedinUrl(profile.linkedin_url), label: "LinkedIn", Icon: Linkedin },
          { href: emailHref(profile.email), label: "Email", Icon: Mail },
        ];

  const name = tr(profile, "full_name") || profile.full_name;

  return (
    <section id="home" className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      {/* backdrop */}
      <div className="pointer-events-none absolute inset-0" style={{ background: "var(--gradient-hero)" }} aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 grid-pattern opacity-[0.35] [mask-image:radial-gradient(65%_60%_at_50%_0%,black,transparent)]"
        aria-hidden="true"
      />
      <span className="aurora pointer-events-none absolute -top-32 end-[-8rem] h-96 w-96 rounded-full bg-mint/25 blur-3xl" aria-hidden="true" />
      <span className="aurora-slow pointer-events-none absolute top-1/2 start-[-10rem] h-80 w-80 rounded-full bg-violet/15 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="reveal is-visible">
          <p className="glass mb-7 inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide text-muted-foreground">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="pulse-ring absolute inset-0 rounded-full" />
              <span className="relative h-2 w-2 rounded-full bg-mint" />
            </span>
            {t("hero.eyebrow")}
          </p>

          <h1 className="text-balance text-[2.75rem] leading-[1.02] font-extrabold sm:text-6xl lg:text-[4.5rem]">
            {name}
            <span className="text-mint">.</span>
          </h1>

          <p className="mt-6 font-display text-xl font-semibold sm:text-2xl">
            <span className="text-foreground">{t("hero.role1")}</span>
            <span className="mx-2.5 text-muted-foreground/50" aria-hidden="true">/</span>
            <span className="text-gradient-animated">{t("hero.role2")}</span>
          </p>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {ltr(profile, "headline") || t("hero.tagline")}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="group min-h-12 rounded-full px-7 shadow-glow">
              <a href="#projects">
                {t("hero.cta.projects")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="glass min-h-12 rounded-full px-7">
              <a href="#contact">{t("hero.cta.contact")}</a>
            </Button>
          </div>

          <ul className="mt-10 flex flex-wrap items-center gap-2.5">
            {socials.map(({ href, label, Icon }) =>
              href ? (
                <li key={label}>
                  <a
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noreferrer noopener"
                    aria-label={label}
                    className="glass grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition-all duration-300 hover:-translate-y-1 hover:bg-mint hover:text-mint-foreground hover:shadow-glow"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </div>

        <HeroVisual profileImage={profile.profile_image} name={name} initialsSource={profile.full_name} />
      </div>

      <a
        href="#about"
        aria-label={t("hero.scroll")}
        className="absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-foreground rtl:translate-x-1/2 lg:flex"
      >
        {t("hero.scroll")}
        <span className="flex h-9 w-5 items-start justify-center rounded-full border border-border pt-1.5">
          <span className="scroll-cue h-1.5 w-1 rounded-full bg-mint" />
        </span>
      </a>
    </section>
  );
}

function initials(name: string) {
  return Array.from(
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => Array.from(w)[0] ?? "")
      .join(""),
  )
    .slice(0, 3)
    .join("")
    .toUpperCase();
}

function HeroVisual({ profileImage, name, initialsSource }: { profileImage: string | null; name: string; initialsSource: string }) {
  const { t } = useI18n();
  const bars = [38, 56, 44, 72, 60, 88, 76];

  return (
    <div className="reveal is-visible relative mx-auto w-full max-w-md pb-16 sm:pb-20">
      <div className="absolute -inset-10 rounded-[3rem] bg-mint/15 blur-3xl" aria-hidden="true" />

      {/* portrait / monogram */}
      <div className="relative z-10 mx-auto mb-[-3.5rem] h-48 w-48 sm:h-56 sm:w-56">
        <span
          className="absolute -inset-1.5 rounded-[2.4rem] opacity-80 blur-[2px]"
          style={{ background: "var(--gradient-accent)" }}
          aria-hidden="true"
        />
        <div className="relative h-full w-full overflow-hidden rounded-[2.25rem] border-4 border-background bg-navy shadow-lift">
          {profileImage ? (
            <img src={profileImage} alt={name || "Profile"} className="h-full w-full object-cover" loading="eager" />
          ) : (
            <div className="grid-pattern grid h-full w-full place-items-center">
              <span className="text-gradient font-display text-6xl font-extrabold">{initials(initialsSource)}</span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/30 to-transparent" aria-hidden="true" />
        </div>
      </div>

      <div className="ink-panel noise float-soft relative p-7 pt-[4.5rem]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.7rem] uppercase tracking-[0.22em] text-navy-foreground/60">{t("hero.card.title")}</p>
            <p className="mt-1 font-display text-2xl font-bold">{t("hero.card.badge")}</p>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint text-mint-foreground shadow-glow">
            <TrendingUp className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-7 flex h-28 items-end gap-2">
          {bars.map((h, i) => (
            <span
              key={i}
              className="bar-grow flex-1 rounded-full bg-navy-foreground/15"
              style={{
                height: `${h}%`,
                animationDelay: `${i * 80}ms`,
                background: i >= bars.length - 2 ? "var(--gradient-accent)" : undefined,
              }}
            />
          ))}
        </div>

        <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-navy-foreground/15 pt-5 text-center">
          {([1, 2, 3] as const).map((n) => (
            <div key={n}>
              <dt className="text-[0.62rem] uppercase tracking-wide text-navy-foreground/60">{t(`hero.card.metric${n}`)}</dt>
              <dd className="mt-1 font-display text-lg font-bold">{t(`hero.card.value${n}`)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="glass absolute bottom-0 start-2 hidden max-w-[16rem] items-start gap-2 rounded-3xl p-4 text-xs leading-relaxed text-muted-foreground shadow-lift sm:flex">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
        <span>{t("hero.card.note")}</span>
      </div>
    </div>
  );
}
