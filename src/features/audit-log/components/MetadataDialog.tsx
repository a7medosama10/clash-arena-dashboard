import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/core/ui/dialog'
import type { AuditLogEntry } from '@/features/audit-log/types'

export function MetadataDialog({
  entry,
  open,
  onOpenChange,
}: {
  entry: AuditLogEntry | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{entry?.action}</DialogTitle>
          <DialogDescription>
            {entry?.actorEmail} · {entry?.targetTable ?? 'no table'} · {entry?.targetId ?? 'no id'}
          </DialogDescription>
        </DialogHeader>
        <pre className="bg-muted max-h-96 overflow-auto rounded-md p-3 text-xs">
          {entry ? JSON.stringify(entry.metadata, null, 2) : ''}
        </pre>
      </DialogContent>
    </Dialog>
  )
}
