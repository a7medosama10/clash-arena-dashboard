import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/core/ui/dialog'
import { Button } from '@/core/ui/button'
import { Input } from '@/core/ui/input'
import { Textarea } from '@/core/ui/textarea'
import { Label } from '@/core/ui/label'
import { Badge } from '@/core/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/core/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/core/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/core/ui/command'
import { cn } from '@/core/lib/cn'
import { useDebouncedValue } from '@/core/lib/useDebouncedValue'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { usersRepository } from '@/features/users/api/usersRepository'
import { useBroadcastNotification } from '@/features/notifications/hooks/useBroadcastNotification'
import { NOTIFICATION_TYPES, type BroadcastTarget, type NotificationType } from '@/features/notifications/types'

type TargetKind = 'all' | 'group' | 'users'

export function BroadcastComposerDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const broadcast = useBroadcastNotification()

  const [targetKind, setTargetKind] = useState<TargetKind>('all')
  const [groupId, setGroupId] = useState<string>('')
  const [selectedUsers, setSelectedUsers] = useState<{ id: string; name: string }[]>([])
  const [userSearchOpen, setUserSearchOpen] = useState(false)
  const [userSearch, setUserSearch] = useState('')
  const debouncedUserSearch = useDebouncedValue(userSearch, 250)

  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [type, setType] = useState<NotificationType>('system')

  const { data: groupOptions } = useQuery({
    queryKey: ['notifications', 'broadcast-group-options'],
    queryFn: () => groupsRepository.getGroupsPage({ page: 0, pageSize: 100, status: 'active' }),
    enabled: open && targetKind === 'group',
  })

  const { data: userOptions, isFetching: userOptionsLoading } = useQuery({
    queryKey: ['notifications', 'broadcast-user-options', debouncedUserSearch],
    queryFn: () => usersRepository.getUsersPage({ page: 0, pageSize: 20, search: debouncedUserSearch }),
    enabled: open && targetKind === 'users',
  })

  function reset() {
    setTargetKind('all')
    setGroupId('')
    setSelectedUsers([])
    setUserSearch('')
    setTitle('')
    setMessage('')
    setType('system')
  }

  function handleOpenChange(next: boolean) {
    if (!next) reset()
    onOpenChange(next)
  }

  function buildTarget(): BroadcastTarget | null {
    if (targetKind === 'all') return { kind: 'all' }
    if (targetKind === 'group') return groupId ? { kind: 'group', groupId } : null
    return selectedUsers.length > 0 ? { kind: 'users', userIds: selectedUsers.map((u) => u.id) } : null
  }

  const target = buildTarget()
  const canSend = Boolean(target) && title.trim().length > 0 && message.trim().length > 0

  function handleSend() {
    if (!target) return
    broadcast.mutate(
      { target, title: title.trim(), message: message.trim(), type },
      { onSuccess: () => handleOpenChange(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Broadcast notification</DialogTitle>
          <DialogDescription>
            Sends an in-app notification. Push delivery isn't wired up in this build.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Recipients</Label>
            <Select value={targetKind} onValueChange={(v) => setTargetKind(v as TargetKind)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All users</SelectItem>
                <SelectItem value="group">A group's members</SelectItem>
                <SelectItem value="users">Specific users</SelectItem>
              </SelectContent>
            </Select>

            {targetKind === 'group' && (
              <Select value={groupId} onValueChange={setGroupId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a group" />
                </SelectTrigger>
                <SelectContent>
                  {groupOptions?.rows.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {targetKind === 'users' && (
              <div className="flex flex-col gap-2">
                <Popover open={userSearchOpen} onOpenChange={setUserSearchOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-between font-normal">
                      Search users…
                      <ChevronsUpDown className="text-muted-foreground size-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
                    <Command shouldFilter={false}>
                      <CommandInput
                        placeholder="Search by name or email…"
                        value={userSearch}
                        onValueChange={setUserSearch}
                      />
                      <CommandList>
                        {userOptionsLoading && <CommandEmpty>Searching…</CommandEmpty>}
                        {!userOptionsLoading && !userOptions?.rows.length && (
                          <CommandEmpty>No users found.</CommandEmpty>
                        )}
                        <CommandGroup>
                          {userOptions?.rows.map((u) => {
                            const isSelected = selectedUsers.some((s) => s.id === u.id)
                            return (
                              <CommandItem
                                key={u.id}
                                onSelect={() => {
                                  setSelectedUsers((prev) =>
                                    isSelected
                                      ? prev.filter((s) => s.id !== u.id)
                                      : [...prev, { id: u.id, name: u.name }],
                                  )
                                }}
                              >
                                <Check className={cn('size-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                                {u.name}
                                <span className="text-muted-foreground ml-auto text-xs">{u.email}</span>
                              </CommandItem>
                            )
                          })}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {selectedUsers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedUsers.map((u) => (
                      <Badge key={u.id} variant="secondary" className="gap-1">
                        {u.name}
                        <button
                          type="button"
                          onClick={() => setSelectedUsers((prev) => prev.filter((s) => s.id !== u.id))}
                          aria-label={`Remove ${u.name}`}
                        >
                          <X className="size-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="broadcast-type">Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as NotificationType)}>
              <SelectTrigger className="w-full" id="broadcast-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NOTIFICATION_TYPES.map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">
                    {t.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="broadcast-title">Title</Label>
            <Input id="broadcast-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="broadcast-message">Message</Label>
            <Textarea
              id="broadcast-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!canSend || broadcast.isPending} onClick={handleSend}>
            {broadcast.isPending && <Loader2 className="animate-spin" />}
            Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
