import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { groupsKeys } from '@/features/groups/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

export function useRemoveGroupMember() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: { groupId: string; userId: string; userName: string }) => {
      await groupsRepository.removeMember(vars.groupId, vars.userId)
      await logAdminAction({
        action: 'remove_group_member',
        targetTable: 'group_members',
        targetId: vars.groupId,
        metadata: { user_id: vars.userId, user_name: vars.userName },
      })
    },
    onSuccess: (_data, vars) => {
      toast.success('Member removed')
      void queryClient.invalidateQueries({ queryKey: groupsKeys.detail(vars.groupId) })
    },
    onError: (error: Error) => {
      toast.error('Failed to remove member', { description: error.message })
    },
  })
}

export function useChangeMemberRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: { groupId: string; userId: string; role: string }) => {
      await groupsRepository.changeMemberRole(vars.groupId, vars.userId, vars.role)
      await logAdminAction({
        action: 'change_group_member_role',
        targetTable: 'group_members',
        targetId: vars.groupId,
        metadata: { user_id: vars.userId, role: vars.role },
      })
    },
    onSuccess: (_data, vars) => {
      toast.success('Role updated')
      void queryClient.invalidateQueries({ queryKey: groupsKeys.detail(vars.groupId) })
    },
    onError: (error: Error) => {
      toast.error('Failed to update role', { description: error.message })
    },
  })
}

export function useReassignOwner() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: { groupId: string; newOwnerUserId: string }) => {
      await groupsRepository.reassignOwner(vars.groupId, vars.newOwnerUserId)
      await logAdminAction({
        action: 'reassign_group_owner',
        targetTable: 'groups',
        targetId: vars.groupId,
        metadata: { new_owner_user_id: vars.newOwnerUserId },
      })
    },
    onSuccess: (_data, vars) => {
      toast.success('Ownership reassigned')
      void queryClient.invalidateQueries({ queryKey: groupsKeys.detail(vars.groupId) })
    },
    onError: (error: Error) => {
      toast.error('Failed to reassign ownership', { description: error.message })
    },
  })
}

export function useRegenerateInviteCode() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (groupId: string) => {
      const code = await groupsRepository.regenerateInviteCode(groupId)
      await logAdminAction({
        action: 'regenerate_invite_code',
        targetTable: 'groups',
        targetId: groupId,
        metadata: { new_invite_code: code },
      })
      return code
    },
    onSuccess: (_data, groupId) => {
      toast.success('Invite code regenerated')
      void queryClient.invalidateQueries({ queryKey: groupsKeys.detail(groupId) })
      void queryClient.invalidateQueries({ queryKey: groupsKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to regenerate invite code', { description: error.message })
    },
  })
}
