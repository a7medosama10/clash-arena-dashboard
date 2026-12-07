import { supabase } from '@/core/supabase/client'
import type { AchievementAward, AchievementCatalogItem } from '@/features/achievements/types'

export const achievementsRepository = {
  async getCatalog(): Promise<AchievementCatalogItem[]> {
    const { data, error } = await supabase.from('achievements').select('id, key, title, description, icon_url').order('title')
    if (error) throw error
    return data.map((row) => ({
      id: row.id,
      key: row.key,
      title: row.title,
      description: row.description,
      iconUrl: row.icon_url,
    }))
  },

  async updateAchievement(
    id: string,
    patch: { title: string; description: string | null; iconUrl: string | null },
  ): Promise<void> {
    const { error } = await supabase
      .from('achievements')
      .update({ title: patch.title, description: patch.description, icon_url: patch.iconUrl })
      .eq('id', id)
    if (error) throw error
  },

  async getAwards(): Promise<AchievementAward[]> {
    const { data, error } = await supabase
      .from('user_achievements')
      .select(
        'id, user_id, achievement_id, group_id, awarded_at, users(name), achievements(title), groups(name)',
      )
      .order('awarded_at', { ascending: false })
      .limit(200)
    if (error) throw error

    return data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      userName: (row.users as { name: string } | null)?.name ?? 'Unknown',
      achievementId: row.achievement_id,
      achievementTitle: (row.achievements as { title: string } | null)?.title ?? 'Unknown',
      groupId: row.group_id,
      groupName: (row.groups as { name: string } | null)?.name ?? null,
      awardedAt: row.awarded_at,
    }))
  },

  async grantAchievement(userId: string, achievementId: string, groupId: string | null): Promise<void> {
    const { error } = await supabase
      .from('user_achievements')
      .insert({ user_id: userId, achievement_id: achievementId, group_id: groupId })
    if (error) throw error
  },

  async revokeAchievement(id: string): Promise<void> {
    const { error } = await supabase.from('user_achievements').delete().eq('id', id)
    if (error) throw error
  },
}
