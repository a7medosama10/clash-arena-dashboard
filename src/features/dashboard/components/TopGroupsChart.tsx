import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TopGroupPoint } from '@/features/dashboard/types'
import { axisTickStyle, tooltipContentStyle } from './chartTheme'

export function TopGroupsChart({ data }: { data: TopGroupPoint[] }) {
  const chartData = [...data].reverse()

  return (
    <ResponsiveContainer width="100%" height={Math.max(200, chartData.length * 32)}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16, top: 8 }}>
        <XAxis type="number" tick={axisTickStyle} tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="groupName"
          tick={axisTickStyle}
          tickLine={false}
          axisLine={false}
          width={110}
        />
        <Tooltip contentStyle={tooltipContentStyle} cursor={{ fill: 'var(--color-accent)' }} />
        <Bar dataKey="matchCount" name="Matches" fill="var(--color-chart-1)" radius={[0, 3, 3, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  )
}
