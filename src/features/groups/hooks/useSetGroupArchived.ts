import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { groupsKeys } from '@/features/groups/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

export function useSetGroupArchived() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: { id: string; archived: boolean }) => {
      await groupsRepository.setArchived(vars.id, vars.archived)
      await logAdminAction({
        action: vars.archived ? 'archive_group' : 'unarchive_group',
        targetTable: 'groups',
        targetId: vars.id,
      })
    },
    onSuccess: (_data, vars) => {
      toast.success(vars.archived ? 'Group archived' : 'Group unarchived')
      void queryClient.invalidateQueries({ queryKey: groupsKeys.detail(vars.id) })
      void queryClient.invalidateQueries({ queryKey: groupsKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to update group', { description: error.message })
    },
  })
}
