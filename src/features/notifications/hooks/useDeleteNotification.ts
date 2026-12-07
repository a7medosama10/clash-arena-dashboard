import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { notificationsRepository } from '@/features/notifications/api/notificationsRepository'
import { notificationsKeys } from '@/features/notifications/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

export function useDeleteNotification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await notificationsRepository.deleteNotification(id)
      await logAdminAction({
        action: 'delete_notification',
        targetTable: 'user_notifications',
        targetId: String(id),
      })
    },
    onSuccess: () => {
      toast.success('Notification deleted')
      void queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to delete notification', { description: error.message })
    },
  })
}
