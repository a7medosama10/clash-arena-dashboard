import { requireAdmin, jsonResponse, writeAuditLog, handleCorsPreflight } from '../_shared/adminGuard.ts'

interface ManageAdminsBody {
  action: 'add' | 'remove'
  email?: string
  user_id?: string
  note?: string
}

// admin_users has no insert/update/delete policy for authenticated users (by design, per
// supabase/sql/01_admin_flag.sql) — only the service role can write to it, hence this
// function instead of a direct RLS-based mutation.
Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight

  const ctx = await requireAdmin(req)
  if (ctx instanceof Response) return ctx
  const { admin, user } = ctx

  let body: ManageAdminsBody
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400)
  }

  if (body.action === 'add') {
    let targetUserId = body.user_id

    if (!targetUserId) {
      if (!body.email?.trim()) return jsonResponse({ error: 'email or user_id is required' }, 400)
      const { data: matchedUser, error: lookupError } = await admin
        .from('users')
        .select('id')
        .eq('email', body.email.trim())
        .maybeSingle()
      if (lookupError) return jsonResponse({ error: lookupError.message }, 400)
      if (!matchedUser) {
        return jsonResponse({ error: 'No account found with that email. They must sign up first.' }, 404)
      }
      targetUserId = matchedUser.id
    }

    const { error: insertError } = await admin
      .from('admin_users')
      .insert({ user_id: targetUserId, note: body.note ?? null })
    if (insertError) return jsonResponse({ error: insertError.message }, 400)

    await writeAuditLog(admin, {
      actorId: user.id,
      actorEmail: user.email,
      action: 'add_admin',
      targetTable: 'admin_users',
      targetId: targetUserId,
      metadata: { email: body.email ?? null, note: body.note ?? null },
    })

    return jsonResponse({ ok: true }, 200)
  }

  if (body.action === 'remove') {
    if (!body.user_id) return jsonResponse({ error: 'user_id is required' }, 400)
    if (body.user_id === user.id) {
      return jsonResponse({ error: 'You cannot remove your own admin access' }, 400)
    }

    const { count, error: countError } = await admin
      .from('admin_users')
      .select('user_id', { count: 'exact', head: true })
    if (countError) return jsonResponse({ error: countError.message }, 400)
    if ((count ?? 0) <= 1) {
      return jsonResponse({ error: 'Cannot remove the last remaining admin' }, 400)
    }

    const { error: deleteError } = await admin.from('admin_users').delete().eq('user_id', body.user_id)
    if (deleteError) return jsonResponse({ error: deleteError.message }, 400)

    await writeAuditLog(admin, {
      actorId: user.id,
      actorEmail: user.email,
      action: 'remove_admin',
      targetTable: 'admin_users',
      targetId: body.user_id,
    })

    return jsonResponse({ ok: true }, 200)
  }

  return jsonResponse({ error: 'action must be "add" or "remove"' }, 400)
})
