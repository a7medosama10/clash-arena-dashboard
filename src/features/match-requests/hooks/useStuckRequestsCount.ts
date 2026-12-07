import { useQuery } from '@tanstack/react-query'
import { matchRequestsRepository } from '@/features/match-requests/api/matchRequestsRepository'
import { matchRequestsKeys } from '@/features/match-requests/api/queryKeys'

export function useStuckRequestsCount() {
  return useQuery({
    queryKey: matchRequestsKeys.stuckCount(),
    queryFn: () => matchRequestsRepository.getStuckRequestsCount(),
    staleTime: 30_000,
  })
}
