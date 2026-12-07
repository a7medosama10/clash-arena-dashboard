import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { matchesRepository } from '@/features/matches/api/matchesRepository'
import { matchesKeys } from '@/features/matches/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'
import type { MatchStatus } from '@/features/matches/types'

export function useSetMatchStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: { id: string; status: MatchStatus; reason?: string }) => {
      await matchesRepository.setStatus(vars.id, vars.status)
      await logAdminAction({
        action: `set_match_status_${vars.status}`,
        targetTable: 'matches',
        targetId: vars.id,
        metadata: vars.reason ? { reason: vars.reason } : {},
      })
    },
    onSuccess: (_data, vars) => {
      toast.success(`Match marked as ${vars.status}`)
      void queryClient.invalidateQueries({ queryKey: matchesKeys.detail(vars.id) })
      void queryClient.invalidateQueries({ queryKey: matchesKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to update match status', { description: error.message })
    },
  })
}
