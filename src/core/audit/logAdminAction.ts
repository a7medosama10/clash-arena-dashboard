import { supabase } from '@/core/supabase/client'
import type { Json } from '@/core/supabase/types.generated'

interface LogAdminActionParams {
  action: string
  targetTable?: string
  targetId?: string
  metadata?: Record<string, Json>
}

export async function logAdminAction({
  action,
  targetTable,
  targetId,
  metadata,
}: LogAdminActionParams): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { error } = await supabase.from('admin_audit_log').insert({
    actor_id: user?.id ?? null,
    actor_email: user?.email ?? null,
    action,
    target_table: targetTable ?? null,
    target_id: targetId ?? null,
    metadata: metadata ?? {},
  })

  if (error) {
    console.error('Failed to write admin audit log', error)
  }
}
