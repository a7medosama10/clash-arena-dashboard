import type { NotificationTypeStat } from '@/features/dashboard/types'
import { Badge } from '@/core/ui/badge'

export function NotificationTypeBreakdown({ data }: { data: NotificationTypeStat[] }) {
  return (
    <div className="flex flex-col gap-2">
      {data.map((stat) => (
        <div key={stat.type} className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              {stat.type.replace(/_/g, ' ')}
            </Badge>
            <span className="text-muted-foreground text-xs">{stat.sentCount} sent</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-muted h-1.5 w-24 overflow-hidden rounded-full">
              <div
                className="bg-chart-1 h-full rounded-full"
                style={{ width: `${stat.readRatePct}%` }}
              />
            </div>
            <span className="text-muted-foreground w-10 text-right text-xs tabular-nums">
              {stat.readRatePct}%
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
