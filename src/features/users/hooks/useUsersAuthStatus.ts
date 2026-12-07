import { useQuery } from '@tanstack/react-query'
import { adminUserActions } from '@/features/users/api/adminUserActions'

export function useUsersAuthStatus(userIds: string[]) {
  const sortedIds = [...userIds].sort()

  return useQuery({
    queryKey: ['users', 'auth-status', sortedIds],
    queryFn: () => adminUserActions.getUsersAuthStatus(sortedIds),
    enabled: sortedIds.length > 0,
    staleTime: 15_000,
  })
}
