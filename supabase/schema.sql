-- =====================================================================
-- Mohamed Dah Agove — Portfolio CMS: complete schema (final state)
-- Run once in Supabase → SQL Editor, then run seed.sql.
-- Idempotent. Public = read-only; admin (user_roles.role='admin') = full write.
-- This is exactly what is applied on project pphosecqywimedajavjw.
-- =====================================================================

-- ---- roles ----
do $$ begin create type public.app_role as enum ('admin','user'); exception when duplicate_object then null; end $$;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
alter table public.user_roles enable row level security;
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
drop policy if exists "read own roles" on public.user_roles;
create policy "read own roles" on public.user_roles for select to authenticated using ((select auth.uid()) = user_id);

-- admin check lives in a non-exposed schema (cannot be called through the REST API)
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;
create or replace function private.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;
revoke all on function private.has_role(uuid, public.app_role) from public, anon;
grant execute on function private.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.set_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- ---- content tables (EN base columns + _fr / _ar translations) ----
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  full_name text not null, full_name_fr text, full_name_ar text,
  headline text, headline_fr text, headline_ar text,
  bio text, bio_fr text, bio_ar text,
  profile_image text, email text, phone text,
  location text, location_fr text, location_ar text,
  github_url text, linkedin_url text, whatsapp_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null, institution_fr text, institution_ar text,
  degree text not null, degree_fr text, degree_ar text,
  field text, field_fr text, field_ar text,
  level text, level_fr text, level_ar text,
  description text, description_fr text, description_ar text,
  start_year int, end_year int, start_date date, end_date date,
  current boolean not null default false,
  location text, location_fr text, location_ar text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  organization text not null, organization_fr text, organization_ar text,
  position text not null, position_fr text, position_ar text,
  department text, department_fr text, department_ar text,
  description text, description_fr text, description_ar text,
  start_date date, end_date date,
  current boolean not null default false,
  location text, location_fr text, location_ar text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null, category_fr text, category_ar text,
  name text not null, name_fr text, name_ar text,
  level int check (level is null or (level between 0 and 100)),
  icon text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null, title_fr text, title_ar text,
  slug text not null unique,
  short_description text, short_description_fr text, short_description_ar text,
  full_description text, full_description_fr text, full_description_ar text,
  problem text, problem_fr text, problem_ar text,
  solution text, solution_fr text, solution_ar text,
  features text, features_fr text, features_ar text,
  category text not null default 'Web Development', category_fr text, category_ar text,
  image_url text, live_url text, github_url text,
  technologies text[] not null default '{}',
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null, platform_fr text, platform_ar text,
  url text not null, icon text,
  enabled boolean not null default true,
  sort_order int not null default 0
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  site_title text not null, site_title_fr text, site_title_ar text,
  site_description text, site_description_fr text, site_description_ar text,
  keywords text, keywords_fr text, keywords_ar text,
  site_url text check (site_url is null or char_length(site_url) <= 300),
  og_image_url text check (og_image_url is null or char_length(og_image_url) <= 1000),
  primary_color text, accent_color text, favicon_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.stats (
  id uuid primary key default gen_random_uuid(),
  value text not null, label text not null, label_fr text, label_ar text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.ui_translations (
  key text primary key, en text, fr text, ar text,
  updated_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  name text not null, path text not null unique, url text not null,
  mime_type text, size bigint, alt_en text, alt_fr text, alt_ar text,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 255),
  subject text check (subject is null or char_length(subject) <= 150),
  message text not null check (char_length(message) between 1 and 2000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists projects_sort_idx on public.projects (sort_order);
create index if not exists skills_sort_idx on public.skills (category, sort_order);
create index if not exists messages_created_idx on public.messages (created_at desc);

-- ---- grants + RLS ----
do $$
declare t text;
begin
  foreach t in array array['profile','education','experience','skills','projects','social_links','site_settings','stats','ui_translations','media_assets']
  loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read %1$s" on public.%1$I', t);
    execute format('create policy "public read %1$s" on public.%1$I for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists "admin write %1$s" on public.%1$I', t);
    execute format('create policy "admin write %1$s" on public.%1$I for all to authenticated using (private.has_role((select auth.uid()), ''admin'')) with check (private.has_role((select auth.uid()), ''admin''))', t);
  end loop;
  foreach t in array array['profile','education','experience','skills','projects','site_settings','stats','ui_translations']
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- messages: anyone can send (unread only); only the admin reads / updates / deletes
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;
drop policy if exists "anyone can send a message" on public.messages;
create policy "anyone can send a message" on public.messages for insert to anon, authenticated
  with check (read = false and char_length(btrim(message)) > 0);
drop policy if exists "admin reads messages" on public.messages;
create policy "admin reads messages" on public.messages for select to authenticated using (private.has_role((select auth.uid()), 'admin'));
drop policy if exists "admin updates messages" on public.messages;
create policy "admin updates messages" on public.messages for update to authenticated
  using (private.has_role((select auth.uid()), 'admin')) with check (private.has_role((select auth.uid()), 'admin'));
drop policy if exists "admin deletes messages" on public.messages;
create policy "admin deletes messages" on public.messages for delete to authenticated using (private.has_role((select auth.uid()), 'admin'));

-- ---- storage: public "media" bucket (images only, 10 MB), admin-only writes ----
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media','media',true,10485760,
  array['image/png','image/jpeg','image/webp','image/gif','image/avif','image/svg+xml','image/x-icon','image/vnd.microsoft.icon'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read" on storage.objects;
drop policy if exists "media admin read" on storage.objects;
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin read" on storage.objects for select to authenticated
  using (bucket_id = 'media' and private.has_role((select auth.uid()), 'admin'));
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and private.has_role((select auth.uid()), 'admin'));
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and private.has_role((select auth.uid()), 'admin'))
  with check (bucket_id = 'media' and private.has_role((select auth.uid()), 'admin'));
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and private.has_role((select auth.uid()), 'admin'));


