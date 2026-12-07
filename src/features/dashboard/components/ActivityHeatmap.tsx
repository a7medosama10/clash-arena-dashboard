import { useMemo, useState } from 'react'
import type { HeatmapPoint } from '@/features/dashboard/types'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const HOURS = Array.from({ length: 24 }, (_, i) => i)

function intensityColor(ratio: number): string {
  if (ratio === 0) return 'var(--color-muted)'
  const alpha = 0.15 + ratio * 0.85
  return `color-mix(in oklab, var(--color-chart-1) ${Math.round(alpha * 100)}%, var(--color-muted))`
}

export function ActivityHeatmap({ data }: { data: HeatmapPoint[] }) {
  const [hovered, setHovered] = useState<{ weekday: number; hour: number; count: number } | null>(null)

  const grid = useMemo(() => {
    const map = new Map<string, number>()
    let max = 0
    for (const point of data) {
      map.set(`${point.weekday}-${point.hour}`, point.matchCount)
      if (point.matchCount > max) max = point.matchCount
    }
    return { map, max: Math.max(max, 1) }
  }, [data])

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto">
        <div className="inline-grid min-w-max grid-cols-[auto_repeat(24,1fr)] gap-1">
          <div />
          {HOURS.map((h) => (
            <div key={h} className="text-muted-foreground text-center text-[9px]">
              {h % 3 === 0 ? h : ''}
            </div>
          ))}
          {WEEKDAYS.map((label, weekday) => (
            <div key={label} className="contents">
              <div className="text-muted-foreground pr-2 text-right text-[10px] leading-6">{label}</div>
              {HOURS.map((hour) => {
                const count = grid.map.get(`${weekday}-${hour}`) ?? 0
                return (
                  <div
                    key={hour}
                    className="size-6 rounded-sm transition-transform hover:scale-110"
                    style={{ background: intensityColor(count / grid.max) }}
                    onMouseEnter={() => setHovered({ weekday, hour, count })}
                    onMouseLeave={() => setHovered(null)}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="text-muted-foreground h-4 text-xs">
        {hovered
          ? `${WEEKDAYS[hovered.weekday]} ${hovered.hour}:00 — ${hovered.count} match${hovered.count === 1 ? '' : 'es'}`
          : 'Hover a cell for details'}
      </p>
    </div>
  )
}
