import { Building2 } from "lucide-react";
import { Reveal, SectionHeading, Spotlight } from "./section";
import { useI18n } from "@/lib/i18n";
import { useLocalized } from "@/lib/localized";
import { useLiveTr } from "@/lib/live-translate";
import { useExperience } from "@/lib/portfolio";
import { formatMonthYear } from "@/lib/links";

export function Experience() {
  const { t, lang } = useI18n();
  const { tr } = useLocalized();
  const { ltr } = useLiveTr();
  const { data: experience } = useExperience();

  return (
    <section id="experience" className="section-pad bg-surface">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SectionHeading kicker={t("experience.kicker")} title={t("experience.title")} />

        <ol className="relative ms-4 space-y-6 border-s-2 border-dashed border-border ps-7 sm:ms-5 sm:space-y-8 sm:ps-10">
          {experience.map((item, i) => (
            <Reveal as="li" key={item.id} delay={i * 90} className="relative">
              <span
                className="absolute -start-[2.9rem] top-4 flex h-10 w-10 items-center justify-center rounded-full text-mint-foreground shadow-glow sm:-start-[3.65rem]"
                style={{ background: "var(--gradient-accent)" }}
                aria-hidden="true"
              >
                <Building2 className="h-4 w-4" />
              </span>
              <Spotlight className="gradient-border rounded-3xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift sm:p-8">
                <p className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-semibold tracking-wide text-secondary-foreground">
                  {formatMonthYear(item.start_date, lang)}
                  {item.start_date ? " — " : ""}
                  {item.current ? t("education.current") : formatMonthYear(item.end_date, lang)}
                </p>
                <h3 className="mt-3 break-words text-lg font-bold sm:text-xl">{tr(item, "organization")}</h3>
                <p className="mt-1 text-sm font-semibold text-primary">{tr(item, "position")}</p>
                {tr(item, "department") ? (
                  <p className="mt-4 rounded-xl border border-border bg-secondary/60 px-4 py-3 text-sm text-secondary-foreground">
                    <span className="font-semibold">{t("experience.department")}: </span>
                    {tr(item, "department")}
                  </p>
                ) : null}
                {tr(item, "description") ? (
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{ltr(item, "description")}</p>
                ) : null}
                {tr(item, "location") ? (
                  <p className="mt-3 text-xs text-muted-foreground">{tr(item, "location")}</p>
                ) : null}
              </Spotlight>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
