import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/app/layout/AppShell'
import { RequireAdmin } from '@/core/auth/RequireAdmin'
import { ErrorBoundary } from '@/core/ui/ErrorBoundary'
import { ROUTES } from '@/core/config/routes'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { NotAuthorizedPage } from '@/features/auth/pages/NotAuthorizedPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { UsersPage } from '@/features/users/pages/UsersPage'
import { UserDetailPage } from '@/features/users/pages/UserDetailPage'
import { GroupsPage } from '@/features/groups/pages/GroupsPage'
import { GroupDetailPage } from '@/features/groups/pages/GroupDetailPage'
import { MatchesPage } from '@/features/matches/pages/MatchesPage'
import { MatchDetailPage } from '@/features/matches/pages/MatchDetailPage'
import { MatchRequestsPage } from '@/features/match-requests/pages/MatchRequestsPage'
import { MatchRequestDetailPage } from '@/features/match-requests/pages/MatchRequestDetailPage'
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage'
import { SeasonsPage } from '@/features/seasons/pages/SeasonsPage'
import { AchievementsPage } from '@/features/achievements/pages/AchievementsPage'
import { AuditLogPage } from '@/features/audit-log/pages/AuditLogPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'

function withBoundary(element: React.ReactNode) {
  return <ErrorBoundary>{element}</ErrorBoundary>
}

export const router = createBrowserRouter([
  { path: ROUTES.login, element: withBoundary(<LoginPage />) },
  { path: ROUTES.notAuthorized, element: withBoundary(<NotAuthorizedPage />) },
  {
    element: <RequireAdmin />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: ROUTES.dashboard, element: withBoundary(<DashboardPage />) },
          { path: ROUTES.users, element: withBoundary(<UsersPage />) },
          { path: '/users/:id', element: withBoundary(<UserDetailPage />) },
          { path: ROUTES.groups, element: withBoundary(<GroupsPage />) },
          { path: '/groups/:id', element: withBoundary(<GroupDetailPage />) },
          { path: ROUTES.matches, element: withBoundary(<MatchesPage />) },
          { path: '/matches/:id', element: withBoundary(<MatchDetailPage />) },
          { path: ROUTES.matchRequests, element: withBoundary(<MatchRequestsPage />) },
          { path: '/match-requests/:id', element: withBoundary(<MatchRequestDetailPage />) },
          { path: ROUTES.notifications, element: withBoundary(<NotificationsPage />) },
          { path: ROUTES.seasons, element: withBoundary(<SeasonsPage />) },
          { path: ROUTES.achievements, element: withBoundary(<AchievementsPage />) },
          { path: ROUTES.auditLog, element: withBoundary(<AuditLogPage />) },
          { path: ROUTES.settings, element: withBoundary(<SettingsPage />) },
        ],
      },
    ],
  },
])
