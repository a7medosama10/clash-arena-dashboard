import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { notificationsRepository } from '@/features/notifications/api/notificationsRepository'
import { notificationsKeys } from '@/features/notifications/api/queryKeys'
import type { BroadcastInput } from '@/features/notifications/types'

export function useBroadcastNotification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: BroadcastInput) => notificationsRepository.broadcast(input),
    onSuccess: ({ recipientCount }) => {
      toast.success(`Sent to ${recipientCount} recipient${recipientCount === 1 ? '' : 's'}`)
      void queryClient.invalidateQueries({ queryKey: notificationsKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to send broadcast', { description: error.message })
    },
  })
}
