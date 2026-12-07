import { useQuery } from '@tanstack/react-query'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { groupsKeys } from '@/features/groups/api/queryKeys'
import type { GroupsPageParams } from '@/features/groups/types'

export function useGroupsPage(params: GroupsPageParams) {
  return useQuery({
    queryKey: groupsKeys.list(params),
    queryFn: () => groupsRepository.getGroupsPage(params),
    placeholderData: (previous) => previous,
  })
}
