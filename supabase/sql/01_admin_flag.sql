-- Allow-list of admin accounts. Add rows manually for each admin.
create table if not exists admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  note text
);

-- SECURITY DEFINER so it can read admin_users regardless of that table's RLS.
create or replace function is_admin(uid uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from admin_users where user_id = uid);
$$;

grant execute on function is_admin(uuid) to authenticated;

-- Lock the admin_users table down: only admins can read it, nobody writes via API.
alter table admin_users enable row level security;

drop policy if exists admin_users_select on admin_users;
create policy admin_users_select on admin_users
  for select using (is_admin());
-- (no insert/update/delete policies -> only service role / SQL editor can modify)

-- Make your first admin (replace the uuid with your own auth user id):
-- insert into admin_users (user_id, note) values ('<YOUR-AUTH-USER-UUID>', 'primary admin');
