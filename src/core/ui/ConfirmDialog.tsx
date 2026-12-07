import { useState, type ReactNode } from 'react'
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

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'destructive'
  /** If set, the user must type this exact text before confirming (for the most dangerous actions). */
  requireTypedConfirmation?: string
  isLoading?: boolean
  onConfirm: () => void | Promise<void>
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  requireTypedConfirmation,
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  const [typedValue, setTypedValue] = useState('')

  const isConfirmDisabled =
    isLoading || (requireTypedConfirmation != null && typedValue !== requireTypedConfirmation)

  function handleOpenChange(next: boolean) {
    if (!next) setTypedValue('')
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        {requireTypedConfirmation && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm-typed">
              Type <span className="font-mono font-semibold">{requireTypedConfirmation}</span> to confirm
            </Label>
            <Input
              id="confirm-typed"
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              autoComplete="off"
            />
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} disabled={isConfirmDisabled} onClick={() => void onConfirm()}>
            {isLoading && <Loader2 className="animate-spin" />}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
