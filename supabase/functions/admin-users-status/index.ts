import { requireAdmin, jsonResponse, handleCorsPreflight } from '../_shared/adminGuard.ts'

interface StatusRequestBody {
  user_ids: string[]
}

interface UserStatus {
  banned: boolean
  bannedUntil: string | null
}

// Ban state lives on auth.users, which RLS on public tables can't reach — so, like
// ban/delete, reading it has to go through a service-role Edge Function. Bounded to the
// current page of users (small N), so N sequential admin.getUserById lookups are fine.
Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight

  const ctx = await requireAdmin(req)
  if (ctx instanceof Response) return ctx
  const { admin } = ctx

  let body: StatusRequestBody
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400)
  }

  if (!Array.isArray(body.user_ids) || body.user_ids.length === 0) {
    return jsonResponse({ error: 'user_ids must be a non-empty array' }, 400)
  }
  if (body.user_ids.length > 50) {
    return jsonResponse({ error: 'user_ids must not exceed 50 entries' }, 400)
  }

  const entries = await Promise.all(
    body.user_ids.map(async (id): Promise<[string, UserStatus]> => {
      const { data, error } = await admin.auth.admin.getUserById(id)
      if (error || !data.user) return [id, { banned: false, bannedUntil: null }]
      const bannedUntil = data.user.banned_until ?? null
      const banned = Boolean(bannedUntil) && bannedUntil !== 'none' && new Date(bannedUntil) > new Date()
      return [id, { banned, bannedUntil: banned ? bannedUntil : null }]
    }),
  )

  return jsonResponse({ statuses: Object.fromEntries(entries) }, 200)
})
