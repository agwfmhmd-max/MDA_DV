import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Eye,
  FilterX,
  Layers,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import { errorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ types */
type Row = { k: string; views: number; visitors: number };
type Overview = {
  totals: { views: number; visitors: number; sessions: number; new_visitors: number };
  previous: { views: number; visitors: number; sessions: number };
  online: number;
  series: { t: string; views: number; visitors: number }[];
  by_hour: { hour: number; views: number }[];
  by_dow: { dow: number; views: number }[];
  devices: Row[];
  browsers: Row[];
  os: Row[];
  languages: Row[];
  regions: Row[];
  referrers: Row[];
  sections: Row[];
  clicks: Row[];
  recent: {
    created_at: string;
    device: string | null;
    browser: string | null;
    os: string | null;
    lang: string | null;
    tz: string | null;
    referrer: string;
    is_new: boolean;
  }[];
};

type RangeId = "today" | "7d" | "30d" | "90d" | "12m" | "custom";
type Grain = "hour" | "day" | "week" | "month";
const RANGES: RangeId[] = ["today", "7d", "30d", "90d", "12m", "custom"];
const ALL = "__all__";
const PALETTE = ["var(--mint)", "var(--teal)", "var(--violet)", "var(--sun)", "var(--coral)", "var(--primary)"];

/* ---------------------------------------------------------------- helpers */
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const toInputDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function computeRange(range: RangeId, customFrom: string, customTo: string): { from: Date; to: Date; grain: Grain } {
  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  let from: Date;
  let to: Date = tomorrow;
  switch (range) {
    case "today":
      from = today;
      break;
    case "7d":
      from = addDays(today, -6);
      break;
    case "30d":
      from = addDays(today, -29);
      break;
    case "90d":
      from = addDays(today, -89);
      break;
    case "12m":
      from = addDays(today, -364);
      break;
    default: {
      const f = customFrom ? new Date(`${customFrom}T00:00:00`) : addDays(today, -29);
      const tt = customTo ? addDays(new Date(`${customTo}T00:00:00`), 1) : tomorrow;
      from = f;
      to = tt > f ? tt : addDays(f, 1);
    }
  }
  const days = Math.max(1, Math.round((to.getTime() - from.getTime()) / 86_400_000));
  const grain: Grain = days <= 2 ? "hour" : days <= 100 ? "day" : days <= 400 ? "week" : "month";
  return { from, to, grain };
}

function pctChange(cur: number, prev: number): number | null {
  if (prev === 0) return cur === 0 ? 0 : null;
  return ((cur - prev) / prev) * 100;
}

function parseBucket(t: string) {
  const [d = "", h = "00:00"] = t.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [hh, mm] = h.split(":").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, day ?? 1, hh ?? 0, mm ?? 0);
}

