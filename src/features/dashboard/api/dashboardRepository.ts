import { supabase } from '@/core/supabase/client'
import type {
  DateRange,
  GroupSizeBucketPoint,
  HeatmapPoint,
  MatchesTimeseriesPoint,
  MatchRequestFunnelPoint,
  MatchStatusBreakdownPoint,
  NotificationTimeseriesPoint,
  NotificationTypeStat,
  StatsOverview,
  TopGroupPoint,
  TopPlayerPoint,
  UserGrowthPoint,
} from '@/features/dashboard/types'
import { DATE_RANGE_DAYS } from '@/features/dashboard/types'

export const dashboardRepository = {
  async getStatsOverview(): Promise<StatsOverview> {
    const { data, error } = await supabase.rpc('admin_stats_overview')
    if (error) throw error
    const raw = data as unknown as {
      total_users: number
      new_users_7d: number
      new_users_30d: number
      total_groups: number
      active_groups: number
      total_matches: number
      matches_this_week: number
      pending_requests: number
      match_integrity_pct: number
      dispute_rate_pct: number
    }
    return {
      totalUsers: raw.total_users,
      newUsers7d: raw.new_users_7d,
      newUsers30d: raw.new_users_30d,
      totalGroups: raw.total_groups,
      activeGroups: raw.active_groups,
      totalMatches: raw.total_matches,
      matchesThisWeek: raw.matches_this_week,
      pendingRequests: raw.pending_requests,
      matchIntegrityPct: Number(raw.match_integrity_pct),
      disputeRatePct: Number(raw.dispute_rate_pct),
    }
  },

  async getUserGrowth(range: DateRange): Promise<UserGrowthPoint[]> {
    const { data, error } = await supabase.rpc('admin_user_growth_timeseries', {
      p_days: DATE_RANGE_DAYS[range],
    })
    if (error) throw error
    return data.map((row) => ({
      day: row.day,
      newUsers: Number(row.new_users),
      cumulativeUsers: Number(row.cumulative_users),
    }))
  },

  async getMatchesTimeseries(range: DateRange): Promise<MatchesTimeseriesPoint[]> {
    const { data, error } = await supabase.rpc('admin_matches_timeseries', {
      p_days: DATE_RANGE_DAYS[range],
    })
    if (error) throw error
    return data.map((row) => ({
      day: row.day,
      completed: Number(row.completed_count),
      disputed: Number(row.disputed_count),
      void: Number(row.void_count),
    }))
  },

  async getMatchStatusBreakdown(): Promise<MatchStatusBreakdownPoint[]> {
    const { data, error } = await supabase.rpc('admin_match_status_breakdown')
    if (error) throw error
    return data.map((row) => ({ status: row.status ?? 'completed', count: Number(row.count) }))
  },

  async getMatchRequestFunnel(): Promise<MatchRequestFunnelPoint[]> {
    const { data, error } = await supabase.rpc('admin_match_request_funnel')
    if (error) throw error
    return data.map((row) => ({ status: row.status, count: Number(row.count) }))
  },

  async getTopGroups(limit = 8): Promise<TopGroupPoint[]> {
    const { data, error } = await supabase.rpc('admin_top_groups', { p_limit: limit })
    if (error) throw error
    return data.map((row) => ({
      groupId: row.group_id,
      groupName: row.group_name,
      matchCount: Number(row.match_count),
    }))
  },

  async getTopPlayers(limit = 10): Promise<TopPlayerPoint[]> {
    const { data, error } = await supabase.rpc('admin_top_players', { p_limit: limit })
    if (error) throw error
    return data.map((row) => ({
      userId: row.user_id,
      userName: row.user_name,
      wins: Number(row.wins),
      losses: Number(row.losses),
      totalMatches: Number(row.total_matches),
    }))
  },

  async getGroupSizeDistribution(): Promise<GroupSizeBucketPoint[]> {
    const { data, error } = await supabase.rpc('admin_group_size_distribution')
    if (error) throw error
    return data.map((row) => ({ bucket: row.bucket ?? 'unknown', count: Number(row.count) }))
  },

  async getNotificationTimeseries(range: DateRange): Promise<NotificationTimeseriesPoint[]> {
    const { data, error } = await supabase.rpc('admin_notification_timeseries', {
      p_days: DATE_RANGE_DAYS[range],
    })
    if (error) throw error
    return data.map((row) => ({
      day: row.day,
      sent: Number(row.sent_count),
      read: Number(row.read_count),
    }))
  },

  async getNotificationStatsByType(): Promise<NotificationTypeStat[]> {
    const { data, error } = await supabase.rpc('admin_notification_stats_by_type')
    if (error) throw error
    return data.map((row) => ({
      type: row.type,
      sentCount: Number(row.sent_count),
      readCount: Number(row.read_count),
      readRatePct: Number(row.read_rate_pct ?? 0),
    }))
  },

  async getActivityHeatmap(): Promise<HeatmapPoint[]> {
    const { data, error } = await supabase.rpc('admin_activity_heatmap')
    if (error) throw error
    return data.map((row) => ({
      weekday: Number(row.weekday),
      hour: Number(row.hour),
      matchCount: Number(row.match_count),
    }))
  },
}
