import { AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/core/ui/card'
import { Button } from '@/core/ui/button'
import { Skeleton } from '@/core/ui/skeleton'
import { useStuckRequestsCount } from '@/features/match-requests/hooks/useStuckRequestsCount'
import { useForceExpireAllStuck } from '@/features/match-requests/hooks/useMatchRequestActions'

export function StuckRequestsWidget() {
  const { data: count, isLoading } = useStuckRequestsCount()
  const forceExpireAll = useForceExpireAllStuck()

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!count) return null

  return (
    <Card className="border-warning/40">
      <CardContent className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="text-warning flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning/15">
            <AlertTriangle className="size-4" />
          </div>
          <div>
            <p className="text-sm font-medium">
              {count} stuck match request{count === 1 ? '' : 's'}
            </p>
            <p className="text-muted-foreground text-xs">Pending, but past their expiry time.</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={forceExpireAll.isPending}
          onClick={() => forceExpireAll.mutate()}
        >
          Force-expire all
        </Button>
      </CardContent>
    </Card>
  )
}
