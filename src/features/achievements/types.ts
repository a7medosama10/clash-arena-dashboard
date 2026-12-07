export interface AchievementCatalogItem {
  id: string
  key: string
  title: string
  description: string | null
  iconUrl: string | null
}

export interface AchievementAward {
  id: string
  userId: string
  userName: string
  achievementId: string
  achievementTitle: string
  groupId: string | null
  groupName: string | null
  awardedAt: string
}
