-- Phase 1: SELECT-only admin policies, additive to existing app policies.
-- Apply, then re-test the mobile app before adding UPDATE/DELETE policies in later phases
-- (see supabase/sql/README.md for the rollout order).

drop policy if exists admin_select_users              on users;
drop policy if exists admin_select_groups              on groups;
drop policy if exists admin_select_group_members       on group_members;
drop policy if exists admin_select_matches             on matches;
drop policy if exists admin_select_match_requests      on match_requests;
drop policy if exists admin_select_notifications        on user_notifications;
drop policy if exists admin_select_user_tokens          on user_tokens;
drop policy if exists admin_select_seasons              on seasons;
drop policy if exists admin_select_achievements         on achievements;
drop policy if exists admin_select_user_achievements    on user_achievements;

create policy admin_select_users             on users                for select using (is_admin());
create policy admin_select_groups            on groups               for select using (is_admin());
create policy admin_select_group_members     on group_members        for select using (is_admin());
create policy admin_select_matches           on matches              for select using (is_admin());
create policy admin_select_match_requests    on match_requests       for select using (is_admin());
create policy admin_select_notifications     on user_notifications   for select using (is_admin());
create policy admin_select_user_tokens       on user_tokens          for select using (is_admin());
create policy admin_select_seasons           on seasons              for select using (is_admin());
create policy admin_select_achievements      on achievements         for select using (is_admin());
create policy admin_select_user_achievements on user_achievements    for select using (is_admin());

-- Note: if RLS is disabled on a given table (check via 00_introspection.sql), admin SELECT
-- already works without this policy — but so does anon. That's a separate hardening decision;
-- do not enable RLS on a table as a side effect of this script without checking the mobile
-- app's own policies first.
