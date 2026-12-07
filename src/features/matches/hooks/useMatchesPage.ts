import { useQuery } from '@tanstack/react-query'
import { matchesRepository } from '@/features/matches/api/matchesRepository'
import { matchesKeys } from '@/features/matches/api/queryKeys'
import type { MatchesPageParams } from '@/features/matches/types'

export function useMatchesPage(params: MatchesPageParams) {
  return useQuery({
    queryKey: matchesKeys.list(params),
    queryFn: () => matchesRepository.getMatchesPage(params),
    placeholderData: (previous) => previous,
  })
}
