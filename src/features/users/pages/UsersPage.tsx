import { useMemo, useState } from 'react'
import { usePreferencesStore } from '@/core/store/preferencesStore'
import { useNavigate } from 'react-router-dom'
import { Download, Search } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { DataTable } from '@/core/ui/DataTable'
import { Input } from '@/core/ui/input'
import { Button } from '@/core/ui/button'
import { useDebouncedValue } from '@/core/lib/useDebouncedValue'
import { downloadCsv } from '@/core/lib/csv'
import { ROUTES } from '@/core/config/routes'
import { useUsersPage } from '@/features/users/hooks/useUsersPage'
import { useUsersAuthStatus } from '@/features/users/hooks/useUsersAuthStatus'
import { buildUserColumns } from '@/features/users/components/columns'

export function UsersPage() {
  const pageSize = usePreferencesStore((s) => s.defaultPageSize)
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])

  const debouncedSearch = useDebouncedValue(search, 300)

  const sortBy = (sorting[0]?.id === 'name' ? 'name' : 'created_at') as 'name' | 'created_at'
  const sortDir = sorting[0]?.desc === false ? 'asc' : 'desc'

  const { data, isLoading, isFetching } = useUsersPage({
    page: pageIndex,
    pageSize,
    search: debouncedSearch,
    sortBy,
    sortDir,
  })

  const userIds = useMemo(() => data?.rows.map((u) => u.id) ?? [], [data])
  const { data: authStatus } = useUsersAuthStatus(userIds)

  const columns = useMemo(() => buildUserColumns(authStatus), [authStatus])

  const pageCount = data ? Math.max(1, Math.ceil(data.totalCount / pageSize)) : 1

  function handleExport() {
    if (!data) return
    downloadCsv(
      'users.csv',
      data.rows.map((u) => ({
        ...u,
        status: authStatus?.[u.id]?.banned ? 'banned' : 'active',
      })),
      [
        { key: 'id', header: 'ID' },
        { key: 'name', header: 'Name' },
        { key: 'email', header: 'Email' },
        { key: 'phoneNumber', header: 'Phone' },
        { key: 'age', header: 'Age' },
        { key: 'groupCount', header: 'Groups' },
        { key: 'wins', header: 'Wins' },
        { key: 'losses', header: 'Losses' },
        { key: 'status', header: 'Status' },
        { key: 'createdAt', header: 'Joined' },
      ],
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Users"
        description="Search, filter, and manage user accounts."
        action={
          <Button variant="outline" onClick={handleExport} disabled={!data?.rows.length}>
            <Download />
            Export CSV
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={data?.rows ?? []}
        isLoading={isLoading || isFetching}
        sorting={sorting}
        onSortingChange={setSorting}
        onRowClick={(user) => navigate(ROUTES.userDetail(user.id))}
        emptyTitle="No users found"
        emptyDescription="Try a different search term."
        toolbar={
          <div className="relative w-full max-w-sm">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              placeholder="Search by name or email…"
              className="pl-8"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPageIndex(0)
              }}
            />
          </div>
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
