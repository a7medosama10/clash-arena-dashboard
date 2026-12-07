import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { groupsKeys } from '@/features/groups/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

interface UpdateGroupVars {
  id: string
  name: string
  description: string | null
  maxMembers: number
  isPublic: boolean
}

export function useUpdateGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: UpdateGroupVars) => {
      await groupsRepository.updateGroup(vars.id, vars)
      await logAdminAction({
        action: 'update_group',
        targetTable: 'groups',
        targetId: vars.id,
        metadata: {
          name: vars.name,
          description: vars.description,
          max_members: vars.maxMembers,
          is_public: vars.isPublic,
        },
      })
    },
    onSuccess: (_data, vars) => {
      toast.success('Group updated')
      void queryClient.invalidateQueries({ queryKey: groupsKeys.detail(vars.id) })
      void queryClient.invalidateQueries({ queryKey: groupsKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to update group', { description: error.message })
    },
  })
}
