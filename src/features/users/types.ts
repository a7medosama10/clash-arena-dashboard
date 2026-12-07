export interface UserListItem {
  id: string
  name: string
  email: string
  phoneNumber: string | null
  age: number | null
  profileImage: string | null
  createdAt: string
  groupCount: number
  matchCount: number
  wins: number
  losses: number
}

export interface UserGroupMembership {
  groupId: string
  groupName: string
  role: string
  joinedAt: string
}

export interface UserMatchSummary {
  id: string
  opponentId: string
  opponentName: string
  isWin: boolean
  myScore: number
  opponentScore: number
  status: string | null
  createdAt: string
}

export interface UserTokenSummary {
  id: string
  deviceType: string | null
  lastActive: string | null
  createdAt: string | null
}

export interface UserAchievementSummary {
  id: string
  achievementId: string
  title: string
  groupId: string | null
  awardedAt: string
}

export interface UserDetail extends UserListItem {
  groups: UserGroupMembership[]
  matches: UserMatchSummary[]
  tokens: UserTokenSummary[]
  achievements: UserAchievementSummary[]
}

export interface UsersPageParams {
  page: number
  pageSize: number
  search?: string
  sortBy?: 'name' | 'email' | 'created_at'
  sortDir?: 'asc' | 'desc'
}

export interface UsersPageResult {
  rows: UserListItem[]
  totalCount: number
}
