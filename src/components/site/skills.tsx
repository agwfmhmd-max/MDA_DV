import { Code2, Database, Landmark, Layers, Wrench, type LucideIcon } from "lucide-react";
import { Reveal, SectionHeading, Spotlight } from "./section";
import { useI18n } from "@/lib/i18n";
import { useLocalized } from "@/lib/localized";
import { useSkills } from "@/lib/portfolio";

const ICONS: LucideIcon[] = [Landmark, Code2, Database, Wrench, Layers];

export function Skills() {
  const { t } = useI18n();
  const { tr } = useLocalized();
  const { data: skills } = useSkills();

  const grouped = skills.reduce<Record<string, typeof skills>>((acc, s) => {
    (acc[tr(s, "category")] ??= []).push(s);
    return acc;
  }, {});

  return (
    <section id="skills" className="section-pad">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SectionHeading kicker={t("skills.kicker")} title={t("skills.title")} />

        <div className="grid gap-5 sm:grid-cols-2">
          {Object.entries(grouped).map(([category, items], i) => {
            const Icon = ICONS[i % ICONS.length] as LucideIcon;
            return (
              <Reveal key={category} delay={i * 80}>
                <Spotlight className="gradient-border h-full rounded-3xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift sm:p-7">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-bold">{category}</h3>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {items.map((s) =>
                      typeof s.level === "number" ? (
                        <li
                          key={s.id}
                          className="w-full rounded-xl border border-border bg-secondary px-3.5 py-2.5 text-sm text-secondary-foreground"
                        >
                          <div className="mb-1.5 flex items-center justify-between gap-3">
                            <span className="font-medium">{tr(s, "name")}</span>
                            <span className="text-xs text-muted-foreground" aria-label={t("skills.proficiency")}>
                              {s.level}%
                            </span>
                          </div>
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-border"
                            role="progressbar"
                            aria-valuenow={s.level}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`${tr(s, "name")} — ${t("skills.proficiency")}`}
                          >
                            <span
                              className="block h-full rounded-full"
                              style={{ width: `${s.level}%`, background: "var(--gradient-accent)" }}
                            />
                          </div>
                        </li>
                      ) : (
                        <li
                          key={s.id}
                          className="rounded-full border border-border bg-secondary px-3.5 py-1.5 text-sm font-medium text-secondary-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                        >
                          {tr(s, "name")}
                        </li>
                      ),
                    )}
                  </ul>
                </Spotlight>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
