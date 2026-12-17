-- =====================================================================
-- analytics_overview(): one aggregation function feeding every chart + filter
-- of Dashboard → Analytics. SECURITY INVOKER: runs with the caller's rights, so
-- RLS applies (a non-admin simply gets empty numbers).
-- Requires the analytics_events table from schema.sql.
-- =====================================================================
create or replace function public.analytics_overview(
  p_from timestamptz, p_to timestamptz, p_grain text default 'day', p_tz text default 'UTC',
  p_device text default null, p_lang text default null, p_ref text default null
) returns jsonb
language plpgsql stable security invoker set search_path = ''
as $$
declare
  r jsonb;
  v_grain text := case when p_grain in ('hour','day','week','month') then p_grain else 'day' end;
  v_tz    text := case when p_tz is null or p_tz = '' then 'UTC' else p_tz end;
begin
  if p_to <= p_from then raise exception 'invalid range'; end if;
  if (p_to - p_from) > interval '800 days' then raise exception 'range too large'; end if;

  with
  f as (
    select e.* from public.analytics_events e
    where e.created_at >= p_from - (p_to - p_from) and e.created_at < p_to
      and (p_device is null or e.device = p_device)
      and (p_lang   is null or e.lang   = p_lang)
      and (p_ref    is null or (case when p_ref = 'direct' then e.referrer_host is null else e.referrer_host = p_ref end))
  ),
  v  as (select * from f where type = 'view' and created_at >= p_from),
  pv as (select * from f where type = 'view' and created_at <  p_from),
  tot as (
    select count(*) as views, count(distinct visitor_id) as visitors, count(distinct session_id) as sessions,
           count(distinct visitor_id) filter (where is_new) as new_visitors from v
  ),
  prev as (select count(*) as views, count(distinct visitor_id) as visitors, count(distinct session_id) as sessions from pv),
  s as (
    select generate_series(date_trunc(v_grain, p_from at time zone v_tz),
                           date_trunc(v_grain, (p_to - interval '1 second') at time zone v_tz),
                           ('1 ' || v_grain)::interval) as bucket
  ),
  sv as (
    select date_trunc(v_grain, created_at at time zone v_tz) as bucket, count(*) as views, count(distinct visitor_id) as visitors
    from v group by 1
  ),
  series as (
    select to_char(s.bucket, 'YYYY-MM-DD"T"HH24:MI') as t, coalesce(sv.views, 0) as views, coalesce(sv.visitors, 0) as visitors
    from s left join sv using (bucket) order by s.bucket
  )
  select jsonb_build_object(
    'totals', (select to_jsonb(tot) from tot),
    'previous', (select to_jsonb(prev) from prev),
    'online', (select count(distinct visitor_id) from public.analytics_events where created_at > now() - interval '5 minutes'),
    'series', (select coalesce(jsonb_agg(to_jsonb(series) order by series.t), '[]'::jsonb) from series),
    'by_hour', (select coalesce(jsonb_agg(jsonb_build_object('hour', h, 'views', coalesce(x.c, 0)) order by h), '[]'::jsonb)
      from generate_series(0, 23) h
      left join (select extract(hour from created_at at time zone v_tz)::int as hh, count(*) as c from v group by 1) x on x.hh = h),
    'by_dow', (select coalesce(jsonb_agg(jsonb_build_object('dow', d, 'views', coalesce(x.c, 0)) order by d), '[]'::jsonb)
      from generate_series(0, 6) d
      left join (select extract(dow from created_at at time zone v_tz)::int as dd, count(*) as c from v group by 1) x on x.dd = d),
    'devices', (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]'::jsonb) from (
      select coalesce(device, 'unknown') as k, count(*) as views, count(distinct visitor_id) as visitors from v group by 1) x),
    'browsers', (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]'::jsonb) from (
      select coalesce(browser, 'Other') as k, count(*) as views, count(distinct visitor_id) as visitors from v group by 1 order by 2 desc limit 8) x),
    'os', (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]'::jsonb) from (
      select coalesce(os, 'Other') as k, count(*) as views, count(distinct visitor_id) as visitors from v group by 1 order by 2 desc limit 8) x),
    'languages', (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]'::jsonb) from (
      select coalesce(lang, 'en') as k, count(*) as views, count(distinct visitor_id) as visitors from v group by 1) x),
    'regions', (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]'::jsonb) from (
      select coalesce(tz, 'Unknown') as k, count(*) as views, count(distinct visitor_id) as visitors from v group by 1 order by 2 desc limit 10) x),
    'referrers', (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]'::jsonb) from (
      select coalesce(referrer_host, 'direct') as k, count(*) as views, count(distinct visitor_id) as visitors from v group by 1 order by 2 desc limit 10) x),
    'sections', (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]'::jsonb) from (
      select target as k, count(*) as views, count(distinct visitor_id) as visitors
      from f where type = 'section' and created_at >= p_from and target is not null group by 1 order by 2 desc limit 12) x),
    'clicks', (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]'::jsonb) from (
      select target as k, count(*) as views, count(distinct visitor_id) as visitors
      from f where type = 'click' and created_at >= p_from and target is not null group by 1 order by 2 desc limit 12) x),
    'recent', (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]'::jsonb) from (
      select created_at, device, browser, os, lang, tz, coalesce(referrer_host, 'direct') as referrer, is_new
      from v order by created_at desc limit 12) x)
  ) into r;

  return r;
end;
$$;

revoke all on function public.analytics_overview(timestamptz, timestamptz, text, text, text, text, text) from public, anon;
grant execute on function public.analytics_overview(timestamptz, timestamptz, text, text, text, text, text) to authenticated, service_role;
