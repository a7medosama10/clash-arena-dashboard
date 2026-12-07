import { useState } from 'react'
import { Users, Shield, Swords, ListChecks, ShieldCheck, Flag, TrendingUp, UserPlus } from 'lucide-react'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { StatCard } from '@/core/ui/StatCard'
import { ChartCard } from '@/core/ui/ChartCard'
import { RangeSelector } from '@/core/ui/RangeSelector'
import type { DateRange } from '@/core/lib/dateRange'
import { usePreferencesStore } from '@/core/store/preferencesStore'
import { StuckRequestsWidget } from '@/features/match-requests/components/StuckRequestsWidget'
import {
  useStatsOverview,
  useUserGrowth,
  useMatchesTimeseries,
  useMatchStatusBreakdown,
  useMatchRequestFunnel,
  useTopGroups,
  useTopPlayers,
  useGroupSizeDistribution,
  useNotificationTimeseries,
  useNotificationStatsByType,
  useActivityHeatmap,
} from '@/features/dashboard/hooks/useDashboardData'
import { UserGrowthChart } from '@/features/dashboard/components/UserGrowthChart'
import { MatchesTimeseriesChart } from '@/features/dashboard/components/MatchesTimeseriesChart'
import { MatchStatusBreakdownChart } from '@/features/dashboard/components/MatchStatusBreakdownChart'
import { MatchRequestFunnelChart } from '@/features/dashboard/components/MatchRequestFunnelChart'
import { TopGroupsChart } from '@/features/dashboard/components/TopGroupsChart'
import { TopPlayersList } from '@/features/dashboard/components/TopPlayersList'
import { GroupSizeDistributionChart } from '@/features/dashboard/components/GroupSizeDistributionChart'
import { NotificationTimeseriesChart } from '@/features/dashboard/components/NotificationTimeseriesChart'
import { NotificationTypeBreakdown } from '@/features/dashboard/components/NotificationTypeBreakdown'
import { ActivityHeatmap } from '@/features/dashboard/components/ActivityHeatmap'

export function DashboardPage() {
  const defaultDateRange = usePreferencesStore((s) => s.defaultDateRange)
  const [growthRange, setGrowthRange] = useState<DateRange>(defaultDateRange)
  const [matchesRange, setMatchesRange] = useState<DateRange>(defaultDateRange)
  const [notificationsRange, setNotificationsRange] = useState<DateRange>(defaultDateRange)

  const { data: stats, isLoading: statsLoading } = useStatsOverview()
  const { data: userGrowth, isLoading: userGrowthLoading } = useUserGrowth(growthRange)
  const { data: matchesTimeseries, isLoading: matchesTimeseriesLoading } = useMatchesTimeseries(matchesRange)
  const { data: statusBreakdown, isLoading: statusBreakdownLoading } = useMatchStatusBreakdown()
  const { data: funnel, isLoading: funnelLoading } = useMatchRequestFunnel()
  const { data: topGroups, isLoading: topGroupsLoading } = useTopGroups()
  const { data: topPlayers, isLoading: topPlayersLoading } = useTopPlayers()
  const { data: sizeDistribution, isLoading: sizeDistributionLoading } = useGroupSizeDistribution()
  const { data: notificationSeries, isLoading: notificationSeriesLoading } =
    useNotificationTimeseries(notificationsRange)
  const { data: notificationByType, isLoading: notificationByTypeLoading } = useNotificationStatsByType()
  const { data: heatmap, isLoading: heatmapLoading } = useActivityHeatmap()

  return (
    <PageContainer>
      <PageHeader title="Dashboard" description="Overview of Clash Arena activity" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <StatCard label="Total users" value={stats?.totalUsers ?? 0} icon={Users} />
        <StatCard label="New users (7d)" value={stats?.newUsers7d ?? 0} icon={UserPlus} />
        <StatCard label="Total groups" value={stats?.totalGroups ?? 0} icon={Shield} />
        <StatCard label="Active groups" value={stats?.activeGroups ?? 0} icon={ShieldCheck} />
        <StatCard label="Total matches" value={stats?.totalMatches ?? 0} icon={Swords} />
        <StatCard label="Matches this week" value={stats?.matchesThisWeek ?? 0} icon={TrendingUp} />
        <StatCard label="Pending requests" value={stats?.pendingRequests ?? 0} icon={ListChecks} />
        <StatCard label="Dispute rate" value={stats?.disputeRatePct ?? 0} suffix="%" decimals={1} icon={Flag} />
      </div>

      <StuckRequestsWidget />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard
          title="User growth"
          description="Cumulative users with new signups per day"
          action={<RangeSelector value={growthRange} onChange={setGrowthRange} />}
          isLoading={userGrowthLoading || statsLoading}
          isEmpty={!userGrowth?.length}
        >
          <UserGrowthChart data={userGrowth ?? []} />
        </ChartCard>

        <ChartCard
          title="Matches per day"
          description="Completed, disputed, and void matches"
          action={<RangeSelector value={matchesRange} onChange={setMatchesRange} />}
          isLoading={matchesTimeseriesLoading}
          isEmpty={!matchesTimeseries?.length}
        >
          <MatchesTimeseriesChart data={matchesTimeseries ?? []} />
        </ChartCard>

        <ChartCard
          title="Match status breakdown"
          isLoading={statusBreakdownLoading}
          isEmpty={!statusBreakdown?.length}
        >
          <MatchStatusBreakdownChart data={statusBreakdown ?? []} />
        </ChartCard>

        <ChartCard
          title="Match request funnel"
          description="Pending requests broken down by outcome"
          isLoading={funnelLoading}
          isEmpty={!funnel?.length}
        >
          <MatchRequestFunnelChart data={funnel ?? []} />
        </ChartCard>

        <ChartCard
          title="Most active groups"
          description="Top groups by match count"
          isLoading={topGroupsLoading}
          isEmpty={!topGroups?.length}
        >
          <TopGroupsChart data={topGroups ?? []} />
        </ChartCard>

        <ChartCard title="Top players" description="Ranked by wins" isLoading={topPlayersLoading} isEmpty={!topPlayers?.length}>
          <TopPlayersList data={topPlayers ?? []} />
        </ChartCard>

        <ChartCard
          title="Group size distribution"
          description="Members per group"
          isLoading={sizeDistributionLoading}
          isEmpty={!sizeDistribution?.length}
        >
          <GroupSizeDistributionChart data={sizeDistribution ?? []} />
        </ChartCard>

        <ChartCard
          title="Notification performance"
          description="Sent vs read over time"
          action={<RangeSelector value={notificationsRange} onChange={setNotificationsRange} />}
          isLoading={notificationSeriesLoading}
          isEmpty={!notificationSeries?.length}
        >
          <div className="flex flex-col gap-4">
            <NotificationTimeseriesChart data={notificationSeries ?? []} />
            {!notificationByTypeLoading && notificationByType && notificationByType.length > 0 && (
              <NotificationTypeBreakdown data={notificationByType} />
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Activity heatmap"
          description="Matches by weekday and hour"
          className="xl:col-span-2"
          isLoading={heatmapLoading}
          isEmpty={!heatmap?.length}
        >
          <ActivityHeatmap data={heatmap ?? []} />
        </ChartCard>
      </div>
    </PageContainer>
  )
}
