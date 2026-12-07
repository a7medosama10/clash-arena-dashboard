import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Badge } from '@/core/ui/badge'
import type { MatchListItem, MatchStatus } from '@/features/matches/types'

const STATUS_STYLES: Record<MatchStatus, string> = {
  completed: 'bg-success/15 text-success',
  disputed: 'bg-warning/15 text-warning',
  void: 'bg-muted text-muted-foreground',
}

export const matchColumns: ColumnDef<MatchListItem>[] = [
  {
    accessorKey: 'createdAt',
    header: 'Date',
    enableSorting: true,
    cell: ({ row }) => format(new Date(row.original.createdAt), 'MMM d, yyyy p'),
  },
  {
    id: 'players',
    header: 'Winner vs Loser',
    enableSorting: false,
    cell: ({ row }) => (
      <p className="text-sm font-medium">
        {row.original.winnerName} <span className="text-muted-foreground">vs</span> {row.original.loserName}
      </p>
    ),
  },
  {
    id: 'score',
    header: 'Score',
    enableSorting: false,
    cell: ({ row }) => (
      <span className="tabular-nums">
        {row.original.winnerScore} – {row.original.loserScore}
      </span>
    ),
  },
  {
    accessorKey: 'groupName',
    header: 'Group',
    enableSorting: false,
    cell: ({ row }) => row.original.groupName ?? <span className="text-muted-foreground">Global</span>,
  },
  {
    id: 'status',
    header: 'Status',
    enableSorting: false,
    cell: ({ row }) => (
      <Badge variant="secondary" className={`capitalize ${STATUS_STYLES[row.original.status]}`}>
        {row.original.status}
      </Badge>
    ),
  },
]
