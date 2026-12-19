import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/errors";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import {
  Briefcase,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Moon,
  Settings,
  Sun,
  Images,
  Languages,
  Type,
  User,
  Wrench,
  BarChart3,
  DownloadCloud,
  Activity,
  ShieldAlert,
  Copy,
  RefreshCw,
  MoreHorizontal,
  Globe2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { CrudManager } from "@/components/admin/crud-manager";
import { ProfileEditor } from "@/components/admin/profile-editor";
import { MessagesManager } from "@/components/admin/messages-manager";
import { MediaManager } from "@/components/admin/media-picker";
import { TranslationsManager } from "@/components/admin/translations-manager";
import { AnalyticsManager } from "@/components/admin/analytics-manager";
import { DeveloperLogin } from "@/components/site/developer-login";
import { useI18n, type Lang } from "@/lib/i18n";
import { importDefaultContent } from "@/lib/seed-content";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CONTENT_LANGS, localizedValue } from "@/lib/localized";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Dashboard | Mohamed Dah Agove" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Private dashboard." },
    ],
  }),
  component: AdminPage,
});

type SectionId =
  | "dashboard"
  | "analytics"
  | "profile"
  | "education"
  | "experience"
  | "skills"
  | "projects"
  | "social"
  | "stats"
  | "messages"
  | "media"
  | "texts"
  | "settings";

type NavItem = { id: SectionId; labelKey: string; Icon: typeof User };
const NAV_GROUPS: { titleKey: string | null; items: NavItem[] }[] = [
  {
    titleKey: null,
    items: [
      { id: "dashboard", labelKey: "admin.dashboard", Icon: LayoutDashboard },
      { id: "analytics", labelKey: "admin.analytics", Icon: Activity },
    ],
  },
  {
    titleKey: "admin.group.content",
    items: [
      { id: "profile", labelKey: "admin.profile", Icon: User },
      { id: "education", labelKey: "admin.education", Icon: GraduationCap },
      { id: "experience", labelKey: "admin.experience", Icon: Briefcase },
      { id: "skills", labelKey: "admin.skills", Icon: Wrench },
      { id: "projects", labelKey: "admin.projects", Icon: FolderKanban },
      { id: "social", labelKey: "admin.social", Icon: Link2 },
      { id: "stats", labelKey: "admin.stats", Icon: BarChart3 },
    ],
  },
  {
    titleKey: "admin.group.site",
    items: [
      { id: "media", labelKey: "admin.media", Icon: Images },
      { id: "texts", labelKey: "admin.texts", Icon: Type },
      { id: "messages", labelKey: "admin.messages", Icon: Mail },
      { id: "settings", labelKey: "admin.settings", Icon: Settings },
    ],
  },
];
const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/** Primary destinations shown in the mobile bottom bar. */
const BOTTOM_NAV: SectionId[] = ["dashboard", "analytics", "projects", "messages"];

