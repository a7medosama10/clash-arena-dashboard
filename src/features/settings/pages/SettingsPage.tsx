import { useState } from 'react'
import { format } from 'date-fns'
import { Trash2, UserPlus } from 'lucide-react'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/core/ui/card'
import { Button } from '@/core/ui/button'
import { Skeleton } from '@/core/ui/skeleton'
import { EmptyState } from '@/core/ui/EmptyState'
import { ConfirmDialog } from '@/core/ui/ConfirmDialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select'
import { Label } from '@/core/ui/label'
import { useAuth } from '@/core/auth/AuthContext'
import { usePreferencesStore } from '@/core/store/preferencesStore'
import type { DateRange } from '@/core/lib/dateRange'
import { useAdminUsers, useRemoveAdmin } from '@/features/settings/hooks/useAdminUsers'
import { AddAdminDialog } from '@/features/settings/components/AddAdminDialog'
import type { AdminUserItem } from '@/features/settings/types'

export function SettingsPage() {
  const { session } = useAuth()
  const { data: admins, isLoading } = useAdminUsers()
  const removeAdmin = useRemoveAdmin()

  const [addOpen, setAddOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<AdminUserItem | null>(null)

  const defaultPageSize = usePreferencesStore((s) => s.defaultPageSize)
  const setDefaultPageSize = usePreferencesStore((s) => s.setDefaultPageSize)
  const defaultDateRange = usePreferencesStore((s) => s.defaultDateRange)
  const setDefaultDateRange = usePreferencesStore((s) => s.setDefaultDateRange)

  return (
    <PageContainer>
      <PageHeader title="Settings" description="Manage the admin allow-list and dashboard preferences." />

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Admin allow-list</CardTitle>
            <CardDescription>Accounts with dashboard access.</CardDescription>
          </div>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <UserPlus />
            Add admin
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {isLoading ? (
            <>
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </>
          ) : !admins?.length ? (
            <EmptyState title="No admins found" />
          ) : (
            admins.map((admin) => (
              <div
                key={admin.userId}
                className="flex items-center justify-between rounded-md px-2 py-2 text-sm"
              >
                <div>
                  <p className="font-medium">{admin.name}</p>
                  <p className="text-muted-foreground text-xs">{admin.email}</p>
                  {admin.note && <p className="text-muted-foreground text-xs italic">{admin.note}</p>}
                </div>
                <div className="flex items-center gap-3">
                  {admin.createdAt && (
                    <span className="text-muted-foreground text-xs">
                      Since {format(new Date(admin.createdAt), 'MMM d, yyyy')}
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={admin.userId === session?.user.id}
                    onClick={() => setRemoveTarget(admin)}
                    aria-label={`Remove ${admin.name}`}
                  >
                    <Trash2 className="text-destructive size-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dashboard preferences</CardTitle>
          <CardDescription>Applied on this device only.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Default page size</Label>
            <Select
              value={String(defaultPageSize)}
              onValueChange={(v) => setDefaultPageSize(Number(v))}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 20, 50, 100].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size} rows
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Default chart date range</Label>
            <Select value={defaultDateRange} onValueChange={(v) => setDefaultDateRange(v as DateRange)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 days</SelectItem>
                <SelectItem value="30d">30 days</SelectItem>
                <SelectItem value="90d">90 days</SelectItem>
                <SelectItem value="all">All time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <AddAdminDialog open={addOpen} onOpenChange={setAddOpen} />

      <ConfirmDialog
        open={removeTarget !== null}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove this admin?"
        description={removeTarget ? `${removeTarget.name} will lose access to the dashboard.` : undefined}
        confirmLabel="Remove"
        variant="destructive"
        isLoading={removeAdmin.isPending}
        onConfirm={async () => {
          if (!removeTarget) return
          await removeAdmin.mutateAsync(removeTarget.userId)
          setRemoveTarget(null)
        }}
      />
    </PageContainer>
  )
}
