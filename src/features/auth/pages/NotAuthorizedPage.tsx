import { ShieldOff } from 'lucide-react'
import { useAuth } from '@/core/auth/AuthContext'
import { Button } from '@/core/ui/button'

export function NotAuthorizedPage() {
  const { signOut } = useAuth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldOff className="size-6" />
      </div>
      <div>
        <h1 className="text-lg font-semibold">Not authorized</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          This account isn't on the admin allow-list. Contact an existing admin to be added.
        </p>
      </div>
      <Button variant="outline" onClick={() => void signOut()}>
        Sign out
      </Button>
    </div>
  )
}
