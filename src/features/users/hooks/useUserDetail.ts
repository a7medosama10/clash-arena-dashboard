import { useQuery } from '@tanstack/react-query'
import { usersRepository } from '@/features/users/api/usersRepository'
import { usersKeys } from '@/features/users/api/queryKeys'

export function useUserDetail(id: string | undefined) {
  return useQuery({
    queryKey: usersKeys.detail(id ?? ''),
    queryFn: () => usersRepository.getUserDetail(id as string),
    enabled: Boolean(id),
  })
}