-- =====================================================================
-- Visitor analytics (anonymous, no IP / no cookies). Visitors may only INSERT;
-- only the admin can read or delete.
-- =====================================================================
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null check (type in ('view','section','click')),
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  session_id text not null check (char_length(session_id) between 8 and 64),
  path text check (path is null or char_length(path) <= 200),
  target text check (target is null or char_length(target) <= 300),
  referrer_host text check (referrer_host is null or char_length(referrer_host) <= 200),
  referrer text check (referrer is null or char_length(referrer) <= 500),
  device text check (device is null or device in ('mobile','tablet','desktop')),
  browser text check (browser is null or char_length(browser) <= 40),
  os text check (os is null or char_length(os) <= 40),
  lang text check (lang is null or lang in ('en','fr','ar')),
  tz text check (tz is null or char_length(tz) <= 64),
  screen_w int check (screen_w is null or screen_w between 0 and 20000),
  is_new boolean not null default false
);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_type_created_idx on public.analytics_events (type, created_at desc);
create index if not exists analytics_events_visitor_idx on public.analytics_events (visitor_id);

alter table public.analytics_events enable row level security;
grant insert on public.analytics_events to anon, authenticated;
grant select, delete on public.analytics_events to authenticated;
grant all on public.analytics_events to service_role;
drop policy if exists "anyone can record an event" on public.analytics_events;
create policy "anyone can record an event" on public.analytics_events for insert to anon, authenticated
  with check (type in ('view','section','click') and char_length(visitor_id) >= 8);
drop policy if exists "admin reads analytics" on public.analytics_events;
create policy "admin reads analytics" on public.analytics_events for select to authenticated
  using (private.has_role((select auth.uid()), 'admin'));
drop policy if exists "admin deletes analytics" on public.analytics_events;
create policy "admin deletes analytics" on public.analytics_events for delete to authenticated
  using (private.has_role((select auth.uid()), 'admin'));
