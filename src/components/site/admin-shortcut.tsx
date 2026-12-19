import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";

/**
 * Shown on the public site only while someone is signed in (the owner):
 * one tap back to the dashboard — no need to sign in again.
 */
export function AdminShortcut() {
  const { t } = useI18n();
  const [signedIn, setSignedIn] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(!!session));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!signedIn || pathname.startsWith("/admin") || pathname.startsWith("/reset-password")) return null;

  return (
    <Link
      to="/admin"
      aria-label={t("admin.openDashboard")}
      className="glass fixed bottom-4 end-4 z-[60] inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold shadow-lift transition-all hover:-translate-y-0.5 hover:shadow-glow"
    >
      <LayoutDashboard className="h-4 w-4 text-primary" aria-hidden="true" />
      {t("admin.openDashboard")}
    </Link>
  );
}
