import type { MatchRequestsPageParams } from '@/features/match-requests/types'

export const matchRequestsKeys = {
  all: ['match-requests'] as const,
  lists: () => [...matchRequestsKeys.all, 'list'] as const,
  list: (params: MatchRequestsPageParams) => [...matchRequestsKeys.lists(), params] as const,
  details: () => [...matchRequestsKeys.all, 'detail'] as const,
  detail: (id: string) => [...matchRequestsKeys.details(), id] as const,
  stuckCount: () => [...matchRequestsKeys.all, 'stuck-count'] as const,
}
