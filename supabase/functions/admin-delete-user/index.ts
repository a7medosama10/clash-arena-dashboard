import { requireAdmin, jsonResponse, writeAuditLog, handleCorsPreflight } from '../_shared/adminGuard.ts'

interface DeleteUserBody {
  user_id: string
}

// Deletion policy (documented per CLASH_ARENA_DASHBOARD_PLAN.md §5.4 / §9):
// `matches.winner_id`/`loser_id` are ON DELETE CASCADE to users, so deleting a user row
// would silently delete every match they played in — including the shared match history
// of their opponents. We block deletion outright if the user has any matches or any
// match_requests (which have no cascade and would otherwise fail with a raw FK error).
// Ban the account instead if the goal is just to stop them from playing.
Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req)
  if (preflight) return preflight

  const ctx = await requireAdmin(req)
  if (ctx instanceof Response) return ctx
  const { admin, user } = ctx

  let body: DeleteUserBody
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400)
  }

  if (!body.user_id) {
    return jsonResponse({ error: 'user_id is required' }, 400)
  }

  if (body.user_id === user.id) {
    return jsonResponse({ error: 'You cannot delete your own account' }, 400)
  }

  const { count: matchCount, error: matchCountError } = await admin
    .from('matches')
    .select('id', { count: 'exact', head: true })
    .or(`winner_id.eq.${body.user_id},loser_id.eq.${body.user_id}`)
  if (matchCountError) return jsonResponse({ error: matchCountError.message }, 400)

  if ((matchCount ?? 0) > 0) {
    return jsonResponse(
      {
        error:
          'This user has match history. Deleting them would also delete their opponents’ match records. Ban the account instead, or void/reassign their matches first.',
      },
      409,
    )
  }

  const { count: requestCount, error: requestCountError } = await admin
    .from('match_requests')
    .select('id', { count: 'exact', head: true })
    .or(
      `requester_id.eq.${body.user_id},opponent_id.eq.${body.user_id},winner_id.eq.${body.user_id},loser_id.eq.${body.user_id},responded_by.eq.${body.user_id}`,
    )
  if (requestCountError) return jsonResponse({ error: requestCountError.message }, 400)

  if ((requestCount ?? 0) > 0) {
    return jsonResponse(
      {
        error:
          'This user has related match requests. Delete or resolve those first (see Match Requests), then retry.',
      },
      409,
    )
  }

  const { error: profileDeleteError } = await admin.from('users').delete().eq('id', body.user_id)
  if (profileDeleteError) return jsonResponse({ error: profileDeleteError.message }, 400)

  const { error: authDeleteError } = await admin.auth.admin.deleteUser(body.user_id)
  if (authDeleteError) return jsonResponse({ error: authDeleteError.message }, 400)

  await writeAuditLog(admin, {
    actorId: user.id,
    actorEmail: user.email,
    action: 'delete_user',
    targetTable: 'users',
    targetId: body.user_id,
  })

  return jsonResponse({ ok: true }, 200)
})
