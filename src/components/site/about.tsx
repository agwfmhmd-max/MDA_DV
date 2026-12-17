import { Banknote, Code2, GraduationCap, MapPin } from "lucide-react";
import { CountUp, Reveal, SectionHeading, Spotlight } from "./section";
import { useI18n } from "@/lib/i18n";
import { useLocalized } from "@/lib/localized";
import { useLiveTr } from "@/lib/live-translate";
import { useProfile, useStats } from "@/lib/portfolio";

export function About() {
  const { t } = useI18n();
  const { tr } = useLocalized();
  const { ltr } = useLiveTr();
  const { data: profile } = useProfile();
  const { data: stats } = useStats();

  const pillars = [
    { Icon: Banknote, label: t("about.pillar1") },
    { Icon: Code2, label: t("about.pillar2") },
    { Icon: GraduationCap, label: t("about.pillar3") },
  ];

  return (
    <section id="about" className="section-pad bg-surface">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SectionHeading kicker={t("about.kicker")} title={t("about.title")} />

        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <Spotlight className="panel h-full space-y-4 p-7 text-base leading-relaxed text-muted-foreground sm:p-9">
              <p className="text-xl font-medium leading-snug text-foreground sm:text-2xl">{ltr(profile, "bio")}</p>
              <p>{t("about.p1")}</p>
              <p>{t("about.p2")}</p>
              <p>{t("about.p3")}</p>
              {tr(profile, "location") ? (
                <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-sm font-medium text-foreground">
                  <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                  {tr(profile, "location")}
                </p>
              ) : null}
            </Spotlight>
          </Reveal>

          <Reveal delay={120} className="space-y-3">
            {pillars.map(({ Icon, label }) => (
              <Spotlight
                key={label}
                className="gradient-border flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition-transform hover:-translate-y-0.5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="min-w-0 break-words text-sm font-semibold">{label}</p>
              </Spotlight>
            ))}

            <dl className="grid grid-cols-2 gap-3 pt-3">
              {stats.map((s) => (
                <div key={s.id} className="flex flex-col-reverse rounded-2xl border border-border bg-card p-4 shadow-soft">
                  <dt className="mt-1 text-xs text-muted-foreground">{tr(s, "label")}</dt>
                  <dd>
                    <CountUp value={s.value} className="text-gradient font-display text-3xl font-extrabold" />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
