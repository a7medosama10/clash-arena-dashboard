import { useQuery } from '@tanstack/react-query'
import { notificationsRepository } from '@/features/notifications/api/notificationsRepository'
import { notificationsKeys } from '@/features/notifications/api/queryKeys'
import type { NotificationsPageParams } from '@/features/notifications/types'

export function useNotificationsPage(params: NotificationsPageParams) {
  return useQuery({
    queryKey: notificationsKeys.list(params),
    queryFn: () => notificationsRepository.getNotificationsPage(params),
    placeholderData: (previous) => previous,
  })
}
