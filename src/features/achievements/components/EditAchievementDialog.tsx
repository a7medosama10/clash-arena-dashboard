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
import { Textarea } from '@/core/ui/textarea'
import { Label } from '@/core/ui/label'
import { useUpdateAchievement } from '@/features/achievements/hooks/useAchievements'
import type { AchievementCatalogItem } from '@/features/achievements/types'

interface EditAchievementFormProps {
  achievement: AchievementCatalogItem
  onOpenChange: (open: boolean) => void
}

function EditAchievementForm({ achievement, onOpenChange }: EditAchievementFormProps) {
  const updateAchievement = useUpdateAchievement()
  const [title, setTitle] = useState(achievement.title)
  const [description, setDescription] = useState(achievement.description ?? '')
  const [iconUrl, setIconUrl] = useState(achievement.iconUrl ?? '')

  function handleSubmit() {
    updateAchievement.mutate(
      {
        id: achievement.id,
        title: title.trim(),
        description: description.trim() || null,
        iconUrl: iconUrl.trim() || null,
      },
      { onSuccess: () => onOpenChange(false) },
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Edit achievement</DialogTitle>
        <DialogDescription>
          Key <span className="font-mono">{achievement.key}</span> is fixed — the app matches on it.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="achievement-title">Title</Label>
          <Input id="achievement-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="achievement-description">Description</Label>
          <Textarea
            id="achievement-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="achievement-icon">Icon URL</Label>
          <Input id="achievement-icon" value={iconUrl} onChange={(e) => setIconUrl(e.target.value)} />
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button disabled={!title.trim() || updateAchievement.isPending} onClick={handleSubmit}>
          {updateAchievement.isPending && <Loader2 className="animate-spin" />}
          Save changes
        </Button>
      </DialogFooter>
    </>
  )
}

export function EditAchievementDialog({
  achievement,
  open,
  onOpenChange,
}: {
  achievement: AchievementCatalogItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {achievement && (
          <EditAchievementForm key={achievement.id} achievement={achievement} onOpenChange={onOpenChange} />
        )}
      </DialogContent>
    </Dialog>
  )
}
