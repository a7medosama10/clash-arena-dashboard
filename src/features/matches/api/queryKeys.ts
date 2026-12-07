import type { MatchesPageParams } from '@/features/matches/types'

export const matchesKeys = {
  all: ['matches'] as const,
  lists: () => [...matchesKeys.all, 'list'] as const,
  list: (params: MatchesPageParams) => [...matchesKeys.lists(), params] as const,
  details: () => [...matchesKeys.all, 'detail'] as const,
  detail: (id: string) => [...matchesKeys.details(), id] as const,
}
