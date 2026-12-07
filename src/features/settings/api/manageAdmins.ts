import { supabase } from '@/core/supabase/client'

async function invoke(body: Record<string, unknown>): Promise<void> {
  const { error } = await supabase.functions.invoke('admin-manage-admins', { body })
  if (error) {
    const context = (error as { context?: Response }).context
    if (context) {
      const payload = (await context.json().catch(() => null)) as { error?: string } | null
      if (payload?.error) throw new Error(payload.error)
    }
    throw error
  }
}

export const manageAdmins = {
  addByEmail(email: string, note?: string) {
    return invoke({ action: 'add', email, note })
  },
  remove(userId: string) {
    return invoke({ action: 'remove', user_id: userId })
  },
}
