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
import type { NotificationListItem } from '@/features/notifications/types'

export function buildNotificationColumns({
  onDelete,
}: {
  onDelete: (row: NotificationListItem) => void
}): ColumnDef<NotificationListItem>[] {
  return [
    {
      accessorKey: 'createdAt',
      header: 'Date',
      enableSorting: true,
      cell: ({ row }) => format(new Date(row.original.createdAt), 'MMM d, yyyy p'),
    },
    {
      accessorKey: 'userName',
      header: 'User',
      enableSorting: false,
    },
    {
      id: 'content',
      header: 'Notification',
      enableSorting: false,
      cell: ({ row }) => (
        <div className="max-w-xs">
          <p className="truncate text-sm font-medium">{row.original.title}</p>
          <p className="text-muted-foreground truncate text-xs">{row.original.message}</p>
        </div>
      ),
    },
    {
      accessorKey: 'type',
      header: 'Type',
      enableSorting: false,
      cell: ({ row }) => (
        <Badge variant="secondary" className="capitalize">
          {row.original.type.replace(/_/g, ' ')}
        </Badge>
      ),
    },
    {
      id: 'isRead',
      header: 'Read',
      enableSorting: false,
      cell: ({ row }) =>
        row.original.isRead ? (
          <Badge variant="secondary" className="bg-success/15 text-success">
            Read
          </Badge>
        ) : (
          <Badge variant="secondary" className="bg-blue-500/15 text-blue-600 dark:text-blue-400">
            Unread
          </Badge>
        ),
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
            <DropdownMenuItem variant="destructive" onClick={() => onDelete(row.original)}>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}
