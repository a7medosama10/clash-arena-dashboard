import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { format } from 'date-fns'
import type { MatchesTimeseriesPoint } from '@/features/dashboard/types'
import { axisTickStyle, CHART_GRID_COLOR, tooltipContentStyle, tooltipLabelStyle } from './chartTheme'

export function MatchesTimeseriesChart({ data }: { data: MatchesTimeseriesPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
        <CartesianGrid stroke={CHART_GRID_COLOR} vertical={false} />
        <XAxis
          dataKey="day"
          tickFormatter={(v: string) => format(new Date(v), 'MMM d')}
          tick={axisTickStyle}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
        />
        <YAxis tick={axisTickStyle} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
        <Tooltip
          contentStyle={tooltipContentStyle}
          labelStyle={tooltipLabelStyle}
          labelFormatter={(v) => format(new Date(v as string), 'MMM d, yyyy')}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="completed" name="Completed" stackId="s" fill="var(--color-chart-good)" radius={[0, 0, 0, 0]} />
        <Bar dataKey="disputed" name="Disputed" stackId="s" fill="var(--color-chart-warning)" />
        <Bar dataKey="void" name="Void" stackId="s" fill="var(--color-muted-foreground)" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
