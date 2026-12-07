import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/core/ui/command'
import { useDebouncedValue } from '@/core/lib/useDebouncedValue'
import { ROUTES } from '@/core/config/routes'
import { usersRepository } from '@/features/users/api/usersRepository'
import { groupsRepository } from '@/features/groups/api/groupsRepository'
import { navItems } from './navItems'

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 250)

  const { data: userResults } = useQuery({
    queryKey: ['command-palette', 'users', debouncedSearch],
    queryFn: () => usersRepository.getUsersPage({ page: 0, pageSize: 5, search: debouncedSearch }),
    enabled: open && debouncedSearch.trim().length > 1,
  })

  const { data: groupResults } = useQuery({
    queryKey: ['command-palette', 'groups', debouncedSearch],
    queryFn: () => groupsRepository.getGroupsPage({ page: 0, pageSize: 5, search: debouncedSearch }),
    enabled: open && debouncedSearch.trim().length > 1,
  })

  function go(path: string) {
    onOpenChange(false)
    setSearch('')
    navigate(path)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command palette"
      description="Search or jump to a page"
    >
      <CommandInput placeholder="Search pages, users, groups…" value={search} onValueChange={setSearch} />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigate">
          {navItems.map((item) => (
            <CommandItem key={item.to} onSelect={() => go(item.to)}>
              <item.icon />
              {item.label}
            </CommandItem>
          ))}
        </CommandGroup>

        {userResults && userResults.rows.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Users">
              {userResults.rows.map((user) => (
                <CommandItem key={user.id} onSelect={() => go(ROUTES.userDetail(user.id))}>
                  {user.name}
                  <span className="text-muted-foreground ml-auto text-xs">{user.email}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {groupResults && groupResults.rows.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Groups">
              {groupResults.rows.map((group) => (
                <CommandItem key={group.id} onSelect={() => go(ROUTES.groupDetail(group.id))}>
                  {group.name}
                  <span className="text-muted-foreground ml-auto text-xs">{group.inviteCode}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}
