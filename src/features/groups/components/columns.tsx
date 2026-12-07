import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Avatar, AvatarFallback, AvatarImage } from '@/core/ui/avatar'
import { Badge } from '@/core/ui/badge'
import type { GroupListItem } from '@/features/groups/types'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export const groupColumns: ColumnDef<GroupListItem>[] = [
  {
    accessorKey: 'name',
    header: 'Group',
    enableSorting: true,
    cell: ({ row }) => {
      const group = row.original
      return (
        <div className="flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarImage src={group.avatarUrl ?? undefined} alt="" />
            <AvatarFallback className="bg-primary/15 text-primary text-xs">
              {initials(group.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{group.name}</p>
            <p className="text-muted-foreground truncate text-xs">{group.inviteCode ?? '—'}</p>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: 'ownerName',
    header: 'Owner',
    enableSorting: false,
    cell: ({ row }) => row.original.ownerName ?? <span className="text-muted-foreground">—</span>,
  },
  {
    id: 'members',
    header: 'Members',
    enableSorting: false,
    cell: ({ row }) => `${row.original.memberCount} / ${row.original.maxMembers}`,
  },
  {
    id: 'matches',
    header: 'Matches',
    enableSorting: false,
    cell: ({ row }) => row.original.matchCount,
  },
  {
    id: 'visibility',
    header: 'Visibility',
    enableSorting: false,
    cell: ({ row }) => (
      <Badge variant="secondary">{row.original.isPublic ? 'Public' : 'Private'}</Badge>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    enableSorting: false,
    cell: ({ row }) =>
      row.original.archivedAt ? (
        <Badge variant="secondary" className="bg-muted text-muted-foreground">
          Archived
        </Badge>
      ) : (
        <Badge variant="secondary" className="bg-success/15 text-success">
          Active
        </Badge>
      ),
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    enableSorting: true,
    cell: ({ row }) => format(new Date(row.original.createdAt), 'MMM d, yyyy'),
  },
]
