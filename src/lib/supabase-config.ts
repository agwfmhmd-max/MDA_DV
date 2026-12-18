/**
 * Public (publishable) Supabase credentials — no client is created here, so this file
 * is safe to import on the server (SSR / SEO) as well as in the browser.
 * Override with VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY if needed.
 */
export const SUPABASE_URL =
  import.meta.env["VITE_SUPABASE_URL"] ?? "https://pphosecqywimedajavjw.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "sb_publishable_z1NCTSiQQ9tAzuFUfZXaxA_HoYZrqMn";
