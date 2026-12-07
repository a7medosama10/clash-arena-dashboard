-- Phase 8 (optional): run only if seasons/achievements are in active use.

drop policy if exists admin_write_seasons on seasons;
create policy admin_write_seasons on seasons
  for all using (is_admin()) with check (is_admin());

drop policy if exists admin_write_achievements on achievements;
create policy admin_write_achievements on achievements
  for all using (is_admin()) with check (is_admin());

drop policy if exists admin_write_user_achievements on user_achievements;
create policy admin_write_user_achievements on user_achievements
  for all using (is_admin()) with check (is_admin());
