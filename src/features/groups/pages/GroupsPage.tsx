import { useState } from 'react'
import { usePreferencesStore } from '@/core/store/preferencesStore'
import { useNavigate } from 'react-router-dom'
import { Download, Search } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { DataTable } from '@/core/ui/DataTable'
import { Input } from '@/core/ui/input'
import { Button } from '@/core/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select'
import { useDebouncedValue } from '@/core/lib/useDebouncedValue'
import { downloadCsv } from '@/core/lib/csv'
import { ROUTES } from '@/core/config/routes'
import { useGroupsPage } from '@/features/groups/hooks/useGroupsPage'
import { groupColumns } from '@/features/groups/components/columns'
import type { GroupsPageParams } from '@/features/groups/types'

export function GroupsPage() {
  const pageSize = usePreferencesStore((s) => s.defaultPageSize)
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const [visibility, setVisibility] = useState<GroupsPageParams['visibility']>('all')
  const [status, setStatus] = useState<GroupsPageParams['status']>('all')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])

  const debouncedSearch = useDebouncedValue(search, 300)
  const sortBy = (sorting[0]?.id === 'name' ? 'name' : 'created_at') as 'name' | 'created_at'
  const sortDir = sorting[0]?.desc === false ? 'asc' : 'desc'

  const { data, isLoading, isFetching } = useGroupsPage({
    page: pageIndex,
    pageSize,
    search: debouncedSearch,
    visibility,
    status,
    sortBy,
    sortDir,
  })

  const pageCount = data ? Math.max(1, Math.ceil(data.totalCount / pageSize)) : 1

  function handleExport() {
    if (!data) return
    downloadCsv(
      'groups.csv',
      data.rows.map((g) => ({
        ...g,
        visibility: g.isPublic ? 'public' : 'private',
        status: g.archivedAt ? 'archived' : 'active',
      })),
      [
        { key: 'id', header: 'ID' },
        { key: 'name', header: 'Name' },
        { key: 'inviteCode', header: 'Invite code' },
        { key: 'ownerName', header: 'Owner' },
        { key: 'memberCount', header: 'Members' },
        { key: 'maxMembers', header: 'Max members' },
        { key: 'matchCount', header: 'Matches' },
        { key: 'visibility', header: 'Visibility' },
        { key: 'status', header: 'Status' },
        { key: 'createdAt', header: 'Created' },
      ],
    )
  }

  function resetToFirstPage<T>(setter: (v: T) => void, value: T) {
    setter(value)
    setPageIndex(0)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Groups"
        description="Manage arenas, membership, and ownership."
        action={
          <Button variant="outline" onClick={handleExport} disabled={!data?.rows.length}>
            <Download />
            Export CSV
          </Button>
        }
      />

      <DataTable
        columns={groupColumns}
        data={data?.rows ?? []}
        isLoading={isLoading || isFetching}
        sorting={sorting}
        onSortingChange={setSorting}
        onRowClick={(group) => navigate(ROUTES.groupDetail(group.id))}
        emptyTitle="No groups found"
        emptyDescription="Try a different search term or filter."
        toolbar={
          <>
            <div className="relative w-full max-w-sm">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                placeholder="Search by name or invite code…"
                className="pl-8"
                value={search}
                onChange={(e) => resetToFirstPage(setSearch, e.target.value)}
              />
            </div>
            <Select
              value={visibility}
              onValueChange={(v) =>
                resetToFirstPage(setVisibility, v as GroupsPageParams['visibility'])
              }
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All visibility</SelectItem>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="private">Private</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={status}
              onValueChange={(v) => resetToFirstPage(setStatus, v as GroupsPageParams['status'])}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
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
    </PageContainer>
  )
}
