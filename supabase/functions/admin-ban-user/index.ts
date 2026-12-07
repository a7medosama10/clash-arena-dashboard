import { requireAdmin, jsonResponse, writeAuditLog, handleCorsPreflight } from '../_shared/adminGuard.ts'

interface BanUserBody {
  user_id: string
  /** e.g. "876000h" for effectively permanent, or "none" to unban. */
  ban_duration: string
}

Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight

  const ctx = await requireAdmin(req)
  if (ctx instanceof Response) return ctx
  const { admin, user } = ctx

  let body: BanUserBody
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400)
  }

  if (!body.user_id || !body.ban_duration) {
    return jsonResponse({ error: 'user_id and ban_duration are required' }, 400)
  }

  if (body.user_id === user.id) {
    return jsonResponse({ error: 'You cannot ban your own account' }, 400)
  }

  const { data, error } = await admin.auth.admin.updateUserById(body.user_id, {
    ban_duration: body.ban_duration,
  })

  if (error) {
    return jsonResponse({ error: error.message }, 400)
  }

  const isUnban = body.ban_duration === 'none'
  await writeAuditLog(admin, {
    actorId: user.id,
    actorEmail: user.email,
    action: isUnban ? 'unban_user' : 'ban_user',
    targetTable: 'users',
    targetId: body.user_id,
    metadata: { ban_duration: body.ban_duration },
  })

  return jsonResponse({ ok: true, banned_until: data.user.banned_until ?? null }, 200)
})
