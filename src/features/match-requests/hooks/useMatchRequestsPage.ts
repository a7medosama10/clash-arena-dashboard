import { useQuery } from '@tanstack/react-query'
import { matchRequestsRepository } from '@/features/match-requests/api/matchRequestsRepository'
import { matchRequestsKeys } from '@/features/match-requests/api/queryKeys'
import type { MatchRequestsPageParams } from '@/features/match-requests/types'

export function useMatchRequestsPage(params: MatchRequestsPageParams) {
  return useQuery({
    queryKey: matchRequestsKeys.list(params),
    queryFn: () => matchRequestsRepository.getMatchRequestsPage(params),
    placeholderData: (previous) => previous,
  })
}
