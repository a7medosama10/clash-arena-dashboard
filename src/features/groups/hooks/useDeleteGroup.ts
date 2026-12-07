import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { groupsKeys } from '@/features/groups/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

export function useDeleteGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await groupsRepository.deleteGroup(id)
      await logAdminAction({ action: 'delete_group', targetTable: 'groups', targetId: id })
    },
    onSuccess: () => {
      toast.success('Group deleted')
      void queryClient.invalidateQueries({ queryKey: groupsKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to delete group', { description: error.message })
    },
  })
}
