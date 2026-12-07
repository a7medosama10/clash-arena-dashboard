# Supabase SQL setup

Run these in the Supabase SQL editor, against the **same project** the Flutter app uses, in order.
After each numbered step (from 03 onward), re-test the mobile app with a normal user account —
admin policies are additive and must not change normal-user behavior.

1. `00_introspection.sql` — read-only. Verify the schema matches
   `CLASH_ARENA_DASHBOARD_PLAN.md` §3 before doing anything else.
2. `01_admin_flag.sql` — creates `admin_users` + `is_admin()`. Then run the commented
   `insert into admin_users ...` line at the bottom with your own auth user id.
3. `02_audit_log.sql` — creates `admin_audit_log` (append-only).
4. `03_admin_readonly_policies.sql` — **Phase 1**: SELECT-only admin policies on every table.
   Safe to run immediately; verify the dashboard can read everything.
5. `04_admin_write_users.sql` — **Phase 2**, when building Users management.
6. `05_admin_write_groups.sql` — **Phase 3**, when building Groups management.
7. `06_admin_write_matches.sql` — **Phase 4**, when building Matches/Match Requests management.
   Check `matches` RLS state first (see note in the file).
8. `07_admin_write_notifications.sql` — **Phase 6**, when building Notifications management.
9. `08_admin_write_seasons_achievements.sql` — **Phase 8 (optional)**, only if those tables are
   in active use.

Edge Functions (service-role, for auth-touching actions like ban/delete user and broadcast) are
specified in the plan §4.5 and will be added under `supabase/functions/` starting Phase 2.
