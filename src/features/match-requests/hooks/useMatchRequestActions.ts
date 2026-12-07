import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { matchRequestsRepository } from '@/features/match-requests/api/matchRequestsRepository'
import { matchRequestsKeys } from '@/features/match-requests/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

export function useForceExpireRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await matchRequestsRepository.forceExpire(id)
      await logAdminAction({ action: 'force_expire_match_request', targetTable: 'match_requests', targetId: id })
    },
    onSuccess: () => {
      toast.success('Request expired')
      void queryClient.invalidateQueries({ queryKey: matchRequestsKeys.all })
    },
    onError: (error: Error) => {
      toast.error('Failed to expire request', { description: error.message })
    },
  })
}

export function useForceExpireAllStuck() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const count = await matchRequestsRepository.forceExpireAllStuck()
      await logAdminAction({
        action: 'force_expire_all_stuck_requests',
        targetTable: 'match_requests',
        metadata: { count },
      })
      return count
    },
    onSuccess: (count) => {
      toast.success(`Expired ${count} stuck request${count === 1 ? '' : 's'}`)
      void queryClient.invalidateQueries({ queryKey: matchRequestsKeys.all })
    },
    onError: (error: Error) => {
      toast.error('Failed to expire stuck requests', { description: error.message })
    },
  })
}

export function useDeleteMatchRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await matchRequestsRepository.deleteMatchRequest(id)
      await logAdminAction({ action: 'delete_match_request', targetTable: 'match_requests', targetId: id })
    },
    onSuccess: () => {
      toast.success('Request deleted')
      void queryClient.invalidateQueries({ queryKey: matchRequestsKeys.all })
    },
    onError: (error: Error) => {
      toast.error('Failed to delete request', { description: error.message })
    },
  })
}
