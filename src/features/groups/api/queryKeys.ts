import type { GroupsPageParams } from '@/features/groups/types'

export const groupsKeys = {
  all: ['groups'] as const,
  lists: () => [...groupsKeys.all, 'list'] as const,
  list: (params: GroupsPageParams) => [...groupsKeys.lists(), params] as const,
  details: () => [...groupsKeys.all, 'detail'] as const,
  detail: (id: string) => [...groupsKeys.details(), id] as const,
}
