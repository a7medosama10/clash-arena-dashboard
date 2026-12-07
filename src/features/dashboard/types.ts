export interface StatsOverview {
  totalUsers: number
  newUsers7d: number
  newUsers30d: number
  totalGroups: number
  activeGroups: number
  totalMatches: number
  matchesThisWeek: number
  pendingRequests: number
  matchIntegrityPct: number
  disputeRatePct: number
}

export interface UserGrowthPoint {
  day: string
  newUsers: number
  cumulativeUsers: number
}

export interface MatchesTimeseriesPoint {
  day: string
  completed: number
  disputed: number
  void: number
}

export interface MatchStatusBreakdownPoint {
  status: string
  count: number
}

export interface MatchRequestFunnelPoint {
  status: string
  count: number
}

export interface TopGroupPoint {
  groupId: string
  groupName: string
  matchCount: number
}

export interface TopPlayerPoint {
  userId: string
  userName: string
  wins: number
  losses: number
  totalMatches: number
}

export interface GroupSizeBucketPoint {
  bucket: string
  count: number
}

export interface NotificationTimeseriesPoint {
  day: string
  sent: number
  read: number
}

export interface NotificationTypeStat {
  type: string
  sentCount: number
  readCount: number
  readRatePct: number
}

export interface HeatmapPoint {
  weekday: number
  hour: number
  matchCount: number
}

export type { DateRange } from '@/core/lib/dateRange'
export { DATE_RANGE_DAYS } from '@/core/lib/dateRange'
