import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminUsersRepository } from '@/features/settings/api/adminUsersRepository'
import { manageAdmins } from '@/features/settings/api/manageAdmins'

const ADMIN_USERS_KEY = ['settings', 'admin-users'] as const

export function useAdminUsers() {
  return useQuery({
    queryKey: ADMIN_USERS_KEY,
    queryFn: () => adminUsersRepository.listAdmins(),
  })
}

export function useAddAdmin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (vars: { email: string; note?: string }) => manageAdmins.addByEmail(vars.email, vars.note),
    onSuccess: () => {
      toast.success('Admin added')
      void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_KEY })
    },
    onError: (error: Error) => {
      toast.error('Failed to add admin', { description: error.message })
    },
  })
}

export function useRemoveAdmin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => manageAdmins.remove(userId),
    onSuccess: () => {
      toast.success('Admin removed')
      void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_KEY })
    },
    onError: (error: Error) => {
      toast.error('Failed to remove admin', { description: error.message })
    },
  })
}
