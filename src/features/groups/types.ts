export interface GroupListItem {
  id: string
  name: string
  inviteCode: string | null
  description: string | null
  avatarUrl: string | null
  isPublic: boolean
  maxMembers: number
  createdAt: string
  archivedAt: string | null
  createdBy: string | null
  ownerName: string | null
  memberCount: number
  matchCount: number
}

export interface GroupMember {
  id: string
  userId: string
  name: string
  email: string
  role: string
  joinedAt: string
}

export interface GroupMatchSummary {
  id: string
  winnerId: string
  winnerName: string
  loserId: string
  loserName: string
  winnerScore: number
  loserScore: number
  status: string | null
  createdAt: string
}

export interface GroupSeasonSummary {
  id: string
  name: string
  status: string
  startsAt: string | null
  endsAt: string | null
}

/** Best-effort win/loss ranking for a quick admin preview — not the app's official leaderboard formula. */
export interface GroupLeaderboardEntry {
  userId: string
  name: string
  wins: number
  losses: number
}

export interface GroupDetail extends GroupListItem {
  members: GroupMember[]
  matches: GroupMatchSummary[]
  seasons: GroupSeasonSummary[]
  leaderboard: GroupLeaderboardEntry[]
}

export interface GroupsPageParams {
  page: number
  pageSize: number
  search?: string
  visibility?: 'all' | 'public' | 'private'
  status?: 'all' | 'active' | 'archived'
  sortBy?: 'name' | 'created_at'
  sortDir?: 'asc' | 'desc'
}

export interface GroupsPageResult {
  rows: GroupListItem[]
  totalCount: number
}
