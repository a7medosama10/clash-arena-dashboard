export type MatchStatus = 'completed' | 'disputed' | 'void'

export interface MatchListItem {
  id: string
  winnerId: string
  winnerName: string
  loserId: string
  loserName: string
  winnerScore: number
  loserScore: number
  groupId: string | null
  groupName: string | null
  /** Legacy rows may have a null status; the app treats that as 'completed'. */
  status: MatchStatus
  matchRequestId: string | null
  seasonId: string | null
  createdAt: string
}

export interface MatchesPageParams {
  page: number
  pageSize: number
  search?: string
  groupId?: string
  status?: 'all' | MatchStatus
  sortBy?: 'created_at'
  sortDir?: 'asc' | 'desc'
}

export interface MatchesPageResult {
  rows: MatchListItem[]
  totalCount: number
}
