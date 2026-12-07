export type MatchRequestStatus = 'pending' | 'accepted' | 'rejected' | 'expired' | 'cancelled'

export interface MatchRequestListItem {
  id: string
  groupId: string
  groupName: string | null
  requesterId: string
  requesterName: string
  opponentId: string
  opponentName: string
  winnerId: string
  winnerName: string
  loserId: string
  loserName: string
  winnerScore: number
  loserScore: number
  status: MatchRequestStatus
  note: string | null
  matchId: string | null
  expiresAt: string
  createdAt: string
  respondedAt: string | null
  isOverdue: boolean
}

export interface MatchRequestsPageParams {
  page: number
  pageSize: number
  status?: 'all' | MatchRequestStatus
  overdueOnly?: boolean
  sortDir?: 'asc' | 'desc'
}

export interface MatchRequestsPageResult {
  rows: MatchRequestListItem[]
  totalCount: number
}
