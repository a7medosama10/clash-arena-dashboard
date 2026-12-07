import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { format } from 'date-fns'
import type { UserGrowthPoint } from '@/features/dashboard/types'
import { axisTickStyle, CHART_GRID_COLOR, tooltipContentStyle, tooltipLabelStyle } from './chartTheme'

export function UserGrowthChart({ data }: { data: UserGrowthPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="userGrowthFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.25} />
            <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={CHART_GRID_COLOR} vertical={false} />
        <XAxis
          dataKey="day"
          tickFormatter={(v: string) => format(new Date(v), 'MMM d')}
          tick={axisTickStyle}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
        />
        <YAxis tick={axisTickStyle} tickLine={false} axisLine={false} width={40} />
        <Tooltip
          contentStyle={tooltipContentStyle}
          labelStyle={tooltipLabelStyle}
          labelFormatter={(v) => format(new Date(v as string), 'MMM d, yyyy')}
        />
        <Bar dataKey="newUsers" name="New users" fill="var(--color-chart-2)" radius={[3, 3, 0, 0]} barSize={6} />
        <Area
          type="monotone"
          dataKey="cumulativeUsers"
          name="Total users"
          stroke="var(--color-chart-1)"
          strokeWidth={2}
          fill="url(#userGrowthFill)"
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
