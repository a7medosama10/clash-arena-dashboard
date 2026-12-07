import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Avatar, AvatarFallback, AvatarImage } from '@/core/ui/avatar'
import { Badge } from '@/core/ui/badge'
import { Skeleton } from '@/core/ui/skeleton'
import type { UserListItem } from '@/features/users/types'
import type { UserAuthStatus } from '@/features/users/api/adminUserActions'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function buildUserColumns(
  authStatus: Record<string, UserAuthStatus> | undefined,
): ColumnDef<UserListItem>[] {
  return [
    {
      accessorKey: 'name',
      header: 'User',
      enableSorting: true,
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarImage src={user.profileImage ?? undefined} alt="" />
              <AvatarFallback className="bg-primary/15 text-primary text-xs">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="text-muted-foreground truncate text-xs">{user.email}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'phoneNumber',
      header: 'Phone',
      enableSorting: false,
      cell: ({ row }) => row.original.phoneNumber ?? <span className="text-muted-foreground">—</span>,
    },
    {
      accessorKey: 'age',
      header: 'Age',
      enableSorting: false,
      cell: ({ row }) => row.original.age ?? <span className="text-muted-foreground">—</span>,
    },
    {
      id: 'groups',
      header: 'Groups',
      enableSorting: false,
      cell: ({ row }) => row.original.groupCount,
    },
    {
      id: 'record',
      header: 'W / L',
      enableSorting: false,
      cell: ({ row }) => (
        <span className="tabular-nums">
          {row.original.wins} / {row.original.losses}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      enableSorting: false,
      cell: ({ row }) => {
        const status = authStatus?.[row.original.id]
        if (!status) return <Skeleton className="h-5 w-14" />
        return status.banned ? (
          <Badge variant="destructive">Banned</Badge>
        ) : (
          <Badge variant="secondary" className="bg-success/15 text-success">
            Active
          </Badge>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Joined',
      enableSorting: true,
      cell: ({ row }) => format(new Date(row.original.createdAt), 'MMM d, yyyy'),
    },
  ]
}
