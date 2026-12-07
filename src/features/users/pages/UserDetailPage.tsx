import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import {
  ArrowLeft,
  Ban,
  Pencil,
  ShieldCheck,
  Smartphone,
  Swords,
  Trash2,
  Trophy,
  Users as UsersIcon,
} from 'lucide-react'
import { PageContainer } from '@/app/layout/PageContainer'
import { Button } from '@/core/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/core/ui/avatar'
import { Badge } from '@/core/ui/badge'
import { Card, CardContent } from '@/core/ui/card'
import { Skeleton } from '@/core/ui/skeleton'
import { StatCard } from '@/core/ui/StatCard'
import { EmptyState } from '@/core/ui/EmptyState'
import { ConfirmDialog } from '@/core/ui/ConfirmDialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs'
import { ROUTES } from '@/core/config/routes'
import { useUserDetail } from '@/features/users/hooks/useUserDetail'
import { useUsersAuthStatus } from '@/features/users/hooks/useUsersAuthStatus'
import { useBanUser, useUnbanUser } from '@/features/users/hooks/useBanUser'
import { useDeleteUser } from '@/features/users/hooks/useDeleteUser'
import { useRemoveUserFromGroup } from '@/features/users/hooks/useRemoveUserFromGroup'
import { EditUserProfileDialog } from '@/features/users/components/EditUserProfileDialog'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: user, isLoading } = useUserDetail(id)
  const { data: authStatus } = useUsersAuthStatus(id ? [id] : [])
  const banUser = useBanUser()
  const unbanUser = useUnbanUser()
  const deleteUser = useDeleteUser()
  const removeFromGroup = useRemoveUserFromGroup()

  const [editOpen, setEditOpen] = useState(false)
  const [banConfirmOpen, setBanConfirmOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [removeGroupTarget, setRemoveGroupTarget] = useState<{ id: string; name: string } | null>(
    null,
  )

  if (isLoading || !user) {
    return (
      <PageContainer>
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
      </PageContainer>
    )
  }

  const isBanned = authStatus?.[user.id]?.banned ?? false
  const winRate = user.matchCount > 0 ? Math.round((user.wins / user.matchCount) * 100) : 0

  return (
    <PageContainer>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate(ROUTES.users)}>
            <ArrowLeft className="size-4" />
          </Button>
          <Avatar className="size-14">
            <AvatarImage src={user.profileImage ?? undefined} alt="" />
            <AvatarFallback className="bg-primary/15 text-primary text-lg">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">{user.name}</h1>
              {isBanned ? (
                <Badge variant="destructive">Banned</Badge>
              ) : (
                <Badge variant="secondary" className="bg-success/15 text-success">
                  Active
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground text-sm">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil />
            Edit profile
          </Button>
          {isBanned ? (
            <Button variant="outline" onClick={() => unbanUser.mutate(user.id)}>
              <ShieldCheck />
              Unban
            </Button>
          ) : (
            <Button variant="outline" onClick={() => setBanConfirmOpen(true)}>
              <Ban />
              Ban
            </Button>
          )}
          <Button variant="destructive" onClick={() => setDeleteConfirmOpen(true)}>
            <Trash2 />
            Delete
          </Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Groups" value={user.groupCount} icon={UsersIcon} />
        <StatCard label="Matches" value={user.matchCount} icon={Swords} />
        <StatCard label="Wins" value={user.wins} icon={Trophy} />
        <StatCard label="Win rate" value={winRate} icon={Trophy} />
      </div>

      <Card className="mt-6">
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-muted-foreground text-xs">Phone</p>
            <p className="text-sm">{user.phoneNumber ?? '—'}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Age</p>
            <p className="text-sm">{user.age ?? '—'}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Joined</p>
            <p className="text-sm">{format(new Date(user.createdAt), 'MMM d, yyyy')}</p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="groups" className="mt-6">
        <TabsList>
          <TabsTrigger value="groups">Groups ({user.groups.length})</TabsTrigger>
          <TabsTrigger value="matches">Matches ({user.matches.length})</TabsTrigger>
          <TabsTrigger value="devices">Devices ({user.tokens.length})</TabsTrigger>
          <TabsTrigger value="achievements">Achievements ({user.achievements.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="groups" className="flex flex-col gap-2">
          {user.groups.length === 0 ? (
            <EmptyState icon={UsersIcon} title="Not in any groups" />
          ) : (
            user.groups.map((membership) => (
              <Card key={membership.groupId}>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{membership.groupName}</p>
                    <p className="text-muted-foreground text-xs">
                      {membership.role} · joined {format(new Date(membership.joinedAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setRemoveGroupTarget({ id: membership.groupId, name: membership.groupName })
                    }
                  >
                    Remove
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="matches" className="flex flex-col gap-2">
          {user.matches.length === 0 ? (
            <EmptyState icon={Swords} title="No matches yet" />
          ) : (
            user.matches.map((match) => (
              <Card key={match.id}>
                <CardContent className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge
                      variant="secondary"
                      className={match.isWin ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive'}
                    >
                      {match.isWin ? 'Win' : 'Loss'}
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">vs {match.opponentName}</p>
                      <p className="text-muted-foreground text-xs">
                        {format(new Date(match.createdAt), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm tabular-nums">
                    {match.myScore} – {match.opponentScore}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="devices" className="flex flex-col gap-2">
          {user.tokens.length === 0 ? (
            <EmptyState icon={Smartphone} title="No registered devices" />
          ) : (
            user.tokens.map((token) => (
              <Card key={token.id}>
                <CardContent className="flex items-center justify-between">
                  <p className="text-sm font-medium capitalize">{token.deviceType ?? 'Unknown device'}</p>
                  <p className="text-muted-foreground text-xs">
                    {token.lastActive
                      ? `Last active ${format(new Date(token.lastActive), 'MMM d, yyyy')}`
                      : 'Never active'}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="achievements" className="flex flex-col gap-2">
          {user.achievements.length === 0 ? (
            <EmptyState icon={Trophy} title="No achievements yet" />
          ) : (
            user.achievements.map((achievement) => (
              <Card key={achievement.id}>
                <CardContent className="flex items-center justify-between">
                  <p className="text-sm font-medium">{achievement.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {format(new Date(achievement.awardedAt), 'MMM d, yyyy')}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      <EditUserProfileDialog user={user} open={editOpen} onOpenChange={setEditOpen} />

      <ConfirmDialog
        open={banConfirmOpen}
        onOpenChange={setBanConfirmOpen}
        title="Ban this user?"
        description="They won't be able to sign in until unbanned."
        confirmLabel="Ban user"
        variant="destructive"
        isLoading={banUser.isPending}
        onConfirm={async () => {
          await banUser.mutateAsync(user.id)
          setBanConfirmOpen(false)
        }}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete this user?"
        description="This permanently deletes their profile and auth account. This cannot be undone."
        confirmLabel="Delete user"
        variant="destructive"
        requireTypedConfirmation={user.email}
        isLoading={deleteUser.isPending}
        onConfirm={async () => {
          await deleteUser.mutateAsync(user.id)
          navigate(ROUTES.users)
        }}
      />

      <ConfirmDialog
        open={removeGroupTarget !== null}
        onOpenChange={(open) => !open && setRemoveGroupTarget(null)}
        title="Remove from group?"
        description={removeGroupTarget ? `Remove ${user.name} from "${removeGroupTarget.name}".` : undefined}
        confirmLabel="Remove"
        variant="destructive"
        isLoading={removeFromGroup.isPending}
        onConfirm={async () => {
          if (!removeGroupTarget) return
          await removeFromGroup.mutateAsync({
            userId: user.id,
            groupId: removeGroupTarget.id,
            groupName: removeGroupTarget.name,
          })
          setRemoveGroupTarget(null)
        }}
      />
    </PageContainer>
  )
}
