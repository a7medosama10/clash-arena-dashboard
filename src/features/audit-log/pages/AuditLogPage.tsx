import { useState } from 'react'
import { usePreferencesStore } from '@/core/store/preferencesStore'
import { Download, Search } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { DataTable } from '@/core/ui/DataTable'
import { Input } from '@/core/ui/input'
import { Button } from '@/core/ui/button'
import { Label } from '@/core/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select'
import { useDebouncedValue } from '@/core/lib/useDebouncedValue'
import { downloadCsv } from '@/core/lib/csv'
import { useAuditLogPage } from '@/features/audit-log/hooks/useAuditLogPage'
import { auditLogColumns } from '@/features/audit-log/components/columns'
import { MetadataDialog } from '@/features/audit-log/components/MetadataDialog'
import type { AuditLogEntry } from '@/features/audit-log/types'

const TARGET_TABLES = [
  'users',
  'groups',
  'group_members',
  'matches',
  'match_requests',
  'user_notifications',
]

export function AuditLogPage() {
  const pageSize = usePreferencesStore((s) => s.defaultPageSize)
  const [search, setSearch] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const [targetTable, setTargetTable] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null)

  const debouncedSearch = useDebouncedValue(search, 300)

  const { data, isLoading, isFetching } = useAuditLogPage({
    page: pageIndex,
    pageSize,
    search: debouncedSearch,
    targetTable,
    dateFrom: dateFrom ? new Date(dateFrom).toISOString() : undefined,
    dateTo: dateTo ? new Date(dateTo).toISOString() : undefined,
  })

  const pageCount = data ? Math.max(1, Math.ceil(data.totalCount / pageSize)) : 1

  function resetToFirstPage<T>(setter: (v: T) => void, value: T) {
    setter(value)
    setPageIndex(0)
  }

  function handleExport() {
    if (!data) return
    downloadCsv(
      'audit-log.csv',
      data.rows.map((r) => ({ ...r, metadata: JSON.stringify(r.metadata) })),
      [
        { key: 'createdAt', header: 'Date' },
        { key: 'actorEmail', header: 'Actor' },
        { key: 'action', header: 'Action' },
        { key: 'targetTable', header: 'Target table' },
        { key: 'targetId', header: 'Target ID' },
        { key: 'metadata', header: 'Metadata' },
      ],
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Audit Log"
        description="Read-only history of every admin action."
        action={
          <Button variant="outline" onClick={handleExport} disabled={!data?.rows.length}>
            <Download />
            Export CSV
          </Button>
        }
      />

      <DataTable
        columns={auditLogColumns}
        data={data?.rows ?? []}
        isLoading={isLoading || isFetching}
        sorting={sorting}
        onSortingChange={setSorting}
        onRowClick={(row) => setSelectedEntry(row)}
        emptyTitle="No audit log entries found"
        emptyDescription="Try a different search term or filter."
        toolbar={
          <>
            <div className="relative w-full max-w-sm">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                placeholder="Search by actor or action…"
                className="pl-8"
                value={search}
                onChange={(e) => resetToFirstPage(setSearch, e.target.value)}
              />
            </div>
            <Select value={targetTable} onValueChange={(v) => resetToFirstPage(setTargetTable, v)}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All tables</SelectItem>
                {TARGET_TABLES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-1.5">
              <Label htmlFor="date-from" className="text-muted-foreground text-xs">
                From
              </Label>
              <Input
                id="date-from"
                type="date"
                className="w-36"
                value={dateFrom}
                onChange={(e) => resetToFirstPage(setDateFrom, e.target.value)}
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Label htmlFor="date-to" className="text-muted-foreground text-xs">
                To
              </Label>
              <Input
                id="date-to"
                type="date"
                className="w-36"
                value={dateTo}
                onChange={(e) => resetToFirstPage(setDateTo, e.target.value)}
              />
            </div>
          </>
        }
        pagination={{
          pageIndex,
          pageSize,
          pageCount,
          onPageChange: setPageIndex,
        }}
      />

      <MetadataDialog
        entry={selectedEntry}
        open={selectedEntry !== null}
        onOpenChange={(open) => !open && setSelectedEntry(null)}
      />
    </PageContainer>
  )
}
