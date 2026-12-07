import { useQuery } from '@tanstack/react-query'
import { matchesRepository } from '@/features/matches/api/matchesRepository'
import { matchesKeys } from '@/features/matches/api/queryKeys'

export function useMatchDetail(id: string | undefined) {
  return useQuery({
    queryKey: matchesKeys.detail(id ?? ''),
    queryFn: () => matchesRepository.getMatchDetail(id as string),
    enabled: Boolean(id),
  })
}
