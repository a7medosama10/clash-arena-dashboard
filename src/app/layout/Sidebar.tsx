import { ChevronsLeft, ChevronsRight, Swords } from 'lucide-react'
import { cn } from '@/core/lib/cn'
import { Button } from '@/core/ui/button'
import { SidebarNav } from './SidebarNav'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        'bg-sidebar text-sidebar-foreground border-sidebar-border hidden h-screen shrink-0 flex-col border-r transition-[width] duration-200 md:flex',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      <div className="flex h-14 items-center gap-2 px-4">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Swords className="size-4" />
        </div>
        {!collapsed && <span className="truncate text-sm font-semibold">Clash Arena</span>}
      </div>

      <SidebarNav collapsed={collapsed} />

      <div className="border-sidebar-border border-t p-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-center"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
        </Button>
      </div>
    </aside>
  )
}
