import { useState } from 'react'
import { usePreferencesStore } from '@/core/store/preferencesStore'
import { Megaphone, Search } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { DataTable } from '@/core/ui/DataTable'
import { Input } from '@/core/ui/input'
import { Button } from '@/core/ui/button'
import { ConfirmDialog } from '@/core/ui/ConfirmDialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select'
import { useDebouncedValue } from '@/core/lib/useDebouncedValue'
import { useNotificationsPage } from '@/features/notifications/hooks/useNotificationsPage'
import { useDeleteNotification } from '@/features/notifications/hooks/useDeleteNotification'
import { buildNotificationColumns } from '@/features/notifications/components/columns'
import { BroadcastComposerDialog } from '@/features/notifications/components/BroadcastComposerDialog'
import {
  NOTIFICATION_TYPES,
  type NotificationListItem,
  type NotificationsPageParams,
} from '@/features/notifications/types'

export function NotificationsPage() {
  const pageSize = usePreferencesStore((s) => s.defaultPageSize)
  const [search, setSearch] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const [type, setType] = useState<NotificationsPageParams['type']>('all')
  const [readState, setReadState] = useState<NotificationsPageParams['readState']>('all')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])
  const [deleteTarget, setDeleteTarget] = useState<NotificationListItem | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)

  const debouncedSearch = useDebouncedValue(search, 300)

  const { data, isLoading, isFetching } = useNotificationsPage({
    page: pageIndex,
    pageSize,
    type,
    readState,
    search: debouncedSearch,
  })

  const deleteNotification = useDeleteNotification()

  const columns = buildNotificationColumns({ onDelete: (row) => setDeleteTarget(row) })
  const pageCount = data ? Math.max(1, Math.ceil(data.totalCount / pageSize)) : 1

  function resetToFirstPage<T>(setter: (v: T) => void, value: T) {
    setter(value)
    setPageIndex(0)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Notifications"
        description="Browse notifications and broadcast new ones."
        action={
          <Button onClick={() => setComposerOpen(true)}>
            <Megaphone />
            New broadcast
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={data?.rows ?? []}
        isLoading={isLoading || isFetching}
        sorting={sorting}
        onSortingChange={setSorting}
        emptyTitle="No notifications found"
        emptyDescription="Try a different search term or filter."
        toolbar={
          <>
            <div className="relative w-full max-w-sm">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                placeholder="Search by user name…"
                className="pl-8"
                value={search}
                onChange={(e) => resetToFirstPage(setSearch, e.target.value)}
              />
            </div>
            <Select
              value={type}
              onValueChange={(v) => resetToFirstPage(setType, v as NotificationsPageParams['type'])}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {NOTIFICATION_TYPES.map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">
                    {t.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={readState}
              onValueChange={(v) =>
                resetToFirstPage(setReadState, v as NotificationsPageParams['readState'])
              }
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="read">Read</SelectItem>
                <SelectItem value="unread">Unread</SelectItem>
              </SelectContent>
            </Select>
          </>
        }
        pagination={{
          pageIndex,
          pageSize,
          pageCount,
          onPageChange: setPageIndex,
        }}
      />

      <BroadcastComposerDialog open={composerOpen} onOpenChange={setComposerOpen} />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this notification?"
        description="This permanently removes the notification for that user. This cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        isLoading={deleteNotification.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          await deleteNotification.mutateAsync(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />
    </PageContainer>
  )
}
