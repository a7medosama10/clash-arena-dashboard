import { requireAdmin, jsonResponse, writeAuditLog, handleCorsPreflight } from '../_shared/adminGuard.ts'

// Allowed values from user_notifications_type_check (see supabase/sql/00_introspection.sql output).
const ALLOWED_TYPES = [
  'welcome',
  'update',
  'security',
  'promotion',
  'system',
  'match_request',
  'match_approved',
  'match_rejected',
  'group_invite',
  'leaderboard_update',
] as const

type NotificationType = (typeof ALLOWED_TYPES)[number]

interface BroadcastBody {
  target: { kind: 'all' } | { kind: 'group'; group_id: string } | { kind: 'users'; user_ids: string[] }
  title: string
  message: string
  type: NotificationType
}

// Writes in-app user_notifications rows only. There is no send_notification()/FCM push
// function deployed on this project (checked via pg_proc) despite the plan referencing one
// as "already deployed" — so there is no push-delivery leg to trigger here.
Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight

  const ctx = await requireAdmin(req)
  if (ctx instanceof Response) return ctx
  const { admin, user } = ctx

  let body: BroadcastBody
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400)
  }

  if (!body.title?.trim() || !body.message?.trim()) {
    return jsonResponse({ error: 'title and message are required' }, 400)
  }
  if (!ALLOWED_TYPES.includes(body.type)) {
    return jsonResponse({ error: `type must be one of: ${ALLOWED_TYPES.join(', ')}` }, 400)
  }
  if (!body.target || !body.target.kind) {
    return jsonResponse({ error: 'target is required' }, 400)
  }

  let recipientIds: string[]
  let groupId: string | null = null

  if (body.target.kind === 'all') {
    const { data, error } = await admin.from('users').select('id')
    if (error) return jsonResponse({ error: error.message }, 400)
    recipientIds = data.map((r: { id: string }) => r.id)
  } else if (body.target.kind === 'group') {
    if (!body.target.group_id) return jsonResponse({ error: 'group_id is required' }, 400)
    groupId = body.target.group_id
    const { data, error } = await admin
      .from('group_members')
      .select('user_id')
      .eq('group_id', body.target.group_id)
    if (error) return jsonResponse({ error: error.message }, 400)
    recipientIds = data.map((r: { user_id: string }) => r.user_id)
  } else if (body.target.kind === 'users') {
    if (!Array.isArray(body.target.user_ids) || body.target.user_ids.length === 0) {
      return jsonResponse({ error: 'user_ids must be a non-empty array' }, 400)
    }
    recipientIds = body.target.user_ids
  } else {
    return jsonResponse({ error: 'Unknown target kind' }, 400)
  }

  if (recipientIds.length === 0) {
    return jsonResponse({ error: 'No recipients matched the selected target' }, 400)
  }

  const rows = recipientIds.map((userId) => ({
    user_id: userId,
    notification_id: crypto.randomUUID(),
    title: body.title,
    message: body.message,
    type: body.type,
    group_id: groupId,
    data: { source: 'admin_broadcast', actor_id: user.id },
  }))

  const { error: insertError } = await admin.from('user_notifications').insert(rows)
  if (insertError) return jsonResponse({ error: insertError.message }, 400)

  await writeAuditLog(admin, {
    actorId: user.id,
    actorEmail: user.email,
    action: 'broadcast_notification',
    targetTable: 'user_notifications',
    metadata: { target: body.target, type: body.type, title: body.title, recipient_count: rows.length },
  })

  return jsonResponse({ ok: true, recipientCount: rows.length }, 200)
})
