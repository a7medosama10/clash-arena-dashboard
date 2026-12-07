-- Phase 3: admin_delete_group(p_group_id).
--
-- Deletion policy for groups (documented per plan §5.5 / §9):
-- group_members, match_requests, seasons, and user_achievements are all
-- ON DELETE CASCADE to groups, so they're removed automatically and that's
-- fine — they're group-scoped operational data.
--
-- matches.group_id and user_notifications.group_id are NOT cascading (plain
-- REFERENCES, no ON DELETE clause), and both columns are nullable. Deleting
-- a group with matches would otherwise fail outright with a foreign-key
-- violation. Rather than block deletion or destroy match history, this
-- function nulls those two columns first (matches become "no group",
-- consistent with how legacy global matches already have a null group_id),
-- then deletes the group so the cascades take care of the rest. All of this
-- runs in one transaction for atomicity.
create or replace function admin_delete_group(p_group_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  update matches set group_id = null where group_id = p_group_id;
  update user_notifications set group_id = null where group_id = p_group_id;

  delete from groups where id = p_group_id;
end;
$$;

grant execute on function admin_delete_group(uuid) to authenticated;
