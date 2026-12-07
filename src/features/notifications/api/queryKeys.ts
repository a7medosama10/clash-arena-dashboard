import type { NotificationsPageParams } from '@/features/notifications/types'

export const notificationsKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationsKeys.all, 'list'] as const,
  list: (params: NotificationsPageParams) => [...notificationsKeys.lists(), params] as const,
}
