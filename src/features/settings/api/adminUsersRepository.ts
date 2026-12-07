import { supabase } from '@/core/supabase/client'
import type { AdminUserItem } from '@/features/settings/types'

export const adminUsersRepository = {
  async listAdmins(): Promise<AdminUserItem[]> {
    const { data: adminRows, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id, note, created_at')
      .order('created_at', { ascending: true })
    if (adminError) throw adminError

    const ids = adminRows.map((r) => r.user_id)
    if (ids.length === 0) return []

    // admin_users.user_id references auth.users, not public.users, so PostgREST can't embed
    // the join — fetch profiles separately and merge (small, bounded list of admins).
    const { data: userRows, error: userError } = await supabase
      .from('users')
      .select('id, name, email')
      .in('id', ids)
    if (userError) throw userError

    const userMap = new Map(userRows.map((u) => [u.id, u]))

    return adminRows.map((row) => {
      const profile = userMap.get(row.user_id)
      return {
        userId: row.user_id,
        name: profile?.name ?? 'Unknown',
        email: profile?.email ?? row.user_id,
        note: row.note,
        createdAt: row.created_at,
      }
    })
  },
}
