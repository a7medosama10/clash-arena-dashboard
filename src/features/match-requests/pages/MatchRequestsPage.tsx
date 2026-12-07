import { useState } from 'react'
import { usePreferencesStore } from '@/core/store/preferencesStore'
import { useNavigate } from 'react-router-dom'
import type { SortingState } from '@tanstack/react-table'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { DataTable } from '@/core/ui/DataTable'
import { ConfirmDialog } from '@/core/ui/ConfirmDialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select'
import { ROUTES } from '@/core/config/routes'
import { useMatchRequestsPage } from '@/features/match-requests/hooks/useMatchRequestsPage'
import {
  useDeleteMatchRequest,
  useForceExpireRequest,
} from '@/features/match-requests/hooks/useMatchRequestActions'
import { buildMatchRequestColumns } from '@/features/match-requests/components/columns'
import { StuckRequestsWidget } from '@/features/match-requests/components/StuckRequestsWidget'
import type { MatchRequestListItem, MatchRequestsPageParams } from '@/features/match-requests/types'

export function MatchRequestsPage() {
  const pageSize = usePreferencesStore((s) => s.defaultPageSize)
  const navigate = useNavigate()
  const [pageIndex, setPageIndex] = useState(0)
  const [status, setStatus] = useState<MatchRequestsPageParams['status']>('all')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])
  const [deleteTarget, setDeleteTarget] = useState<MatchRequestListItem | null>(null)

  const sortDir = sorting[0]?.desc === false ? 'asc' : 'desc'

  const { data, isLoading, isFetching } = useMatchRequestsPage({
    page: pageIndex,
    pageSize,
    status,
    sortDir,
  })

  const forceExpire = useForceExpireRequest()
  const deleteRequest = useDeleteMatchRequest()

  const columns = buildMatchRequestColumns({
    onForceExpire: (row) => forceExpire.mutate(row.id),
    onDelete: (row) => setDeleteTarget(row),
  })

  const pageCount = data ? Math.max(1, Math.ceil(data.totalCount / pageSize)) : 1

  return (
    <PageContainer>
      <PageHeader
        title="Match Requests"
        description="Monitor pending, accepted, and expired match requests."
      />

      <StuckRequestsWidget />

      <DataTable
        columns={columns}
        data={data?.rows ?? []}
        isLoading={isLoading || isFetching}
        sorting={sorting}
        onSortingChange={setSorting}
        onRowClick={(row) => navigate(ROUTES.matchRequestDetail(row.id))}
        emptyTitle="No match requests found"
        emptyDescription="Try a different filter."
        toolbar={
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v as MatchRequestsPageParams['status'])
              setPageIndex(0)
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        }
        pagination={{
          pageIndex,
          pageSize,
          pageCount,
          onPageChange: setPageIndex,
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this match request?"
        description="This permanently removes the request record. This cannot be undone."
        confirmLabel="Delete request"
        variant="destructive"
        isLoading={deleteRequest.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          await deleteRequest.mutateAsync(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />
    </PageContainer>
  )
}
