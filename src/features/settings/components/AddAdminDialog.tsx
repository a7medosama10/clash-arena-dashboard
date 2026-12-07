import { useState } from 'react'
import { Loader2 } from 'lucide-react'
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
import { Label } from '@/core/ui/label'
import { useAddAdmin } from '@/features/settings/hooks/useAdminUsers'

export function AddAdminDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const addAdmin = useAddAdmin()
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')

  function handleOpenChange(next: boolean) {
    if (!next) {
      setEmail('')
      setNote('')
    }
    onOpenChange(next)
  }

  function handleSubmit() {
    addAdmin.mutate(
      { email: email.trim(), note: note.trim() || undefined },
      { onSuccess: () => handleOpenChange(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add admin</DialogTitle>
          <DialogDescription>
            The account must already exist (they need to have signed up in the app first).
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="admin-email">Email</Label>
            <Input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="admin-note">Note (optional)</Label>
            <Input id="admin-note" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!email.trim() || addAdmin.isPending} onClick={handleSubmit}>
            {addAdmin.isPending && <Loader2 className="animate-spin" />}
            Add admin
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
