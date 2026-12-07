import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Badge } from '@/core/ui/badge'
import type { AuditLogEntry } from '@/features/audit-log/types'

export const auditLogColumns: ColumnDef<AuditLogEntry>[] = [
  {
    accessorKey: 'createdAt',
    header: 'Date',
    enableSorting: true,
    cell: ({ row }) => format(new Date(row.original.createdAt), 'MMM d, yyyy p'),
  },
  {
    accessorKey: 'actorEmail',
    header: 'Actor',
    enableSorting: false,
    cell: ({ row }) => row.original.actorEmail ?? <span className="text-muted-foreground">—</span>,
  },
  {
    accessorKey: 'action',
    header: 'Action',
    enableSorting: false,
    cell: ({ row }) => <Badge variant="secondary">{row.original.action}</Badge>,
  },
  {
    id: 'target',
    header: 'Target',
    enableSorting: false,
    cell: ({ row }) =>
      row.original.targetTable ? (
        <span className="text-sm">
          {row.original.targetTable}
          {row.original.targetId && (
            <span className="text-muted-foreground"> · {row.original.targetId.slice(0, 8)}</span>
          )}
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
]
