import { useQuery } from '@tanstack/react-query'
import { matchRequestsRepository } from '@/features/match-requests/api/matchRequestsRepository'
import { matchRequestsKeys } from '@/features/match-requests/api/queryKeys'

export function useMatchRequestDetail(id: string | undefined) {
  return useQuery({
    queryKey: matchRequestsKeys.detail(id ?? ''),
    queryFn: () => matchRequestsRepository.getMatchRequestDetail(id as string),
    enabled: Boolean(id),
  })
}
