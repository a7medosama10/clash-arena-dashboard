-- Phase 3: run once Groups management (edit/archive/delete/members) is being built.

drop policy if exists admin_write_groups on groups;
create policy admin_write_groups on groups
  for all using (is_admin()) with check (is_admin());

drop policy if exists admin_write_group_members on group_members;
create policy admin_write_group_members on group_members
  for all using (is_admin()) with check (is_admin());
