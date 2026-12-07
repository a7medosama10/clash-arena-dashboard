import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminUserActions } from '@/features/users/api/adminUserActions'
import { usersKeys } from '@/features/users/api/queryKeys'

/** ~100 years — effectively permanent, matching the plan's suggested ban_duration. */
export const PERMANENT_BAN_DURATION = '876000h'

export function useBanUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => adminUserActions.banUser(userId, PERMANENT_BAN_DURATION),
    onSuccess: (_data, userId) => {
      toast.success('User banned')
      void queryClient.invalidateQueries({ queryKey: usersKeys.detail(userId) })
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to ban user', { description: error.message })
    },
  })
}

export function useUnbanUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => adminUserActions.unbanUser(userId),
    onSuccess: (_data, userId) => {
      toast.success('User unbanned')
      void queryClient.invalidateQueries({ queryKey: usersKeys.detail(userId) })
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to unban user', { description: error.message })
    },
  })
}
