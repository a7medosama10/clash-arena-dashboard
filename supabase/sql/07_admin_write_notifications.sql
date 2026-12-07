-- Phase 6: run once Notifications management (browse/delete) is being built.
-- The broadcast composer itself writes via the admin-broadcast-notification Edge Function.

drop policy if exists admin_write_notifications on user_notifications;
create policy admin_write_notifications on user_notifications
  for all using (is_admin()) with check (is_admin());
