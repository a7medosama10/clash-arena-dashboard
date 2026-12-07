import { z } from 'zod'

export const editUserProfileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  phoneNumber: z.string().trim().max(30),
  age: z
    .string()
    .trim()
    .refine((v) => v === '' || (Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= 130), {
      message: 'Enter a valid age',
    }),
})

export type EditUserProfileInput = z.infer<typeof editUserProfileSchema>

export function toUpdateUserProfilePayload(values: EditUserProfileInput) {
  return {
    name: values.name,
    phoneNumber: values.phoneNumber === '' ? null : values.phoneNumber,
    age: values.age === '' ? null : Number(values.age),
  }
}
