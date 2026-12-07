import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { format } from 'date-fns'
import { ArrowLeft, Clock, Trash2 } from 'lucide-react'
import { PageContainer } from '@/app/layout/PageContainer'
import { Button } from '@/core/ui/button'
import { Badge } from '@/core/ui/badge'
import { Card, CardContent } from '@/core/ui/card'
import { Skeleton } from '@/core/ui/skeleton'
import { ConfirmDialog } from '@/core/ui/ConfirmDialog'
import { ROUTES } from '@/core/config/routes'
import { useMatchRequestDetail } from '@/features/match-requests/hooks/useMatchRequestDetail'
import {
  useDeleteMatchRequest,
  useForceExpireRequest,
} from '@/features/match-requests/hooks/useMatchRequestActions'

export function MatchRequestDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: request, isLoading } = useMatchRequestDetail(id)
  const forceExpire = useForceExpireRequest()
  const deleteRequest = useDeleteMatchRequest()

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)

  if (isLoading || !request) {
    return (
      <PageContainer>
        <Skeleton className="h-8 w-64" />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate(ROUTES.matchRequests)}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">
                {request.requesterName} → {request.opponentName}
              </h1>
              <Badge variant="secondary" className="capitalize">
                {request.status}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              {request.groupName ?? 'Unknown group'} · created{' '}
              {format(new Date(request.createdAt), 'MMM d, yyyy p')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {request.status === 'pending' && (
            <Button variant="outline" onClick={() => forceExpire.mutate(request.id)}>
              <Clock />
              Force expire
            </Button>
          )}
          <Button variant="destructive" onClick={() => setDeleteConfirmOpen(true)}>
            <Trash2 />
            Delete
          </Button>
        </div>
      </div>

      <Card className="mt-6">
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-muted-foreground text-xs">Claimed winner</p>
            <Link to={ROUTES.userDetail(request.winnerId)} className="text-primary text-sm hover:underline">
              {request.winnerName}
            </Link>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Claimed loser</p>
            <Link to={ROUTES.userDetail(request.loserId)} className="text-primary text-sm hover:underline">
              {request.loserName}
            </Link>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Score</p>
            <p className="text-sm tabular-nums">
              {request.winnerScore} – {request.loserScore}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Expires</p>
            <p className="text-sm">{format(new Date(request.expiresAt), 'MMM d, yyyy p')}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Responded</p>
            <p className="text-sm">
              {request.respondedAt ? format(new Date(request.respondedAt), 'MMM d, yyyy p') : '—'}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Resulting match</p>
            {request.matchId ? (
              <Link to={ROUTES.matchDetail(request.matchId)} className="text-primary text-sm hover:underline">
                View match
              </Link>
            ) : (
              <p className="text-sm">—</p>
            )}
          </div>
          {request.note && (
            <div className="col-span-full">
              <p className="text-muted-foreground text-xs">Note</p>
              <p className="text-sm">{request.note}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete this match request?"
        description="This permanently removes the request record. This cannot be undone."
        confirmLabel="Delete request"
        variant="destructive"
        isLoading={deleteRequest.isPending}
        onConfirm={async () => {
          await deleteRequest.mutateAsync(request.id)
          navigate(ROUTES.matchRequests)
        }}
      />
    </PageContainer>
  )
}
