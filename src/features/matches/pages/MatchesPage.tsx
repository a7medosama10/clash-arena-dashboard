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
import { useMatchesPage } from '@/features/matches/hooks/useMatchesPage'
import { matchColumns } from '@/features/matches/components/columns'
import type { MatchesPageParams } from '@/features/matches/types'

export function MatchesPage() {
  const pageSize = usePreferencesStore((s) => s.defaultPageSize)
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const [status, setStatus] = useState<MatchesPageParams['status']>('all')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])

  const debouncedSearch = useDebouncedValue(search, 300)
  const sortDir = sorting[0]?.desc === false ? 'asc' : 'desc'

  const { data, isLoading, isFetching } = useMatchesPage({
    page: pageIndex,
    pageSize,
    search: debouncedSearch,
    status,
    sortDir,
  })

  const pageCount = data ? Math.max(1, Math.ceil(data.totalCount / pageSize)) : 1

  function resetToFirstPage<T>(setter: (v: T) => void, value: T) {
    setter(value)
    setPageIndex(0)
  }

  function handleExport() {
    if (!data) return
    downloadCsv(
      'matches.csv',
      data.rows.map((m) => ({ ...m })),
      [
        { key: 'id', header: 'ID' },
        { key: 'winnerName', header: 'Winner' },
        { key: 'winnerScore', header: 'Winner score' },
        { key: 'loserName', header: 'Loser' },
        { key: 'loserScore', header: 'Loser score' },
        { key: 'groupName', header: 'Group' },
        { key: 'status', header: 'Status' },
        { key: 'createdAt', header: 'Date' },
      ],
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Matches"
        description="Review, void, and resolve match disputes."
        action={
          <Button variant="outline" onClick={handleExport} disabled={!data?.rows.length}>
            <Download />
            Export CSV
          </Button>
        }
      />

      <DataTable
        columns={matchColumns}
        data={data?.rows ?? []}
        isLoading={isLoading || isFetching}
        sorting={sorting}
        onSortingChange={setSorting}
        onRowClick={(match) => navigate(ROUTES.matchDetail(match.id))}
        emptyTitle="No matches found"
        emptyDescription="Try a different search term or filter."
        toolbar={
          <>
            <div className="relative w-full max-w-sm">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                placeholder="Search by player name…"
                className="pl-8"
                value={search}
                onChange={(e) => resetToFirstPage(setSearch, e.target.value)}
              />
            </div>
            <Select
              value={status}
              onValueChange={(v) => resetToFirstPage(setStatus, v as MatchesPageParams['status'])}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="disputed">Disputed</SelectItem>
                <SelectItem value="void">Void</SelectItem>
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
