import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { MatchStatusBreakdownPoint } from '@/features/dashboard/types'
import { tooltipContentStyle } from './chartTheme'

const STATUS_COLORS: Record<string, string> = {
  completed: 'var(--color-chart-good)',
  disputed: 'var(--color-chart-warning)',
  void: 'var(--color-muted-foreground)',
}

const STATUS_LABELS: Record<string, string> = {
  completed: 'Completed',
  disputed: 'Disputed',
  void: 'Void',
}

export function MatchStatusBreakdownChart({ data }: { data: MatchStatusBreakdownPoint[] }) {
  const chartData = data.map((d) => ({ ...d, label: STATUS_LABELS[d.status] ?? d.status }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          dataKey="count"
          nameKey="label"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
          stroke="var(--color-card)"
          strokeWidth={2}
        >
          {chartData.map((entry) => (
            <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? 'var(--color-chart-1)'} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipContentStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
