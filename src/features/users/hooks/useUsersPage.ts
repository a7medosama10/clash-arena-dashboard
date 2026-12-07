import { useQuery } from '@tanstack/react-query'
import { usersRepository } from '@/features/users/api/usersRepository'
import { usersKeys } from '@/features/users/api/queryKeys'
import type { UsersPageParams } from '@/features/users/types'

export function useUsersPage(params: UsersPageParams) {
  return useQuery({
    queryKey: usersKeys.list(params),
    queryFn: () => usersRepository.getUsersPage(params),
    placeholderData: (previous) => previous,
  })
}
