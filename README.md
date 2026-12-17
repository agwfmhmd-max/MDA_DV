# Mohamed Dah Agove — Portfolio + Supabase CMS

Production-ready personal portfolio (EN / FR / AR, light + dark) with a hidden
developer dashboard backed by Supabase Auth, Postgres and Row Level Security.

## 1. Run locally

```bash
bun install      # or: npm install
bun run dev      # http://localhost:8080
bun run build    # production build
```

## 2. Supabase setup

The database is already provisioned on project `pphosecqywimedajavjw`
(`https://pphosecqywimedajavjw.supabase.co`) and the app points to it by default.

**Only step left — create the admin account:**

1. Supabase → **Authentication → Users → Add user** → email + password (tick *Auto confirm*).
2. SQL Editor → run (replace the email):

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'YOUR@EMAIL.COM'
on conflict (user_id, role) do nothing;
```

Setting up a *new* Supabase project instead? Run `supabase/schema.sql`, `supabase/analytics.sql`, then `supabase/seed.sql`
(generated from `src/data/fallback.ts` with `npm run seed:sql`), then the statement above.

Public visitors get `SELECT` only; every write requires a signed-in user with the `admin` role
(enforced by Row Level Security — the check lives in the non-exposed `private` schema).
Only the publishable key is used in the browser — no service-role key anywhere.

## 3. Hidden developer access

- Click the **MDA** logo in the navbar **5 times within 2.5 seconds** → the *Developer Access* modal opens.
- Keyboard shortcut: **Ctrl + Shift + A**.
- After signing in you land on `/admin` (blocked and `noindex` for everyone else).

Dashboard sections: Dashboard, Profile, Education, Experience, Skills, Projects, Social Links, Statistics, Media Library, Site Texts, Messages, Settings, Logout.
Everything you save is written to Supabase and appears immediately on the public site.

## 4. Deploy to Vercel

1. Push the repository to GitHub.
2. Vercel → **New Project** → import the repo (framework auto-detected, build `bun run build`).
3. Add environment variables (see `.env.example`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - optional: `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`
4. Deploy. In Supabase → **Authentication → URL Configuration**, add your Vercel domain to the redirect URLs (needed for password reset).

## 5. Where to change things

| What | Where |
| --- | --- |
| Name, headline, bio, photo, email, phone, GitHub, LinkedIn, WhatsApp | Dashboard → **Profile** (or `supabase/seed.sql`) |
| Projects (add / edit / delete, featured, order, images, links, tech) | Dashboard → **Projects** |
| Education / Experience / Skills / Social links | Dashboard → matching section |
| Contact messages | Dashboard → **Messages** |
| Fallback content used before the database is seeded | `src/data/fallback.ts` |
| Statistics numbers (5+ projects, …) | Dashboard → **Statistics** |
| Site title / description / SEO, brand colours, favicon | Dashboard → **Site Settings** (applied live to the site) |
| Hero card values, About pillars, every button/label | Dashboard → **Site Texts** (EN / FR / AR) |
| Translations EN / FR / AR | `src/lib/i18n.tsx` |
| Colours, fonts, shadows, radius (design system) | `src/styles.css` |
| SEO title / description / JSON-LD | `src/routes/index.tsx` and `src/routes/__root.tsx` |
| Crawling rules / sitemap | `public/robots.txt`, `public/sitemap.xml` |
| Image uploads (Cloudinary) | `src/components/admin/image-field.tsx` + env vars |

## 6. Structure

```
src/
  routes/       index.tsx (portfolio) · admin.tsx (dashboard) · reset-password.tsx
  components/
    site/       navbar hero about education experience skills projects journey contact footer developer-login
    admin/      crud-manager profile-editor messages-manager image-field
  lib/          supabase.ts portfolio.ts i18n.tsx theme.tsx
  data/         types.ts fallback.ts
supabase/       schema.sql · seed.sql (generated)
scripts/        generate-seed.mjs
```


## Visitor analytics

Dashboard → **Analytics**: unique visitors, page views, sessions, new vs returning, traffic over time,
devices, browsers, OS, site language, traffic sources, visitor regions (time zone), busiest hours/days,
sections viewed, outbound link clicks and latest visits — with date-range, device, language and source
filters, CSV export and a "delete all data" button.

Privacy-friendly by design: no cookies, no IP address, no fingerprinting — only a random anonymous id kept in
the visitor's browser. "Do Not Track", bots and your own signed-in visits are not counted. Visitors can only
*insert* events; only the admin can read them (Row Level Security).

If the dashboard says "This account is not an administrator", run the SQL it displays once in Supabase.
