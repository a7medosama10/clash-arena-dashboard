-- Phase 4: run once Matches & Match Requests management (void/dispute/delete/expire) is being built.
-- Before running: check whether RLS is enabled on `matches` via 00_introspection.sql.
-- If RLS is disabled, this policy has no effect until RLS is enabled — coordinate with the
-- app's soak-period plan before flipping that on.

drop policy if exists admin_write_matches on matches;
create policy admin_write_matches on matches
  for all using (is_admin()) with check (is_admin());

drop policy if exists admin_write_match_requests on match_requests;
create policy admin_write_match_requests on match_requests
  for all using (is_admin()) with check (is_admin());
