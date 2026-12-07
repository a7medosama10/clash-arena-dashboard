import { useEffect, useRef } from 'react'
import { animate, useMotionValue, useTransform } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/core/lib/cn'
import { Card, CardContent } from '@/core/ui/card'

function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const motionValue = useMotionValue(0)
  const rounded = useTransform(motionValue, (v) =>
    decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString(),
  )
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const controls = animate(motionValue, value, { duration: 0.6, ease: 'easeOut' })
    return () => controls.stop()
  }, [value, motionValue])

  useEffect(() => rounded.on('change', (v) => ref.current && (ref.current.textContent = v)), [rounded])

  return <span ref={ref}>0</span>
}

export function StatCard({
  label,
  value,
  suffix,
  decimals = 0,
  icon: Icon,
  trend,
  className,
}: {
  label: string
  value: number
  /** Appended after the animated number, e.g. "%". */
  suffix?: string
  decimals?: number
  icon?: LucideIcon
  trend?: { value: number; label: string }
  className?: string
}) {
  const isPositive = (trend?.value ?? 0) >= 0

  return (
    <Card className={cn(className)}>
      <CardContent className="flex items-start justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-sm">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            <CountUp value={value} decimals={decimals} />
            {suffix}
          </p>
          {trend && (
            <p className={cn('mt-1 text-xs', isPositive ? 'text-success' : 'text-destructive')}>
              {isPositive ? '+' : ''}
              {trend.value}% {trend.label}
            </p>
          )}
        </div>
        {Icon && (
          <div className="text-primary flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="size-5" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
