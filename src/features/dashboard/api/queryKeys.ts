import type { DateRange } from '@/features/dashboard/types'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  overview: () => [...dashboardKeys.all, 'overview'] as const,
  userGrowth: (range: DateRange) => [...dashboardKeys.all, 'user-growth', range] as const,
  matchesTimeseries: (range: DateRange) => [...dashboardKeys.all, 'matches-timeseries', range] as const,
  matchStatusBreakdown: () => [...dashboardKeys.all, 'match-status-breakdown'] as const,
  matchRequestFunnel: () => [...dashboardKeys.all, 'match-request-funnel'] as const,
  topGroups: () => [...dashboardKeys.all, 'top-groups'] as const,
  topPlayers: () => [...dashboardKeys.all, 'top-players'] as const,
  groupSizeDistribution: () => [...dashboardKeys.all, 'group-size-distribution'] as const,
  notificationTimeseries: (range: DateRange) => [...dashboardKeys.all, 'notification-timeseries', range] as const,
  notificationStatsByType: () => [...dashboardKeys.all, 'notification-stats-by-type'] as const,
  activityHeatmap: () => [...dashboardKeys.all, 'activity-heatmap'] as const,
}
