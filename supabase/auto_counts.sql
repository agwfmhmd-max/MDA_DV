-- =====================================================================
-- Automatic project numbers (run once, AFTER schema.sql and seed.sql).
-- Whenever a project is added / edited / deleted, the database recomputes:
--   • About section stat "Projects"            → "<count>+"        (stats.auto_source = 'projects_count')
--   • Hero card "Projects shipped"             → "<count>+"        (ui_translations: hero.card.value1)
--   • Hero card "Platforms in production"      → "<count>"         (projects that have a live URL; no "+")
-- Nothing to redeploy: the site reads these values from the database.
-- =====================================================================
alter table public.stats
  add column if not exists auto_source text
  check (auto_source is null or auto_source in ('projects_count'));

create or replace function public.sync_project_counts()
returns trigger language plpgsql set search_path = '' as $$
declare
  v_total int;
  v_live  int;
begin
  select count(*), count(*) filter (where nullif(btrim(live_url), '') is not null)
    into v_total, v_live from public.projects;

  update public.stats set value = v_total::text || '+' where auto_source = 'projects_count';

  insert into public.ui_translations (key, en, fr, ar) values
    ('hero.card.value1', v_total::text || '+', v_total::text || '+', v_total::text || '+'),
    ('hero.card.value3', v_live::text,         v_live::text,         v_live::text)
  on conflict (key) do update set en = excluded.en, fr = excluded.fr, ar = excluded.ar;

  return null;
end;
$$;

drop trigger if exists sync_project_counts on public.projects;
create trigger sync_project_counts
  after insert or update or delete on public.projects
  for each statement execute function public.sync_project_counts();

update public.stats set auto_source = 'projects_count' where label = 'Projects';
update public.projects set sort_order = sort_order where false;  -- compute the numbers now
