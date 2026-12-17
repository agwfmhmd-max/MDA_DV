import { GraduationCap } from "lucide-react";
import { Reveal, SectionHeading, Spotlight } from "./section";
import { useI18n } from "@/lib/i18n";
import { useLocalized } from "@/lib/localized";
import { useLiveTr } from "@/lib/live-translate";
import { useEducation } from "@/lib/portfolio";
import { formatMonthYear } from "@/lib/links";

export function Education() {
  const { t, lang } = useI18n();
  const { tr } = useLocalized();
  const { ltr } = useLiveTr();
  const { data: education } = useEducation();

  return (
    <section id="education" className="section-pad">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SectionHeading kicker={t("education.kicker")} title={t("education.title")} />

        <ul className="space-y-4">
          {education.map((item, i) => (
            <Reveal as="li" key={item.id} delay={i * 80}>
              <Spotlight
                as="article"
                className="gradient-border group relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift sm:p-8"
              >
                <span className="absolute inset-y-0 start-0 w-1" style={{ background: "var(--gradient-accent)" }} aria-hidden="true" />
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <GraduationCap className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="break-words text-lg leading-snug font-bold sm:text-xl">{tr(item, "institution")}</h3>
                      <p className="mt-1.5 text-sm font-semibold text-primary">
                        {tr(item, "degree")}
                        {tr(item, "field") ? ` — ${tr(item, "field")}` : ""}
                      </p>
                      {tr(item, "level") ? (
                        <p className="mt-3 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                          {tr(item, "level")}
                        </p>
                      ) : null}
                      {tr(item, "description") ? (
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{ltr(item, "description")}</p>
                      ) : null}
                      {tr(item, "location") ? (
                        <p className="mt-2 text-xs text-muted-foreground">{tr(item, "location")}</p>
                      ) : null}
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full border border-border bg-secondary px-3.5 py-1.5 text-xs font-semibold text-secondary-foreground">
                    {item.start_date ? formatMonthYear(item.start_date, lang) : (item.start_year ?? "")}
                    {item.start_date || item.start_year ? " — " : ""}
                    {item.current
                      ? t("education.current")
                      : item.end_date
                        ? formatMonthYear(item.end_date, lang)
                        : (item.end_year ?? "")}
                  </span>
                </div>
              </Spotlight>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
