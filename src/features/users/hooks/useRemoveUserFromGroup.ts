import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { usersRepository } from '@/features/users/api/usersRepository'
import { usersKeys } from '@/features/users/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

export function useRemoveUserFromGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: { userId: string; groupId: string; groupName: string }) => {
      await usersRepository.removeFromGroup(vars.userId, vars.groupId)
      await logAdminAction({
        action: 'remove_user_from_group',
        targetTable: 'group_members',
        targetId: vars.userId,
        metadata: { group_id: vars.groupId, group_name: vars.groupName },
      })
    },
    onSuccess: (_data, vars) => {
      toast.success('Removed from group')
      void queryClient.invalidateQueries({ queryKey: usersKeys.detail(vars.userId) })
    },
    onError: (error: Error) => {
      toast.error('Failed to remove from group', { description: error.message })
    },
  })
}
