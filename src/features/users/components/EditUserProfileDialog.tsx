import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/core/ui/form'
import {
  editUserProfileSchema,
  toUpdateUserProfilePayload,
  type EditUserProfileInput,
} from '@/features/users/schema'
import { useUpdateUserProfile } from '@/features/users/hooks/useUpdateUserProfile'
import type { UserDetail } from '@/features/users/types'

interface EditUserProfileDialogProps {
  user: UserDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditUserProfileDialog({ user, open, onOpenChange }: EditUserProfileDialogProps) {
  const updateProfile = useUpdateUserProfile()

  const form = useForm<EditUserProfileInput>({
    resolver: zodResolver(editUserProfileSchema),
    defaultValues: {
      name: user.name,
      phoneNumber: user.phoneNumber ?? '',
      age: user.age?.toString() ?? '',
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: user.name,
        phoneNumber: user.phoneNumber ?? '',
        age: user.age?.toString() ?? '',
      })
    }
  }, [open, user, form])

  function onSubmit(values: EditUserProfileInput) {
    updateProfile.mutate(
      { id: user.id, ...toUpdateUserProfilePayload(values) },
      { onSuccess: () => onOpenChange(false) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Update this user's profile fields.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone number</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Age</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} max={130} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateProfile.isPending}>
                {updateProfile.isPending && <Loader2 className="animate-spin" />}
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
