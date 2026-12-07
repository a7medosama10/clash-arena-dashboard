create table if not exists admin_audit_log (
  id bigserial primary key,
  actor_id uuid references auth.users(id),
  actor_email text,
  action text not null,          -- e.g. 'delete_match', 'ban_user', 'archive_group'
  target_table text,             -- e.g. 'matches'
  target_id text,                -- id of affected row (text to allow uuid or int)
  metadata jsonb default '{}',   -- before/after, reason, etc.
  created_at timestamptz default now()
);

alter table admin_audit_log enable row level security;

drop policy if exists audit_admin_select on admin_audit_log;
drop policy if exists audit_admin_insert on admin_audit_log;

-- Admins can read the log and insert their own entries.
create policy audit_admin_select on admin_audit_log for select using (is_admin());
create policy audit_admin_insert on admin_audit_log for insert with check (is_admin() and actor_id = auth.uid());
-- No update/delete policies -> the log is append-only.
