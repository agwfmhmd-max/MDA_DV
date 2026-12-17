/**
 * Turns database errors into something a human can act on.
 * The most common one — "new row violates row-level security policy" — means the
 * signed-in account has no admin role, which the raw message does not explain.
 */
const PERMISSION: Record<string, string> = {
  en: "Permission denied — this account is not an administrator. Open the dashboard home for the fix.",
  fr: "Permission refusée — ce compte n'est pas administrateur. Ouvrez l'accueil du tableau de bord pour le corriger.",
  ar: "تم رفض الصلاحية — هذا الحساب ليس مشرفاً. افتح الصفحة الرئيسية للوحة التحكم لمعرفة الحل.",
};

export function rawMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return String(e);
}

export function errorMessage(e: unknown): string {
  const msg = rawMessage(e);
  if (/row-level security|permission denied|violates row-level/i.test(msg)) {
    const lang = typeof document !== "undefined" ? document.documentElement.lang : "en";
    return PERMISSION[lang] ?? PERMISSION["en"]!;
  }
  return msg;
}
