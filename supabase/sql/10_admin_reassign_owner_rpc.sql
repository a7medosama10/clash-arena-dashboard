-- Phase 3: admin_reassign_group_owner(p_group_id, p_new_owner_user_id).
-- Demotes the current owner(s) to 'admin' and promotes the target member to 'owner',
-- in one transaction so a group is never left without an owner (or with two).
create or replace function admin_reassign_group_owner(p_group_id uuid, p_new_owner_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'Forbidden';
  end if;

  if not exists (
    select 1 from group_members
    where group_id = p_group_id and user_id = p_new_owner_user_id
  ) then
    raise exception 'Target user is not a member of this group';
  end if;

  update group_members
  set role = 'admin'
  where group_id = p_group_id and role = 'owner';

  update group_members
  set role = 'owner'
  where group_id = p_group_id and user_id = p_new_owner_user_id;
end;
$$;

grant execute on function admin_reassign_group_owner(uuid, uuid) to authenticated;
