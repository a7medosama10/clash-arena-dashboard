import { useQuery } from '@tanstack/react-query'
import { dashboardRepository } from '@/features/dashboard/api/dashboardRepository'
import { dashboardKeys } from '@/features/dashboard/api/queryKeys'
import type { DateRange } from '@/features/dashboard/types'

export function useStatsOverview() {
  return useQuery({
    queryKey: dashboardKeys.overview(),
    queryFn: () => dashboardRepository.getStatsOverview(),
    staleTime: 60_000,
  })
}

export function useUserGrowth(range: DateRange) {
  return useQuery({
    queryKey: dashboardKeys.userGrowth(range),
    queryFn: () => dashboardRepository.getUserGrowth(range),
    staleTime: 60_000,
  })
}

export function useMatchesTimeseries(range: DateRange) {
  return useQuery({
    queryKey: dashboardKeys.matchesTimeseries(range),
    queryFn: () => dashboardRepository.getMatchesTimeseries(range),
    staleTime: 60_000,
  })
}

export function useMatchStatusBreakdown() {
  return useQuery({
    queryKey: dashboardKeys.matchStatusBreakdown(),
    queryFn: () => dashboardRepository.getMatchStatusBreakdown(),
    staleTime: 60_000,
  })
}

export function useMatchRequestFunnel() {
  return useQuery({
    queryKey: dashboardKeys.matchRequestFunnel(),
    queryFn: () => dashboardRepository.getMatchRequestFunnel(),
    staleTime: 60_000,
  })
}

export function useTopGroups() {
  return useQuery({
    queryKey: dashboardKeys.topGroups(),
    queryFn: () => dashboardRepository.getTopGroups(),
    staleTime: 60_000,
  })
}

export function useTopPlayers() {
  return useQuery({
    queryKey: dashboardKeys.topPlayers(),
    queryFn: () => dashboardRepository.getTopPlayers(),
    staleTime: 60_000,
  })
}

export function useGroupSizeDistribution() {
  return useQuery({
    queryKey: dashboardKeys.groupSizeDistribution(),
    queryFn: () => dashboardRepository.getGroupSizeDistribution(),
    staleTime: 60_000,
  })
}

export function useNotificationTimeseries(range: DateRange) {
  return useQuery({
    queryKey: dashboardKeys.notificationTimeseries(range),
    queryFn: () => dashboardRepository.getNotificationTimeseries(range),
    staleTime: 60_000,
  })
}

export function useNotificationStatsByType() {
  return useQuery({
    queryKey: dashboardKeys.notificationStatsByType(),
    queryFn: () => dashboardRepository.getNotificationStatsByType(),
    staleTime: 60_000,
  })
}

export function useActivityHeatmap() {
  return useQuery({
    queryKey: dashboardKeys.activityHeatmap(),
    queryFn: () => dashboardRepository.getActivityHeatmap(),
    staleTime: 60_000,
  })
}
