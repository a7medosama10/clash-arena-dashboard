import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { matchesRepository } from '@/features/matches/api/matchesRepository'
import { matchesKeys } from '@/features/matches/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

export function useDeleteMatch() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await matchesRepository.deleteMatch(id)
      await logAdminAction({ action: 'delete_match', targetTable: 'matches', targetId: id })
    },
    onSuccess: () => {
      toast.success('Match deleted')
      void queryClient.invalidateQueries({ queryKey: matchesKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to delete match', { description: error.message })
    },
  })
}
