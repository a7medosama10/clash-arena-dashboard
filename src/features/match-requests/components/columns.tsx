import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { MoreHorizontal } from 'lucide-react'
import { Badge } from '@/core/ui/badge'
import { Button } from '@/core/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/core/ui/dropdown-menu'
import type { MatchRequestListItem, MatchRequestStatus } from '@/features/match-requests/types'

const STATUS_STYLES: Record<MatchRequestStatus, string> = {
  pending: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  accepted: 'bg-success/15 text-success',
  rejected: 'bg-destructive/15 text-destructive',
  expired: 'bg-destructive/15 text-destructive',
  cancelled: 'bg-muted text-muted-foreground',
}

interface MatchRequestColumnHandlers {
  onForceExpire: (row: MatchRequestListItem) => void
  onDelete: (row: MatchRequestListItem) => void
}

export function buildMatchRequestColumns({
  onForceExpire,
  onDelete,
}: MatchRequestColumnHandlers): ColumnDef<MatchRequestListItem>[] {
  return [
    {
      accessorKey: 'createdAt',
      header: 'Created',
      enableSorting: true,
      cell: ({ row }) => format(new Date(row.original.createdAt), 'MMM d, yyyy p'),
    },
    {
      accessorKey: 'groupName',
      header: 'Group',
      enableSorting: false,
      cell: ({ row }) => row.original.groupName ?? '—',
    },
    {
      id: 'players',
      header: 'Requester → Opponent',
      enableSorting: false,
      cell: ({ row }) => (
        <p className="text-sm">
          {row.original.requesterName} <span className="text-muted-foreground">→</span>{' '}
          {row.original.opponentName}
        </p>
      ),
    },
    {
      id: 'claimed',
      header: 'Claimed result',
      enableSorting: false,
      cell: ({ row }) => (
        <span className="tabular-nums">
          {row.original.winnerName} {row.original.winnerScore}–{row.original.loserScore}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className={`capitalize ${STATUS_STYLES[row.original.status]}`}>
            {row.original.status}
          </Badge>
          {row.original.isOverdue && (
            <Badge variant="destructive" className="text-[10px]">
              Overdue
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'expiresAt',
      header: 'Expires',
      enableSorting: false,
      cell: ({ row }) => format(new Date(row.original.expiresAt), 'MMM d, yyyy p'),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={(e) => e.stopPropagation()}
              aria-label="Row actions"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            {row.original.status === 'pending' && (
              <DropdownMenuItem onClick={() => onForceExpire(row.original)}>
                Force expire
              </DropdownMenuItem>
            )}
            <DropdownMenuItem variant="destructive" onClick={() => onDelete(row.original)}>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}
