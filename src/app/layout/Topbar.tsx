import { useTheme } from 'next-themes'
import { Menu, Moon, Search, Sun, LogOut } from 'lucide-react'
import { useAuth } from '@/core/auth/AuthContext'
import { Button } from '@/core/ui/button'
import { Avatar, AvatarFallback } from '@/core/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/core/ui/dropdown-menu'

function initialsFromEmail(email: string | undefined) {
  if (!email) return '?'
  return email.slice(0, 2).toUpperCase()
}

interface TopbarProps {
  onOpenSearch: () => void
  onOpenMobileMenu: () => void
}

export function Topbar({ onOpenSearch, onOpenMobileMenu }: TopbarProps) {
  const { theme, setTheme } = useTheme()
  const { session, signOut } = useAuth()

  return (
    <header className="bg-background/95 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b px-4 backdrop-blur">
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        onClick={onOpenMobileMenu}
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </Button>

      <Button
        variant="outline"
        size="sm"
        className="text-muted-foreground w-64 justify-start gap-2 font-normal max-md:hidden"
        onClick={onOpenSearch}
      >
        <Search className="size-4" />
        Search…
        <kbd className="bg-muted text-muted-foreground ml-auto rounded border px-1.5 py-0.5 text-[10px]">
          ⌘K
        </kbd>
      </Button>

      <div className="flex-1" />

      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        onClick={onOpenSearch}
        aria-label="Search"
      >
        <Search className="size-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Toggle theme"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      >
        <Sun className="size-4 scale-100 dark:scale-0" />
        <Moon className="absolute size-4 scale-0 dark:scale-100" />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" className="rounded-full">
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary/15 text-primary text-xs">
                {initialsFromEmail(session?.user.email)}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="truncate">{session?.user.email}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => void signOut()}>
            <LogOut />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