/* ------------------------------------------------------------- UI pieces */
function Card({ title, children, className, action }: { title: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("rounded-3xl border border-border bg-card p-5 shadow-soft", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="min-w-0 truncate text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Delta({ value, label }: { value: number | null; label: string }) {
  const { t } = useI18n();
  if (value === null) {
    return <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{t("an.newData")}</span>;
  }
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      title={`${label}: ${value.toFixed(1)}%`}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
        value === 0 ? "bg-muted text-muted-foreground" : up ? "bg-mint/20 text-primary" : "bg-destructive/15 text-destructive",
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {Math.abs(value).toFixed(value % 1 === 0 ? 0 : 1)}%
    </span>
  );
}

function ChartTooltip({ active, payload, label, fmtLabel }: { active?: boolean; payload?: { name?: string; value?: number; color?: string }[]; label?: string | number; fmtLabel?: (l: string | number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs shadow-lift">
      <p className="mb-1 font-semibold">{fmtLabel && label !== undefined ? fmtLabel(label) : label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-semibold text-foreground">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

/** Horizontal ranked bars (pure CSS — crisp, accessible, RTL-safe). */
function BarList({ rows, label, empty, color = "var(--mint)" }: { rows: Row[]; label?: (k: string) => string; empty: string; color?: string }) {
  const { t } = useI18n();
  if (rows.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.views), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.k}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium" dir="auto" title={label ? label(r.k) : r.k}>
              {label ? label(r.k) : r.k}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{r.views}</span> {t("an.views")} · {r.visitors} {t("an.visitors")}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(3, (r.views / max) * 100)}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Donut({ rows, label, empty }: { rows: Row[]; label: (k: string) => string; empty: string }) {
  const total = rows.reduce((a, r) => a + r.views, 0);
  if (total === 0) return <p className="py-10 text-center text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="views" nameKey="k" innerRadius={52} outerRadius={74} paddingAngle={3} stroke="none">
              {rows.map((r, i) => (
                <Cell key={r.k} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-extrabold">{total}</span>
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-2">
        {rows.map((r, i) => (
          <li key={r.k} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
              <span className="truncate font-medium">{label(r.k)}</span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {Math.round((r.views / total) * 100)}% · {r.views}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------- page */
export function AnalyticsManager() {
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();
  const locale = lang === "ar" ? "ar-u-nu-latn" : lang;

  const [range, setRange] = useState<RangeId>("30d");
  const [customFrom, setCustomFrom] = useState(toInputDate(addDays(new Date(), -29)));
  const [customTo, setCustomTo] = useState(toInputDate(new Date()));
  const [device, setDevice] = useState(ALL);
  const [language, setLanguage] = useState(ALL);
  const [source, setSource] = useState(ALL);

  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", []);
  const { from, to, grain } = useMemo(() => computeRange(range, customFrom, customTo), [range, customFrom, customTo]);

  const query = useQuery({
    queryKey: ["admin", "analytics", from.toISOString(), to.toISOString(), grain, tz, device, language, source],
    refetchInterval: 60_000,
    placeholderData: (prev) => prev,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("analytics_overview", {
        p_from: from.toISOString(),
        p_to: to.toISOString(),
        p_grain: grain,
        p_tz: tz,
        p_device: device === ALL ? null : device,
        p_lang: language === ALL ? null : language,
        p_ref: source === ALL ? null : source,
      });
      if (error) throw error;
      return data as Overview;
    },
  });

  const reset = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("analytics_events").delete().not("id", "is", null);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("an.reset.done"));
      void queryClient.invalidateQueries({ queryKey: ["admin", "analytics"] });
    },
    onError: (e: unknown) => toast.error(errorMessage(e)),
  });

  const d = query.data;
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const deviceLabel = (k: string) => t(`an.device.${k}`);
  const langLabel = (k: string) => ({ en: "English", fr: "Français", ar: "العربية" })[k] ?? k;
  const refLabel = (k: string) => (k === "direct" ? t("an.ref.direct") : k);
  const sectionLabel = (k: string) => {
    const label = t(`nav.${k}`);
    return label === `nav.${k}` ? k : label;
  };

  const fmtBucket = (v: string | number) => {
    const date = parseBucket(String(v));
    if (grain === "hour") return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
    if (grain === "month") return new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }).format(date);
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
  };
  const tickBucket = (v: string) => {
    const date = parseBucket(v);
    if (grain === "hour") return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date);
    if (grain === "month") return new Intl.DateTimeFormat(locale, { month: "short" }).format(date);
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
  };

  const weekday = (dow: number) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2023, 0, 1 + dow));

  const filtersActive = device !== ALL || language !== ALL || source !== ALL;
  const avgPages = d && d.totals.sessions > 0 ? d.totals.views / d.totals.sessions : 0;
  const returning = d ? Math.max(0, d.totals.visitors - d.totals.new_visitors) : 0;
  const empty = !!d && d.totals.views === 0;

  function exportCsv() {
    if (!d) return;
    const lines = [
      ["period", "page_views", "visitors"].join(","),
      ...d.series.map((s) => [s.t, s.views, s.visitors].join(",")),
      "",
      ["metric", "value"].join(","),
      ["unique_visitors", d.totals.visitors].join(","),
      ["page_views", d.totals.views].join(","),
      ["sessions", d.totals.sessions].join(","),
      ["new_visitors", d.totals.new_visitors].join(","),
    ];
    const blob = new Blob([`\uFEFF${lines.join("\n")}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-${toInputDate(from)}_${toInputDate(addDays(to, -1))}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const kpis = d
    ? [
        { label: t("an.kpi.visitors"), value: nf.format(d.totals.visitors), delta: pctChange(d.totals.visitors, d.previous.visitors), Icon: Users },
        { label: t("an.kpi.views"), value: nf.format(d.totals.views), delta: pctChange(d.totals.views, d.previous.views), Icon: Eye },
        { label: t("an.kpi.sessions"), value: nf.format(d.totals.sessions), delta: pctChange(d.totals.sessions, d.previous.sessions), Icon: Layers },
        { label: t("an.kpi.new"), value: nf.format(d.totals.new_visitors), sub: `${nf.format(returning)} ${t("an.kpi.returning").toLowerCase()}`, delta: undefined, Icon: UserPlus },
      ]
    : [];

  const deviceIcon = (k: string) => (k === "mobile" ? Smartphone : k === "tablet" ? Tablet : Monitor);

  return (
    <section className="space-y-6">
      {/* header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-extrabold sm:text-3xl">{t("an.title")}</h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">{t("an.subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span className="pulse-ring absolute inset-0 rounded-full" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-mint" />
            </span>
            {d ? nf.format(d.online) : "–"} {t("an.online")}
          </span>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => void query.refetch()} disabled={query.isFetching}>
            <RefreshCw className={cn("h-4 w-4", query.isFetching && "animate-spin")} aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t("an.refresh")}</span>
          </Button>
          <Button variant="outline" size="sm" className="rounded-full" onClick={exportCsv} disabled={!d}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t("an.export")}</span>
          </Button>
        </div>
      </div>

      {/* filters */}
      <div className="space-y-3 rounded-3xl border border-border bg-card p-4 shadow-soft">
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Range">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={range === r}
              onClick={() => setRange(r)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all",
                range === r ? "border-transparent bg-primary text-primary-foreground shadow-glow" : "border-border bg-secondary text-secondary-foreground hover:border-primary/40",
              )}
            >
              {t(`an.range.${r}`)}
            </button>
          ))}
        </div>

        {range === "custom" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-semibold text-muted-foreground">
              {t("an.from")}
              <Input type="date" dir="ltr" value={customFrom} max={customTo} onChange={(e) => setCustomFrom(e.target.value)} />
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-muted-foreground">
              {t("an.to")}
              <Input type="date" dir="ltr" value={customTo} min={customFrom} max={toInputDate(new Date())} onChange={(e) => setCustomTo(e.target.value)} />
            </label>
          </div>
        ) : null}

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <FilterSelect label={t("an.filter.device")} value={device} onChange={setDevice} allLabel={t("an.filter.all")}
            options={[["mobile", t("an.device.mobile")], ["tablet", t("an.device.tablet")], ["desktop", t("an.device.desktop")]]} />
          <FilterSelect label={t("an.filter.lang")} value={language} onChange={setLanguage} allLabel={t("an.filter.all")}
            options={[["en", "English"], ["fr", "Français"], ["ar", "العربية"]]} />
          <FilterSelect label={t("an.filter.ref")} value={source} onChange={setSource} allLabel={t("an.filter.all")}
            options={[["direct", t("an.ref.direct")], ...((d?.referrers ?? []).filter((r) => r.k !== "direct").map((r) => [r.k, r.k] as [string, string]))]} />
        </div>

        {filtersActive ? (
          <Button variant="ghost" size="sm" className="rounded-full" onClick={() => { setDevice(ALL); setLanguage(ALL); setSource(ALL); }}>
            <FilterX className="h-4 w-4" aria-hidden="true" />
            {t("an.filter.clear")}
          </Button>
        ) : null}
      </div>

      {query.isError ? (
        <div role="alert" className="rounded-3xl border border-destructive/40 bg-destructive/10 p-5 text-sm">
          <p className="font-semibold text-destructive">{t("an.error")}</p>
          <p className="mt-1 break-words text-muted-foreground">{errorMessage(query.error)}</p>
        </div>
      ) : null}

      {/* KPI cards */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {query.isLoading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)
          : kpis.map(({ label, value, delta, sub, Icon }) => (
              <div key={label} className="spotlight rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {delta !== undefined ? <Delta value={delta} label={t("an.vs")} /> : null}
                </div>
                <dd className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">{value}</dd>
                <dt className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{label}</dt>
                {sub ? <p className="mt-1 text-xs text-muted-foreground">{sub}</p> : null}
              </div>
            ))}
      </dl>

      {d && !empty ? (
        <p className="-mt-2 text-xs text-muted-foreground">
          {t("an.kpi.avg")}: <span className="font-semibold text-foreground">{avgPages.toFixed(2)}</span>
        </p>
      ) : null}

      {empty ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center">
          <p className="font-display text-lg font-bold">{t("an.empty")}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{t("an.emptyHint")}</p>
        </div>
      ) : null}

      {/* traffic over time */}
      <Card title={t("an.chart.traffic")}>
        {query.isLoading || !d ? (
          <Skeleton className="h-72 w-full rounded-2xl" />
        ) : (
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={d.series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" style={{ stopColor: "var(--mint)", stopOpacity: 0.55 }} />
                    <stop offset="100%" style={{ stopColor: "var(--mint)", stopOpacity: 0 }} />
                  </linearGradient>
                  <linearGradient id="gVisitors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" style={{ stopColor: "var(--violet)", stopOpacity: 0.4 }} />
                    <stop offset="100%" style={{ stopColor: "var(--violet)", stopOpacity: 0 }} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} style={{ stroke: "var(--border)" }} />
                <XAxis dataKey="t" tickFormatter={tickBucket} tickLine={false} axisLine={false} minTickGap={24} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={44} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <Tooltip content={<ChartTooltip fmtLabel={fmtBucket} />} />
                <Area type="monotone" dataKey="views" name={t("an.series.views")} stroke="var(--mint)" strokeWidth={2.5} fill="url(#gViews)" />
                <Area type="monotone" dataKey="visitors" name={t("an.series.visitors")} stroke="var(--violet)" strokeWidth={2.5} fill="url(#gVisitors)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {d ? (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title={t("an.chart.devices")}>
              <Donut rows={d.devices} label={deviceLabel} empty={t("an.noData")} />
              <ul className="mt-4 flex flex-wrap gap-2">
                {d.devices.map((r) => {
                  const Icon = deviceIcon(r.k);
                  return (
                    <li key={r.k} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium">
                      <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {deviceLabel(r.k)}
                    </li>
                  );
                })}
              </ul>
            </Card>
            <Card title={t("an.chart.languages")}>
              <Donut rows={d.languages} label={langLabel} empty={t("an.noData")} />
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title={t("an.chart.referrers")}>
              <BarList rows={d.referrers} label={refLabel} empty={t("an.noData")} />
            </Card>
            <Card title={t("an.chart.regions")}>
              <BarList rows={d.regions} empty={t("an.noData")} color="var(--teal)" />
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title={t("an.chart.hours")}>
              <div className="h-52 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={d.by_hour} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} style={{ stroke: "var(--border)" }} />
                    <XAxis dataKey="hour" tickLine={false} axisLine={false} interval={2} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                    <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.4 }} content={<ChartTooltip fmtLabel={(l) => `${String(l).padStart(2, "0")}:00`} />} />
                    <Bar dataKey="views" name={t("an.series.views")} radius={[6, 6, 0, 0]} fill="var(--mint)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card title={t("an.chart.days")}>
              <div className="h-52 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={d.by_dow.map((x) => ({ ...x, label: weekday(x.dow) }))} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} style={{ stroke: "var(--border)" }} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                    <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.4 }} content={<ChartTooltip />} />
                    <Bar dataKey="views" name={t("an.series.views")} radius={[6, 6, 0, 0]} fill="var(--violet)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title={t("an.chart.sections")}>
              <BarList rows={d.sections} label={sectionLabel} empty={t("an.noData")} />
            </Card>
            <Card title={t("an.chart.clicks")}>
              <BarList rows={d.clicks} empty={t("an.noData")} color="var(--sun)" />
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title={t("an.chart.browsers")}>
              <BarList rows={d.browsers} empty={t("an.noData")} color="var(--teal)" />
            </Card>
            <Card title={t("an.chart.os")}>
              <BarList rows={d.os} empty={t("an.noData")} color="var(--violet)" />
            </Card>
          </div>

          <Card title={t("an.chart.recent")}>
            {d.recent.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">{t("an.noData")}</p>
            ) : (
              <ul className="divide-y divide-border">
                {d.recent.map((r, i) => {
                  const Icon = deviceIcon(r.device ?? "desktop");
                  return (
                    <li key={`${r.created_at}-${i}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3 text-sm">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {[r.browser, r.os].filter(Boolean).join(" · ")}
                          <span className={cn("ms-2 rounded-full px-2 py-0.5 text-[0.65rem] font-bold", r.is_new ? "bg-mint/25 text-primary" : "bg-muted text-muted-foreground")}>
                            {r.is_new ? t("an.new") : t("an.returning")}
                          </span>
                        </p>
                        <p className="truncate text-xs text-muted-foreground" dir="auto">
                          {refLabel(r.referrer)} · {r.tz ?? "—"} · {(r.lang ?? "en").toUpperCase()}
                        </p>
                      </div>
                      <time className="shrink-0 text-xs text-muted-foreground" dateTime={r.created_at}>
                        {new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(r.created_at))}
                      </time>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </>
      ) : null}

      <p className="rounded-2xl bg-secondary/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">{t("an.privacy")}</p>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" size="sm" className="rounded-full text-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {t("an.reset")}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("an.reset.title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("an.reset.warn")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("admin.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={() => reset.mutate()}>{t("an.reset.confirm")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
  allLabel: string;
}) {
  return (
    <div className="space-y-1.5">
      <span className="block truncate text-xs font-semibold text-muted-foreground">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="rounded-xl px-2.5 sm:px-3.5">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{allLabel}</SelectItem>
          {options.map(([v, l]) => (
            <SelectItem key={v} value={v}>
              {l}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
