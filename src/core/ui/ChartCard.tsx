import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from '@/core/ui/card'
import { Skeleton } from '@/core/ui/skeleton'
import { EmptyState } from '@/core/ui/EmptyState'

export function ChartCard({
  title,
  description,
  action,
  isLoading,
  isEmpty,
  emptyMessage = 'No data yet',
  className,
  children,
}: {
  title: string
  description?: string
  action?: ReactNode
  isLoading?: boolean
  isEmpty?: boolean
  emptyMessage?: string
  className?: string
  children: ReactNode
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : isEmpty ? (
          <EmptyState title={emptyMessage} />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}
