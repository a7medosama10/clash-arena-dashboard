-- Phase 4: admin_delete_match(p_match_id).
--
-- match_requests.match_id references matches(id) with no ON DELETE clause (NO ACTION),
-- and match_id is nullable (set when a request is accepted). Deleting a match would
-- otherwise fail outright with a foreign-key violation for any accepted request that
-- produced it. Null that column first (the request keeps its own history/status, it
-- just stops pointing at a deleted match), then delete the match — in one transaction.
--
-- Prefer voidMatch over this for anything with real history; this exists for genuinely
-- erroneous rows (plan §5.6: "prefer void over delete").
create or replace function admin_delete_match(p_match_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  update match_requests set match_id = null where match_id = p_match_id;

  delete from matches where id = p_match_id;
end;
$$;

grant execute on function admin_delete_match(uuid) to authenticated;
