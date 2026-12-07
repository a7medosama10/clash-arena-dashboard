-- Run this FIRST, in the Supabase SQL editor, before anything else.
-- Reconcile the results against CLASH_ARENA_DASHBOARD_PLAN.md §3 (schema) before proceeding.

-- Columns for every table the dashboard touches:
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('users','groups','group_members','matches','match_requests',
                     'user_notifications','user_tokens','seasons','achievements','user_achievements')
order by table_name, ordinal_position;

-- Is RLS enabled on each table?
select relname, relrowsecurity
from pg_class
where relname in ('users','groups','group_members','matches','match_requests',
                  'user_notifications','user_tokens','seasons','achievements','user_achievements');

-- Existing policies:
select tablename, policyname, cmd, qual, with_check
from pg_policies where schemaname = 'public' order by tablename;

-- Existing CHECK constraints (confirm status/type allowed values):
select conrelid::regclass as tbl, conname, pg_get_constraintdef(oid)
from pg_constraint where contype = 'c' and connamespace = 'public'::regnamespace;
