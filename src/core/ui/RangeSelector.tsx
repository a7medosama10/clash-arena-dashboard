import { Button } from '@/core/ui/button'
import { cn } from '@/core/lib/cn'
import type { DateRange } from '@/core/lib/dateRange'

const OPTIONS: { value: DateRange; label: string }[] = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
  { value: 'all', label: 'All' },
]

export function RangeSelector({ value, onChange }: { value: DateRange; onChange: (v: DateRange) => void }) {
  return (
    <div className="bg-muted flex items-center gap-0.5 rounded-md p-0.5">
      {OPTIONS.map((opt) => (
        <Button
          key={opt.value}
          size="sm"
          variant="ghost"
          className={cn(
            'h-7 px-2.5 text-xs',
            value === opt.value && 'bg-background shadow-xs',
          )}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </Button>
      ))}
    </div>
  )
}
