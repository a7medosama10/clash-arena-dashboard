-- Phase 5: analytics RPCs. All SECURITY DEFINER + is_admin()-gated, per plan §5.3 —
-- aggregation happens in SQL so the browser never pulls raw rows for charts.

create or replace function admin_stats_overview()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  result jsonb;
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  select jsonb_build_object(
    'total_users', (select count(*) from users),
    'new_users_7d', (select count(*) from users where created_at >= now() - interval '7 days'),
    'new_users_30d', (select count(*) from users where created_at >= now() - interval '30 days'),
    'total_groups', (select count(*) from groups),
    'active_groups', (select count(*) from groups where archived_at is null),
    'total_matches', (select count(*) from matches),
    'matches_this_week', (select count(*) from matches where created_at >= now() - interval '7 days'),
    'pending_requests', (select count(*) from match_requests where status = 'pending'),
    'match_integrity_pct', (
      select case when count(*) = 0 then 0
        else round(100.0 * count(*) filter (where match_request_id is not null) / count(*), 1)
      end
      from matches
    ),
    'dispute_rate_pct', (
      select case when count(*) = 0 then 0
        else round(100.0 * count(*) filter (where status = 'disputed') / count(*), 1)
      end
      from matches
    )
  ) into result;

  return result;
end;
$$;

create or replace function admin_user_growth_timeseries(p_days int default 30)
returns table(day date, new_users bigint, cumulative_users bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  with days as (
    select generate_series(current_date - (p_days - 1), current_date, interval '1 day')::date as day
  ),
  daily as (
    select created_at::date as d, count(*) as c from users group by 1
  ),
  base as (
    select count(*) as c from users where created_at::date < (current_date - (p_days - 1))
  )
  select
    d.day,
    coalesce(daily.c, 0) as new_users,
    (select c from base) + sum(coalesce(daily.c, 0)) over (order by d.day) as cumulative_users
  from days d
  left join daily on daily.d = d.day
  order by d.day;
end;
$$;

create or replace function admin_matches_timeseries(p_days int default 30)
returns table(day date, completed_count bigint, disputed_count bigint, void_count bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  with days as (
    select generate_series(current_date - (p_days - 1), current_date, interval '1 day')::date as day
  )
  select
    d.day,
    count(m.id) filter (where coalesce(m.status, 'completed') = 'completed') as completed_count,
    count(m.id) filter (where m.status = 'disputed') as disputed_count,
    count(m.id) filter (where m.status = 'void') as void_count
  from days d
  left join matches m on m.created_at::date = d.day
  group by d.day
  order by d.day;
end;
$$;

create or replace function admin_match_status_breakdown()
returns table(status text, count bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  select coalesce(m.status, 'completed') as status, count(*) as count
  from matches m
  group by 1;
end;
$$;

create or replace function admin_match_request_funnel()
returns table(status text, count bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  select mr.status, count(*) as count
  from match_requests mr
  group by 1;
end;
$$;

create or replace function admin_top_groups(p_limit int default 8)
returns table(group_id uuid, group_name text, match_count bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  select g.id, g.name, count(m.id) as match_count
  from groups g
  left join matches m on m.group_id = g.id
  group by g.id, g.name
  order by match_count desc, g.name
  limit p_limit;
end;
$$;

create or replace function admin_top_players(p_limit int default 10)
returns table(user_id uuid, user_name text, wins bigint, losses bigint, total_matches bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  with results as (
    select winner_id as uid, 1 as win, 0 as loss from matches
    union all
    select loser_id as uid, 0, 1 from matches
  )
  select u.id, u.name, sum(r.win) as wins, sum(r.loss) as losses, sum(r.win) + sum(r.loss) as total_matches
  from results r
  join users u on u.id = r.uid
  group by u.id, u.name
  order by wins desc, total_matches desc
  limit p_limit;
end;
$$;

create or replace function admin_group_size_distribution()
returns table(bucket text, count bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  with sizes as (
    select group_id, count(*) as member_count from group_members group by group_id
  )
  select
    case
      when member_count <= 2 then '1-2'
      when member_count <= 5 then '3-5'
      when member_count <= 10 then '6-10'
      when member_count <= 20 then '11-20'
      else '21+'
    end as bucket,
    count(*) as count
  from sizes
  group by 1;
end;
$$;

create or replace function admin_notification_timeseries(p_days int default 30)
returns table(day date, sent_count bigint, read_count bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  with days as (
    select generate_series(current_date - (p_days - 1), current_date, interval '1 day')::date as day
  )
  select
    d.day,
    count(n.id) as sent_count,
    count(n.id) filter (where n.is_read) as read_count
  from days d
  left join user_notifications n on n.created_at::date = d.day
  group by d.day
  order by d.day;
end;
$$;

create or replace function admin_notification_stats_by_type()
returns table(type text, sent_count bigint, read_count bigint, read_rate_pct numeric)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  select
    n.type,
    count(*) as sent_count,
    count(*) filter (where n.is_read) as read_count,
    round(100.0 * count(*) filter (where n.is_read) / nullif(count(*), 0), 1) as read_rate_pct
  from user_notifications n
  group by n.type
  order by sent_count desc;
end;
$$;

create or replace function admin_activity_heatmap()
returns table(weekday int, hour int, match_count bigint)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  return query
  select extract(dow from m.created_at)::int as weekday, extract(hour from m.created_at)::int as hour, count(*) as match_count
  from matches m
  group by 1, 2;
end;
$$;

grant execute on function admin_stats_overview() to authenticated;
grant execute on function admin_user_growth_timeseries(int) to authenticated;
grant execute on function admin_matches_timeseries(int) to authenticated;
grant execute on function admin_match_status_breakdown() to authenticated;
grant execute on function admin_match_request_funnel() to authenticated;
grant execute on function admin_top_groups(int) to authenticated;
grant execute on function admin_top_players(int) to authenticated;
grant execute on function admin_group_size_distribution() to authenticated;
grant execute on function admin_notification_timeseries(int) to authenticated;
grant execute on function admin_notification_stats_by_type() to authenticated;
grant execute on function admin_activity_heatmap() to authenticated;
