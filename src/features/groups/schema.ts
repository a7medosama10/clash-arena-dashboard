import { z } from 'zod'

export const editGroupSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  description: z.string().trim().max(500),
  maxMembers: z
    .string()
    .trim()
    .refine((v) => Number.isInteger(Number(v)) && Number(v) >= 2 && Number(v) <= 500, {
      message: 'Enter a number between 2 and 500',
    }),
  isPublic: z.boolean(),
})

export type EditGroupInput = z.infer<typeof editGroupSchema>

export function toUpdateGroupPayload(values: EditGroupInput) {
  return {
    name: values.name,
    description: values.description === '' ? null : values.description,
    maxMembers: Number(values.maxMembers),
    isPublic: values.isPublic,
  }
}
