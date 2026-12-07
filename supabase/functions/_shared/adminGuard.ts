import { createClient, type SupabaseClient, type User } from 'jsr:@supabase/supabase-js@2'

// The dashboard calls these functions directly from the browser, so every response
// (including the OPTIONS preflight) needs CORS headers or the browser blocks the request
// before it ever reaches our code.
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

export function handleCorsPreflight(req: Request): Response | null {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  return null
}

export function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders },
  })
}

interface AdminContext {
  admin: SupabaseClient
  user: User
}

/**
 * Verifies the caller's JWT belongs to an admin (via is_admin RPC), then returns a
 * service-role client for the privileged work. Callers should return the Response
 * from `unauthorized`/`forbidden` immediately if this throws an AdminGuardError.
 */
export async function requireAdmin(req: Request): Promise<AdminContext | Response> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return jsonResponse({ error: 'Unauthorized' }, 401)

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  })

  const {
    data: { user },
  } = await authClient.auth.getUser()
  if (!user) return jsonResponse({ error: 'Unauthorized' }, 401)

  const admin = createClient(supabaseUrl, serviceRoleKey)
  const { data: isAdmin, error } = await admin.rpc('is_admin', { uid: user.id })
  if (error || !isAdmin) return jsonResponse({ error: 'Forbidden' }, 403)

  return { admin, user }
}

export async function writeAuditLog(
  admin: SupabaseClient,
  entry: {
    actorId: string
    actorEmail: string | null | undefined
    action: string
    targetTable?: string
    targetId?: string
    metadata?: Record<string, unknown>
  },
): Promise<void> {
  const { error } = await admin.from('admin_audit_log').insert({
    actor_id: entry.actorId,
    actor_email: entry.actorEmail ?? null,
    action: entry.action,
    target_table: entry.targetTable ?? null,
    target_id: entry.targetId ?? null,
    metadata: entry.metadata ?? {},
  })
  if (error) console.error('Failed to write admin audit log', error)
}
