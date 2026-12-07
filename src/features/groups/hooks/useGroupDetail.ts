import { useQuery } from '@tanstack/react-query'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { groupsKeys } from '@/features/groups/api/queryKeys'

export function useGroupDetail(id: string | undefined) {
  return useQuery({
    queryKey: groupsKeys.detail(id ?? ''),
    queryFn: () => groupsRepository.getGroupDetail(id as string),
    enabled: Boolean(id),
  })
}
