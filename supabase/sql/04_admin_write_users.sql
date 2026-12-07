-- Phase 2: run once Users management (edit/ban/delete) is being built.
-- Ban/delete of the auth account itself happens via Edge Functions (service role);
-- this UPDATE policy only covers editing profile fields (name/phone/age) directly.

drop policy if exists admin_update_users on users;
create policy admin_update_users on users for update using (is_admin()) with check (is_admin());
