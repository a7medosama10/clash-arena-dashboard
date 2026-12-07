import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { GroupSizeBucketPoint } from '@/features/dashboard/types'
import { axisTickStyle, CHART_GRID_COLOR, tooltipContentStyle } from './chartTheme'

const BUCKET_ORDER = ['1-2', '3-5', '6-10', '11-20', '21+']

export function GroupSizeDistributionChart({ data }: { data: GroupSizeBucketPoint[] }) {
  const byBucket = new Map(data.map((d) => [d.bucket, d.count]))
  const chartData = BUCKET_ORDER.map((bucket) => ({ bucket, count: byBucket.get(bucket) ?? 0 }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ left: -20, right: 8, top: 8 }}>
        <CartesianGrid stroke={CHART_GRID_COLOR} vertical={false} />
        <XAxis dataKey="bucket" tick={axisTickStyle} tickLine={false} axisLine={false} />
        <YAxis tick={axisTickStyle} tickLine={false} axisLine={false} width={32} allowDecimals={false} />
        <Tooltip contentStyle={tooltipContentStyle} cursor={{ fill: 'var(--color-accent)' }} />
        <Bar dataKey="count" name="Groups" fill="var(--color-chart-1)" radius={[3, 3, 0, 0]} barSize={40} />
      </BarChart>
    </ResponsiveContainer>
  )
}
