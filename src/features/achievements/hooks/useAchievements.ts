import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { achievementsRepository } from '@/features/achievements/api/achievementsRepository'
import { logAdminAction } from '@/core/audit/logAdminAction'

const CATALOG_KEY = ['achievements', 'catalog'] as const
const AWARDS_KEY = ['achievements', 'awards'] as const

export function useAchievementCatalog() {
  return useQuery({
    queryKey: CATALOG_KEY,
    queryFn: () => achievementsRepository.getCatalog(),
  })
}

export function useUpdateAchievement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: {
      id: string
      title: string
      description: string | null
      iconUrl: string | null
    }) => {
      await achievementsRepository.updateAchievement(vars.id, vars)
      await logAdminAction({
        action: 'update_achievement',
        targetTable: 'achievements',
        targetId: vars.id,
        metadata: { title: vars.title },
      })
    },
    onSuccess: () => {
      toast.success('Achievement updated')
      void queryClient.invalidateQueries({ queryKey: CATALOG_KEY })
    },
    onError: (error: Error) => {
      toast.error('Failed to update achievement', { description: error.message })
    },
  })
}

export function useAchievementAwards() {
  return useQuery({
    queryKey: AWARDS_KEY,
    queryFn: () => achievementsRepository.getAwards(),
  })
}

export function useGrantAchievement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (vars: { userId: string; achievementId: string; groupId: string | null }) => {
      await achievementsRepository.grantAchievement(vars.userId, vars.achievementId, vars.groupId)
      await logAdminAction({
        action: 'grant_achievement',
        targetTable: 'user_achievements',
        metadata: { user_id: vars.userId, achievement_id: vars.achievementId, group_id: vars.groupId },
      })
    },
    onSuccess: () => {
      toast.success('Achievement granted')
      void queryClient.invalidateQueries({ queryKey: AWARDS_KEY })
    },
    onError: (error: Error) => {
      toast.error('Failed to grant achievement', { description: error.message })
    },
  })
}

export function useRevokeAchievement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await achievementsRepository.revokeAchievement(id)
      await logAdminAction({ action: 'revoke_achievement', targetTable: 'user_achievements', targetId: id })
    },
    onSuccess: () => {
      toast.success('Achievement revoked')
      void queryClient.invalidateQueries({ queryKey: AWARDS_KEY })
    },
    onError: (error: Error) => {
      toast.error('Failed to revoke achievement', { description: error.message })
    },
  })
}
