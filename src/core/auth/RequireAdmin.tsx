import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { ROUTES } from '@/core/config/routes'

export function RequireAdmin() {
  const { session, isAdmin, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading…</div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />
  }

  if (!isAdmin) {
    return <Navigate to={ROUTES.notAuthorized} replace />
  }

  return <Outlet />
}
