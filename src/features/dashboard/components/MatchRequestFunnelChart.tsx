import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { MatchRequestFunnelPoint } from '@/features/dashboard/types'
import { axisTickStyle, tooltipContentStyle } from './chartTheme'

const STATUS_ORDER = ['pending', 'accepted', 'rejected', 'expired', 'cancelled']

const STATUS_COLORS: Record<string, string> = {
  pending: 'var(--color-chart-1)',
  accepted: 'var(--color-chart-good)',
  rejected: 'var(--color-chart-critical)',
  expired: 'var(--color-chart-critical)',
  cancelled: 'var(--color-muted-foreground)',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  expired: 'Expired',
  cancelled: 'Cancelled',
}

export function MatchRequestFunnelChart({ data }: { data: MatchRequestFunnelPoint[] }) {
  const byStatus = new Map(data.map((d) => [d.status, d.count]))
  const chartData = STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_LABELS[status],
    count: byStatus.get(status) ?? 0,
  }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16, top: 8 }}>
        <XAxis type="number" tick={axisTickStyle} tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="label"
          tick={axisTickStyle}
          tickLine={false}
          axisLine={false}
          width={70}
        />
        <Tooltip contentStyle={tooltipContentStyle} cursor={{ fill: 'var(--color-accent)' }} />
        <Bar dataKey="count" name="Requests" radius={[0, 3, 3, 0]} barSize={18}>
          {chartData.map((entry) => (
            <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
