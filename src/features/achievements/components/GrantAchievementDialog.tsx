import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/core/ui/dialog'
import { Button } from '@/core/ui/button'
import { Label } from '@/core/ui/label'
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
import { usersRepository } from '@/features/users/api/usersRepository'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { useAchievementCatalog, useGrantAchievement } from '@/features/achievements/hooks/useAchievements'

export function GrantAchievementDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { data: catalog } = useAchievementCatalog()
  const grantAchievement = useGrantAchievement()

  const [userOpen, setUserOpen] = useState(false)
  const [userSearch, setUserSearch] = useState('')
  const debouncedSearch = useDebouncedValue(userSearch, 250)
  const [selectedUser, setSelectedUser] = useState<{ id: string; name: string } | null>(null)
  const [achievementId, setAchievementId] = useState('')
  const [groupId, setGroupId] = useState<string>('none')

  const { data: userOptions, isFetching: userOptionsLoading } = useQuery({
    queryKey: ['achievements', 'grant-user-options', debouncedSearch],
    queryFn: () => usersRepository.getUsersPage({ page: 0, pageSize: 20, search: debouncedSearch }),
    enabled: open,
  })

  const { data: groupOptions } = useQuery({
    queryKey: ['achievements', 'grant-group-options'],
    queryFn: () => groupsRepository.getGroupsPage({ page: 0, pageSize: 100, status: 'active' }),
    enabled: open,
  })

  function reset() {
    setSelectedUser(null)
    setAchievementId('')
    setGroupId('none')
    setUserSearch('')
  }

  function handleOpenChange(next: boolean) {
    if (!next) reset()
    onOpenChange(next)
  }

  const canGrant = Boolean(selectedUser) && Boolean(achievementId)

  function handleSubmit() {
    if (!selectedUser || !achievementId) return
    grantAchievement.mutate(
      { userId: selectedUser.id, achievementId, groupId: groupId === 'none' ? null : groupId },
      { onSuccess: () => handleOpenChange(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Grant achievement</DialogTitle>
          <DialogDescription>Manually award an achievement to a user.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>User</Label>
            <Popover open={userOpen} onOpenChange={setUserOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-between font-normal">
                  {selectedUser?.name ?? 'Search users…'}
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
                      {userOptions?.rows.map((u) => (
                        <CommandItem
                          key={u.id}
                          onSelect={() => {
                            setSelectedUser({ id: u.id, name: u.name })
                            setUserOpen(false)
                          }}
                        >
                          <Check
                            className={cn('size-4', selectedUser?.id === u.id ? 'opacity-100' : 'opacity-0')}
                          />
                          {u.name}
                          <span className="text-muted-foreground ml-auto text-xs">{u.email}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Achievement</Label>
            <Select value={achievementId} onValueChange={setAchievementId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select an achievement" />
              </SelectTrigger>
              <SelectContent>
                {catalog?.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Group (optional)</Label>
            <Select value={groupId} onValueChange={setGroupId}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No group</SelectItem>
                {groupOptions?.rows.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!canGrant || grantAchievement.isPending} onClick={handleSubmit}>
            {grantAchievement.isPending && <Loader2 className="animate-spin" />}
            Grant
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
