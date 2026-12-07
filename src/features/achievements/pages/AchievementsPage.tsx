import { useState } from 'react'
import { format } from 'date-fns'
import { Award, Pencil, Plus, Trash2, Trophy } from 'lucide-react'
import { PageContainer } from '@/app/layout/PageContainer'
import { PageHeader } from '@/core/ui/PageHeader'
import { Card, CardContent } from '@/core/ui/card'
import { Button } from '@/core/ui/button'
import { Skeleton } from '@/core/ui/skeleton'
import { EmptyState } from '@/core/ui/EmptyState'
import { ConfirmDialog } from '@/core/ui/ConfirmDialog'
import {
  useAchievementAwards,
  useAchievementCatalog,
  useRevokeAchievement,
} from '@/features/achievements/hooks/useAchievements'
import { EditAchievementDialog } from '@/features/achievements/components/EditAchievementDialog'
import { GrantAchievementDialog } from '@/features/achievements/components/GrantAchievementDialog'
import type { AchievementAward, AchievementCatalogItem } from '@/features/achievements/types'

export function AchievementsPage() {
  const { data: catalog, isLoading: catalogLoading } = useAchievementCatalog()
  const { data: awards, isLoading: awardsLoading } = useAchievementAwards()
  const revokeAchievement = useRevokeAchievement()

  const [editTarget, setEditTarget] = useState<AchievementCatalogItem | null>(null)
  const [grantOpen, setGrantOpen] = useState(false)
  const [revokeTarget, setRevokeTarget] = useState<AchievementAward | null>(null)

  return (
    <PageContainer>
      <PageHeader
        title="Achievements"
        description="Manage the achievement catalog and grants."
        action={
          <Button onClick={() => setGrantOpen(true)}>
            <Plus />
            Grant achievement
          </Button>
        }
      />

      <div>
        <h2 className="mb-3 text-sm font-medium">Catalog</h2>
        {catalogLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : !catalog?.length ? (
          <EmptyState icon={Award} title="No achievements defined" />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.map((achievement) => (
              <Card key={achievement.id}>
                <CardContent className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{achievement.title}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs">{achievement.description}</p>
                    <p className="text-muted-foreground mt-1 font-mono text-[10px]">{achievement.key}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setEditTarget(achievement)}
                    aria-label={`Edit ${achievement.title}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-medium">Recent grants</h2>
        {awardsLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : !awards?.length ? (
          <EmptyState icon={Trophy} title="No achievements granted yet" />
        ) : (
          <div className="flex flex-col gap-2">
            {awards.map((award) => (
              <Card key={award.id}>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">
                      {award.userName} <span className="text-muted-foreground">earned</span>{' '}
                      {award.achievementTitle}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {award.groupName ?? 'No group'} · {format(new Date(award.awardedAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setRevokeTarget(award)}
                    aria-label="Revoke"
                  >
                    <Trash2 className="text-destructive size-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <EditAchievementDialog
        achievement={editTarget}
        open={editTarget !== null}
        onOpenChange={(open) => !open && setEditTarget(null)}
      />

      <GrantAchievementDialog open={grantOpen} onOpenChange={setGrantOpen} />

      <ConfirmDialog
        open={revokeTarget !== null}
        onOpenChange={(open) => !open && setRevokeTarget(null)}
        title="Revoke this achievement?"
        description={
          revokeTarget ? `Remove "${revokeTarget.achievementTitle}" from ${revokeTarget.userName}.` : undefined
        }
        confirmLabel="Revoke"
        variant="destructive"
        isLoading={revokeAchievement.isPending}
        onConfirm={async () => {
          if (!revokeTarget) return
          await revokeAchievement.mutateAsync(revokeTarget.id)
          setRevokeTarget(null)
        }}
      />
    </PageContainer>
  )
}
