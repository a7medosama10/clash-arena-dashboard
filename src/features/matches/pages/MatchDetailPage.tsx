import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { format } from 'date-fns'
import { ArrowLeft, Ban, CheckCircle2, Flag, Trash2 } from 'lucide-react'
import { PageContainer } from '@/app/layout/PageContainer'
import { Button } from '@/core/ui/button'
import { Badge } from '@/core/ui/badge'
import { Card, CardContent } from '@/core/ui/card'
import { Skeleton } from '@/core/ui/skeleton'
import { ConfirmDialog } from '@/core/ui/ConfirmDialog'
import { ROUTES } from '@/core/config/routes'
import { useMatchDetail } from '@/features/matches/hooks/useMatchDetail'
import { useSetMatchStatus } from '@/features/matches/hooks/useSetMatchStatus'
import { useDeleteMatch } from '@/features/matches/hooks/useDeleteMatch'
import { MatchStatusDialog } from '@/features/matches/components/MatchStatusDialog'
import type { MatchStatus } from '@/features/matches/types'

const STATUS_STYLES: Record<MatchStatus, string> = {
  completed: 'bg-success/15 text-success',
  disputed: 'bg-warning/15 text-warning',
  void: 'bg-muted text-muted-foreground',
}

export function MatchDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: match, isLoading } = useMatchDetail(id)
  const setStatus = useSetMatchStatus()
  const deleteMatch = useDeleteMatch()

  const [pendingStatus, setPendingStatus] = useState<MatchStatus | null>(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)

  if (isLoading || !match) {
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
          <Button variant="ghost" size="icon-sm" onClick={() => navigate(ROUTES.matches)}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">
                {match.winnerName} vs {match.loserName}
              </h1>
              <Badge variant="secondary" className={`capitalize ${STATUS_STYLES[match.status]}`}>
                {match.status}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              {format(new Date(match.createdAt), 'MMM d, yyyy p')} ·{' '}
              {match.groupName ?? 'Global arena'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {match.status !== 'disputed' && (
            <Button variant="outline" onClick={() => setPendingStatus('disputed')}>
              <Flag />
              Mark disputed
            </Button>
          )}
          {match.status !== 'void' && (
            <Button variant="outline" onClick={() => setPendingStatus('void')}>
              <Ban />
              Void
            </Button>
          )}
          {match.status !== 'completed' && (
            <Button variant="outline" onClick={() => setPendingStatus('completed')}>
              <CheckCircle2 />
              Mark completed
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
            <p className="text-muted-foreground text-xs">Winner</p>
            <Link to={ROUTES.userDetail(match.winnerId)} className="text-primary text-sm hover:underline">
              {match.winnerName}
            </Link>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Loser</p>
            <Link to={ROUTES.userDetail(match.loserId)} className="text-primary text-sm hover:underline">
              {match.loserName}
            </Link>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Score</p>
            <p className="text-sm tabular-nums">
              {match.winnerScore} – {match.loserScore}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Group</p>
            {match.groupId ? (
              <Link to={ROUTES.groupDetail(match.groupId)} className="text-primary text-sm hover:underline">
                {match.groupName ?? match.groupId}
              </Link>
            ) : (
              <p className="text-sm">Global arena</p>
            )}
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Source</p>
            <p className="text-sm">
              {match.matchRequestId ? (
                <Link
                  to={ROUTES.matchRequestDetail(match.matchRequestId)}
                  className="text-primary hover:underline"
                >
                  Via match request
                </Link>
              ) : (
                'Legacy / direct'
              )}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Season</p>
            <p className="text-sm">{match.seasonId ?? '—'}</p>
          </div>
        </CardContent>
      </Card>

      <MatchStatusDialog
        open={pendingStatus !== null}
        onOpenChange={(open) => !open && setPendingStatus(null)}
        title={pendingStatus ? `Mark match as ${pendingStatus}?` : ''}
        description="This changes how the match counts toward leaderboards and stats."
        confirmLabel={pendingStatus ? `Mark ${pendingStatus}` : 'Confirm'}
        variant={pendingStatus === 'void' ? 'destructive' : 'default'}
        isLoading={setStatus.isPending}
        onConfirm={async (reason) => {
          if (!pendingStatus) return
          await setStatus.mutateAsync({ id: match.id, status: pendingStatus, reason: reason || undefined })
          setPendingStatus(null)
        }}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete this match?"
        description="This permanently removes the match record. Voiding is usually the better choice — it keeps history but excludes it from leaderboards. This cannot be undone."
        confirmLabel="Delete match"
        variant="destructive"
        requireTypedConfirmation="DELETE"
        isLoading={deleteMatch.isPending}
        onConfirm={async () => {
          await deleteMatch.mutateAsync(match.id)
          navigate(ROUTES.matches)
        }}
      />
    </PageContainer>
  )
}