function AdminPage() {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const { t, lang, setLang } = useI18n();
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);
  const [section, setSection] = useState<SectionId>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecked(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Does the signed-in account actually hold the admin role? (the database enforces it on every write)
  const userId = session?.user.id;
  const roleQuery = useQuery({
    queryKey: ["admin", "is-admin", userId],
    enabled: !!userId,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId as string)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  if (!checked || (session && roleQuery.isLoading)) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 p-8">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-32 w-full" />
        <p className="text-xs text-muted-foreground">{t("admin.noAdmin.checking")}</p>
      </div>
    );
  }

  if (!session) {
    return <LockedScreen />;
  }

  // A failed check (e.g. offline) must not lock the owner out — only a definite "no" does.
  if (roleQuery.data === false) {
    return (
      <NotAdminScreen
        email={session.user.email ?? ""}
        checking={roleQuery.isFetching}
        onRecheck={() => void roleQuery.refetch()}
        onSignOut={signOut}
      />
    );
  }

  const current = NAV.find((n) => n.id === section);

  return (
    <div className="admin-canvas flex min-h-screen bg-surface">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label={t("admin.cancel")}
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-40 flex w-[84vw] max-w-72 shrink-0 flex-col overflow-y-auto border-e border-sidebar-border bg-sidebar p-4 text-sidebar-foreground transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:translate-x-0 rtl:lg:translate-x-0",
        )}
      >
        <div className="mb-6 flex items-center gap-3 px-2">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold text-mint-foreground shadow-glow"
            style={{ background: "var(--gradient-accent)" }}
          >
            MDA
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold">{t("admin.title")}</p>
            <p className="truncate text-[0.7rem] text-sidebar-foreground/60">{session.user.email}</p>
          </div>
        </div>

        <nav aria-label="Dashboard" className="flex-1 space-y-5">
          {NAV_GROUPS.map((group, gi) => (
            <div key={gi}>
              {group.titleKey ? (
                <p className="mb-1.5 px-3 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-sidebar-foreground/45">
                  {t(group.titleKey)}
                </p>
              ) : null}
              <ul className="space-y-0.5">
                {group.items.map(({ id, labelKey, Icon }) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSection(id);
                        setSidebarOpen(false);
                      }}
                      aria-current={section === id ? "page" : undefined}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm transition-all",
                        section === id
                          ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground shadow-glow"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{t(labelKey)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="mt-6 flex w-full items-center gap-3 rounded-xl bg-sidebar-accent/60 px-3 py-2.5 text-start text-sm font-semibold text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
        >
          <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t("admin.viewSite")}</span>
        </button>
        <button
          type="button"
          onClick={signOut}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm text-sidebar-foreground/70 transition-colors hover:bg-destructive/20 hover:text-sidebar-foreground"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t("admin.logout")}</span>
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="glass sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-border px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 lg:hidden"
              aria-label="Toggle sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((o) => !o)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            {current ? (
              <h2 className="flex min-w-0 items-center gap-2 truncate font-display text-base font-bold">
                <current.Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate">{t(current.labelKey)}</span>
              </h2>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggle}>
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <div
              className="flex shrink-0 items-center gap-0.5 rounded-full border border-border bg-secondary/70 p-0.5"
              role="group"
              aria-label={t("admin.language")}
            >
              {CONTENT_LANGS.map((l: Lang) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-bold uppercase transition-colors",
                    lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-3"
              aria-label={t("admin.viewSite")}
              onClick={() => navigate({ to: "/" })}
            >
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t("admin.viewSite")}</span>
            </Button>
          </div>
        </header>

        <main className="p-3 pb-28 sm:p-6 sm:pb-28 lg:p-8 lg:pb-10">
          <AdminSection section={section} onNavigate={setSection} />
        </main>
      </div>

      {/* mobile bottom bar */}
      <nav
        aria-label="Quick navigation"
        className="glass fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-3xl p-1.5 shadow-lift lg:hidden"
      >
        {BOTTOM_NAV.map((id) => {
          const item = NAV.find((n) => n.id === id);
          if (!item) return null;
          const active = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-[0.65rem] font-semibold transition-all",
                active ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground",
              )}
            >
              <item.Icon className="h-5 w-5" aria-hidden="true" />
              <span className="max-w-full truncate">{t(item.labelKey)}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex min-w-0 flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-[0.65rem] font-semibold text-muted-foreground"
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          <span className="max-w-full truncate">{t("nav.menu")}</span>
        </button>
      </nav>
    </div>
  );
}

function NotAdminScreen({
  email,
  checking,
  onRecheck,
  onSignOut,
}: {
  email: string;
  checking: boolean;
  onRecheck: () => void;
  onSignOut: () => void;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const sql = `insert into public.user_roles (user_id, role)\nselect id, 'admin' from auth.users where email = '${email.replace(/'/g, "''")}'\non conflict (user_id, role) do nothing;`;

  return (
    <div className="admin-canvas flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-lift sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-extrabold sm:text-2xl">{t("admin.noAdmin.title")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t("admin.noAdmin.body").replace("{email}", email)}
        </p>
        <pre
          dir="ltr"
          className="mt-4 overflow-x-auto rounded-2xl border border-border bg-secondary p-4 text-start font-mono text-xs leading-relaxed"
        >
          {sql}
        </pre>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => {
              void navigator.clipboard?.writeText(sql).then(() => toast.success(t("admin.noAdmin.copied")));
            }}
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            {t("admin.noAdmin.copy")}
          </Button>
          <Button className="rounded-full" onClick={onRecheck} disabled={checking}>
            <RefreshCw className={cn("h-4 w-4", checking && "animate-spin")} aria-hidden="true" />
            {t("admin.noAdmin.recheck")}
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => navigate({ to: "/" })}>
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            {t("admin.viewSite")}
          </Button>
          <Button variant="ghost" className="rounded-full" onClick={onSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t("admin.logout")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function LockedScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="max-w-sm text-center">
        <h1 className="text-xl font-semibold">{t("admin.restricted")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("admin.restrictedSub")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button className="rounded-full" onClick={() => setOpen(true)}>
            {t("admin.signin")}
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => navigate({ to: "/" })}>
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            {t("admin.viewSite")}
          </Button>
        </div>
      </div>
      <DeveloperLogin open={open} onOpenChange={setOpen} />
    </div>
  );
}

function AdminSection({
  section,
  onNavigate,
}: {
  section: SectionId;
  onNavigate: (s: SectionId) => void;
}) {
  const { t } = useI18n();
  switch (section) {
    case "analytics":
      return <AnalyticsManager />;
    case "profile":
      return <ProfileEditor />;
    case "education":
      return (
        <CrudManager
          table="education"
          title="Education"
          primaryField="institution"
          secondaryField="degree"
          fields={[
            { name: "institution", label: "Institution", required: true , i18n: true },
            { name: "degree", label: "Degree", required: true , i18n: true },
            { name: "field", label: "Field" , i18n: true },
            { name: "level", label: "Academic Level", i18n: true, placeholder: "Third Year / 3ème année / السنة الثالثة" },
            { name: "description", label: "Description", type: "textarea" , i18n: true },
            { name: "start_year", label: "Start Year", type: "number" },
            { name: "end_year", label: "End Year", type: "number" },
            { name: "start_date", label: "Start Date (optional, overrides year)", type: "date" },
            { name: "end_date", label: "End Date (optional, overrides year)", type: "date" },
            { name: "current", label: "Current", type: "bool" },
            { name: "location", label: "Location" , i18n: true },
            { name: "sort_order", label: "Sort Order", type: "number" },
          ]}
        />
      );
    case "experience":
      return (
        <CrudManager
          table="experience"
          title="Experience"
          primaryField="organization"
          secondaryField="position"
          fields={[
            { name: "organization", label: "Organization", required: true , i18n: true },
            { name: "position", label: "Position", required: true , i18n: true },
            { name: "department", label: "Department" , i18n: true },
            { name: "description", label: "Description", type: "textarea" , i18n: true },
            { name: "start_date", label: "Start Date", type: "date" },
            { name: "end_date", label: "End Date", type: "date" },
            { name: "current", label: "Current", type: "bool" },
            { name: "location", label: "Location" , i18n: true },
            { name: "sort_order", label: "Sort Order", type: "number" },
          ]}
        />
      );
    case "skills":
      return (
        <CrudManager
          table="skills"
          title="Skills"
          primaryField="name"
          secondaryField="category"
          fields={[
            { name: "name", label: "Name", required: true , i18n: true },
            {
              name: "category",
              label: "Category",
              i18n: true,
              required: true,
              placeholder: "Banking & Finance | Development | Database & Backend | Tools",
            },
            { name: "level", label: "Level (0-100)", type: "number" },
            { name: "icon", label: "Icon" },
            { name: "sort_order", label: "Sort Order", type: "number" },
          ]}
        />
      );
    case "projects":
      return (
        <CrudManager
          table="projects"
          title="Projects"
          primaryField="title"
          secondaryField="category"
          fields={[
            { name: "title", label: "Project Name", required: true , i18n: true },
            { name: "slug", label: "Slug", required: true },
            { name: "short_description", label: "Short Description" , i18n: true },
            { name: "full_description", label: "Overview (full description)", type: "textarea" , i18n: true },
            { name: "problem", label: "Problem", type: "textarea", i18n: true },
            { name: "solution", label: "Solution", type: "textarea", i18n: true },
            { name: "features", label: "Features", type: "textarea", i18n: true },
            {
              name: "category",
              label: "Category",
              i18n: true,
              placeholder: "Web Development | Education | Management | Finance | Student Projects",
            },
            { name: "technologies", label: "Technologies (comma separated)", type: "tags" },
            { name: "live_url", label: "Live Demo URL" },
            { name: "github_url", label: "GitHub URL" },
            { name: "image_url", label: "Project Image", type: "image" },
            { name: "featured", label: "Featured", type: "bool" },
            { name: "sort_order", label: "Sort Order", type: "number" },
          ]}
        />
      );
    case "social":
      return (
        <CrudManager
          table="social_links"
          title="Social Links"
          primaryField="platform"
          secondaryField="url"
          fields={[
            { name: "platform", label: "Platform", required: true , i18n: true },
            { name: "url", label: "URL", required: true },
            { name: "icon", label: "Icon" },
            { name: "enabled", label: "Enabled", type: "bool" },
            { name: "sort_order", label: "Sort Order", type: "number" },
          ]}
        />
      );
    case "stats":
      return (
        <CrudManager
          table="stats"
          title="Statistics"
          primaryField="value"
          secondaryField="label"
          fields={[
            { name: "value", label: "Value", required: true, placeholder: "5+" },
            { name: "label", label: "Label", required: true, i18n: true },
            { name: "sort_order", label: "Sort Order", type: "number" },
          ]}
        />
      );
    case "media":
      return <MediaManager />;
    case "texts":
      return <TranslationsManager />;
    case "messages":
      return <MessagesManager />;
    case "settings":
      return (
        <CrudManager
          table="site_settings"
          title="Site Settings"
          hint={t("admin.settings.hint")}
          primaryField="site_title"
          secondaryField="site_description"
          orderBy="id"
          fields={[
            { name: "site_title", label: "Site Title", required: true , i18n: true },
            { name: "site_description", label: "Site Description", type: "textarea" , i18n: true },
            { name: "keywords", label: "SEO Keywords (comma separated)", type: "textarea", i18n: true, placeholder: "Mohamed Dah Agove, ISCAE, software developer, Mauritania" },
            { name: "site_url", label: "Official Site URL (canonical domain)", placeholder: "https://www.yourdomain.com" },
            { name: "og_image_url", label: "Share Image (1200×630, shown on WhatsApp / LinkedIn / X / Facebook)", type: "image" },
            { name: "primary_color", label: "Primary Color", type: "color", placeholder: "#0f766e" },
            { name: "accent_color", label: "Accent Color", type: "color", placeholder: "#34d399" },
            { name: "favicon_url", label: "Favicon", type: "image" },
          ]}
        />
      );
    default:
      return <Overview onNavigate={onNavigate} />;
  }
}

function useCount(table: string) {
  return useQuery({
    queryKey: ["admin", "count", table],
    queryFn: async () => {
      const { count, error } = await supabase.from(table).select("*", { count: "exact", head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });
}

function Overview({ onNavigate }: { onNavigate: (s: SectionId) => void }) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const projects = useCount("projects");
  const skills = useCount("skills");
  const experience = useCount("experience");
  const messages = useCount("messages");

  const unread = useQuery({
    queryKey: ["admin", "count", "messages-unread"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("read", false);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const latest = useQuery({
    queryKey: ["admin", "latest-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .limit(5);
      if (error) throw error;
      return (data ?? []) as Record<string, unknown>[];
    },
  });

  const recent = useQuery({
    queryKey: ["admin", "recent-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("id,name,subject,message,read,created_at")
        .order("created_at", { ascending: false })
        .limit(4);
      if (error) throw error;
      return (data ?? []) as {
        id: string;
        name: string;
        subject: string | null;
        message: string;
        read: boolean;
        created_at: string;
      }[];
    },
  });

  const cards = [
    { label: t("admin.projects"), q: projects, Icon: FolderKanban, to: "projects" as SectionId },
    { label: t("admin.skills"), q: skills, Icon: Wrench, to: "skills" as SectionId },
    { label: t("admin.experience"), q: experience, Icon: Briefcase, to: "experience" as SectionId },
    { label: t("admin.messages"), q: messages, Icon: Mail, to: "messages" as SectionId },
    { label: t("admin.unread"), q: unread, Icon: Mail, to: "messages" as SectionId, accent: true },
  ];

  const quick: { id: SectionId; label: string; Icon: typeof User }[] = [
    { id: "analytics", label: t("admin.analytics"), Icon: Activity },
    { id: "profile", label: t("admin.profile"), Icon: User },
    { id: "projects", label: t("admin.projects"), Icon: FolderKanban },
    { id: "media", label: t("admin.media"), Icon: Images },
    { id: "texts", label: t("admin.texts"), Icon: Type },
    { id: "settings", label: t("admin.settings"), Icon: Settings },
  ];

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-extrabold sm:text-3xl">{t("admin.welcome")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("admin.welcomeSub")}</p>
        </div>
        <Button className="rounded-full shadow-glow" onClick={() => navigate({ to: "/" })}>
          <Globe2 className="h-4 w-4" aria-hidden="true" />
          {t("admin.viewSite")}
        </Button>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {cards.map(({ label, q, Icon, to, accent }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigate(to)}
            className={cn(
              "rounded-2xl border border-border bg-card p-4 text-start shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift sm:p-5",
              accent && !q.isLoading && !q.isError && (q.data ?? 0) > 0 ? "border-primary/50" : "",
            )}
          >
            <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-display text-3xl font-extrabold">
              {q.isLoading ? <Skeleton className="h-8 w-12" /> : q.isError ? "—" : q.data}
            </dd>
          </button>
        ))}
      </dl>

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-primary">{t("admin.quick")}</h2>
        <div className="flex flex-wrap gap-2">
          {quick.map(({ id, label, Icon }) => (
            <Button key={id} variant="outline" size="sm" className="rounded-full" onClick={() => onNavigate(id)}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </Button>
          ))}
        </div>
      </div>

      <ImportDefaults />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="min-w-0 break-words text-lg font-bold">{t("admin.latestProjects")}</h2>
            <Button variant="outline" size="sm" onClick={() => onNavigate("projects")}>
              {t("admin.manage")}
            </Button>
          </div>
          {latest.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : !latest.data || latest.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("admin.noProjects")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {latest.data.map((p) => (
                <li key={String(p["id"])} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2.5 text-sm">
                  <span className="truncate font-medium">{localizedValue(p, "title", lang)}</span>
                  <span className="truncate text-muted-foreground">{localizedValue(p, "category", lang)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="min-w-0 break-words text-lg font-bold">{t("admin.recentMessages")}</h2>
            <Button variant="outline" size="sm" onClick={() => onNavigate("messages")}>
              {t("admin.viewAll")}
            </Button>
          </div>
          {recent.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : !recent.data || recent.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("admin.messages.empty")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.data.map((m) => (
                <li key={m.id} className="py-2.5 text-sm">
                  <p className="flex items-center gap-2 font-medium">
                    {!m.read ? <span className="h-2 w-2 shrink-0 rounded-full bg-mint" aria-hidden="true" /> : null}
                    <span className="truncate">{m.name}</span>
                    <span className="ms-auto shrink-0 text-xs font-normal text-muted-foreground">
                      {new Date(m.created_at).toLocaleDateString()}
                    </span>
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-muted-foreground">{m.subject || m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Turns the site's built-in default content (shown while a table is still
 * empty) into real database rows so it becomes fully editable here.
 */
function ImportDefaults() {
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const run = useMutation({
    mutationFn: importDefaultContent,
    onSuccess: (report) => {
      const added = Object.entries(report).filter(([, n]) => n > 0);
      toast.success(
        added.length === 0
          ? t("admin.import.upToDate")
          : `${t("admin.import.done")}: ${added.map(([k, n]) => `${k} (${n})`).join(", ")}`,
      );
      void queryClient.invalidateQueries();
    },
    onError: (e: unknown) => toast.error(errorMessage(e)),
  });

  return (
    <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="break-words text-lg font-semibold">{t("admin.import.title")}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("admin.import.desc")}</p>
        </div>
        <Button onClick={() => run.mutate()} disabled={run.isPending} className="shrink-0">
          <DownloadCloud className="h-4 w-4" />
          {run.isPending ? t("admin.import.running") : t("admin.import.button")}
        </Button>
      </div>
    </div>
  );
}
