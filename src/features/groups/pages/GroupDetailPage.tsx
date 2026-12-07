import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import {
  Archive,
  ArrowLeft,
  Crown,
  Pencil,
  RefreshCw,
  Shield,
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select'
import { ROUTES } from '@/core/config/routes'
import { useGroupDetail } from '@/features/groups/hooks/useGroupDetail'
import { useSetGroupArchived } from '@/features/groups/hooks/useSetGroupArchived'
import { useDeleteGroup } from '@/features/groups/hooks/useDeleteGroup'
import {
  useChangeMemberRole,
  useReassignOwner,
  useRegenerateInviteCode,
  useRemoveGroupMember,
} from '@/features/groups/hooks/useGroupMemberActions'
import { EditGroupDialog } from '@/features/groups/components/EditGroupDialog'

const MEMBER_ROLES = ['owner', 'admin', 'member']

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function GroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: group, isLoading } = useGroupDetail(id)
  const setArchived = useSetGroupArchived()
  const deleteGroup = useDeleteGroup()
  const removeMember = useRemoveGroupMember()
  const changeMemberRole = useChangeMemberRole()
  const reassignOwner = useReassignOwner()
  const regenerateInviteCode = useRegenerateInviteCode()

  const [editOpen, setEditOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [removeMemberTarget, setRemoveMemberTarget] = useState<{ userId: string; name: string } | null>(
    null,
  )
  const [reassignTarget, setReassignTarget] = useState<{ userId: string; name: string } | null>(null)

  if (isLoading || !group) {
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

  const isArchived = Boolean(group.archivedAt)

  return (
    <PageContainer>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate(ROUTES.groups)}>
            <ArrowLeft className="size-4" />
          </Button>
          <Avatar className="size-14">
            <AvatarImage src={group.avatarUrl ?? undefined} alt="" />
            <AvatarFallback className="bg-primary/15 text-primary text-lg">
              {initials(group.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">{group.name}</h1>
              <Badge variant="secondary">{group.isPublic ? 'Public' : 'Private'}</Badge>
              {isArchived && (
                <Badge variant="secondary" className="bg-muted text-muted-foreground">
                  Archived
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground text-sm">
              Owner {group.ownerName ?? 'Unknown'} · Invite code{' '}
              <span className="font-mono">{group.inviteCode ?? '—'}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => regenerateInviteCode.mutate(group.id)}
            disabled={regenerateInviteCode.isPending}
          >
            <RefreshCw className={regenerateInviteCode.isPending ? 'animate-spin' : ''} />
            New invite code
          </Button>
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil />
            Edit
          </Button>
          <Button
            variant="outline"
            onClick={() => setArchived.mutate({ id: group.id, archived: !isArchived })}
          >
            <Archive />
            {isArchived ? 'Unarchive' : 'Archive'}
          </Button>
          <Button variant="destructive" onClick={() => setDeleteConfirmOpen(true)}>
            <Trash2 />
            Delete
          </Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Members" value={group.memberCount} icon={UsersIcon} />
        <StatCard label="Max members" value={group.maxMembers} icon={Shield} />
        <StatCard label="Matches" value={group.matchCount} icon={Swords} />
        <StatCard label="Seasons" value={group.seasons.length} icon={Trophy} />
      </div>

      {group.description && (
        <Card className="mt-6">
          <CardContent>
            <p className="text-sm">{group.description}</p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="members" className="mt-6">
        <TabsList>
          <TabsTrigger value="members">Members ({group.members.length})</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard preview</TabsTrigger>
          <TabsTrigger value="matches">Matches ({group.matches.length})</TabsTrigger>
          <TabsTrigger value="seasons">Seasons ({group.seasons.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="flex flex-col gap-2">
          {group.members.length === 0 ? (
            <EmptyState icon={UsersIcon} title="No members yet" />
          ) : (
            group.members.map((member) => (
              <Card key={member.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {member.role === 'owner' && <Crown className="text-warning size-4" />}
                    <div>
                      <p className="text-sm font-medium">{member.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {member.email} · joined {format(new Date(member.joinedAt), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={member.role}
                      onValueChange={(role) =>
                        changeMemberRole.mutate({ groupId: group.id, userId: member.userId, role })
                      }
                    >
                      <SelectTrigger className="w-28" size="sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MEMBER_ROLES.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {member.role !== 'owner' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setReassignTarget({ userId: member.userId, name: member.name })}
                      >
                        Make owner
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRemoveMemberTarget({ userId: member.userId, name: member.name })}
                    >
                      Remove
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="leaderboard" className="flex flex-col gap-2">
          {group.leaderboard.length === 0 ? (
            <EmptyState icon={Trophy} title="No match data yet" />
          ) : (
            group.leaderboard.map((entry, index) => (
              <Card key={entry.userId}>
                <CardContent className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground w-5 text-sm tabular-nums">{index + 1}</span>
                    <p className="text-sm font-medium">{entry.name}</p>
                  </div>
                  <p className="text-sm tabular-nums">
                    {entry.wins}W – {entry.losses}L
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="matches" className="flex flex-col gap-2">
          {group.matches.length === 0 ? (
            <EmptyState icon={Swords} title="No matches yet" />
          ) : (
            group.matches.map((match) => (
              <Card key={match.id}>
                <CardContent className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {match.winnerName} <span className="text-muted-foreground">vs</span> {match.loserName}
                  </p>
                  <div className="flex items-center gap-3">
                    <p className="text-sm tabular-nums">
                      {match.winnerScore} – {match.loserScore}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {format(new Date(match.createdAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="seasons" className="flex flex-col gap-2">
          {group.seasons.length === 0 ? (
            <EmptyState icon={Trophy} title="No seasons yet" />
          ) : (
            group.seasons.map((season) => (
              <Card key={season.id}>
                <CardContent className="flex items-center justify-between">
                  <p className="text-sm font-medium">{season.name}</p>
                  <Badge variant="secondary" className="capitalize">
                    {season.status}
                  </Badge>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      <EditGroupDialog group={group} open={editOpen} onOpenChange={setEditOpen} />

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete this group?"
        description="Members, match requests, seasons, and achievement awards for this group are permanently removed. Matches stay, but are detached from the group. This cannot be undone."
        confirmLabel="Delete group"
        variant="destructive"
        requireTypedConfirmation={group.name}
        isLoading={deleteGroup.isPending}
        onConfirm={async () => {
          await deleteGroup.mutateAsync(group.id)
          navigate(ROUTES.groups)
        }}
      />

      <ConfirmDialog
        open={removeMemberTarget !== null}
        onOpenChange={(open) => !open && setRemoveMemberTarget(null)}
        title="Remove this member?"
        description={removeMemberTarget ? `Remove ${removeMemberTarget.name} from "${group.name}".` : undefined}
        confirmLabel="Remove"
        variant="destructive"
        isLoading={removeMember.isPending}
        onConfirm={async () => {
          if (!removeMemberTarget) return
          await removeMember.mutateAsync({
            groupId: group.id,
            userId: removeMemberTarget.userId,
            userName: removeMemberTarget.name,
          })
          setRemoveMemberTarget(null)
        }}
      />

      <ConfirmDialog
        open={reassignTarget !== null}
        onOpenChange={(open) => !open && setReassignTarget(null)}
        title="Reassign ownership?"
        description={
          reassignTarget ? `Make ${reassignTarget.name} the owner of "${group.name}".` : undefined
        }
        confirmLabel="Make owner"
        isLoading={reassignOwner.isPending}
        onConfirm={async () => {
          if (!reassignTarget) return
          await reassignOwner.mutateAsync({ groupId: group.id, newOwnerUserId: reassignTarget.userId })
          setReassignTarget(null)
        }}
      />
    </PageContainer>
  )
}
