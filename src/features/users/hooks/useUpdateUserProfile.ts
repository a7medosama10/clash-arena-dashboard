import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { usersRepository } from '@/features/users/api/usersRepository'
import { usersKeys } from '@/features/users/api/queryKeys'
import { logAdminAction } from '@/core/audit/logAdminAction'

interface UpdateUserProfileVars {
  id: string
  name: string
  phoneNumber: string | null
  age: number | null
}

export function useUpdateUserProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: UpdateUserProfileVars) => {
      await usersRepository.updateUserProfile(vars.id, vars)
      await logAdminAction({
        action: 'update_user_profile',
        targetTable: 'users',
        targetId: vars.id,
        metadata: { name: vars.name, phone_number: vars.phoneNumber, age: vars.age },
      })
    },
    onSuccess: (_data, vars) => {
      toast.success('Profile updated')
      void queryClient.invalidateQueries({ queryKey: usersKeys.detail(vars.id) })
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error('Failed to update profile', { description: error.message })
    },
  })
}
