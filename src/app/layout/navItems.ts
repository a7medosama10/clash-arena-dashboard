import {
  LayoutDashboard,
  Users,
  Shield,
  Swords,
  ListChecks,
  Bell,
  Trophy,
  Award,
  ScrollText,
  Settings,
  type LucideIcon,
} from 'lucide-react'
import { ROUTES } from '@/core/config/routes'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
}

export const navItems: NavItem[] = [
  { label: 'Dashboard', to: ROUTES.dashboard, icon: LayoutDashboard },
  { label: 'Users', to: ROUTES.users, icon: Users },
  { label: 'Groups', to: ROUTES.groups, icon: Shield },
  { label: 'Matches', to: ROUTES.matches, icon: Swords },
  { label: 'Match Requests', to: ROUTES.matchRequests, icon: ListChecks },
  { label: 'Notifications', to: ROUTES.notifications, icon: Bell },
  { label: 'Seasons', to: ROUTES.seasons, icon: Trophy },
  { label: 'Achievements', to: ROUTES.achievements, icon: Award },
  { label: 'Audit Log', to: ROUTES.auditLog, icon: ScrollText },
  { label: 'Settings', to: ROUTES.settings, icon: Settings },
]
