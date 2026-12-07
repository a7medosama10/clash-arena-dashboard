import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminUserActions } from '@/features/users/api/adminUserActions'
import { usersKeys } from '@/features/users/api/queryKeys'

export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => adminUserActions.deleteUser(userId),
    onSuccess: () => {
      toast.success('User deleted')
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to delete user', { description: error.message })
    },
  })
}
