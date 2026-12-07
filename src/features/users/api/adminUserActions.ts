import { supabase } from '@/core/supabase/client'

interface FunctionErrorBody {
  error?: string
}

async function invokeAdminFunction<TResponse>(
  name: string,
  body: Record<string, unknown>,
): Promise<TResponse> {
  const { data, error } = await supabase.functions.invoke<TResponse>(name, { body })

  if (error) {
    // supabase-js surfaces non-2xx responses as a generic FunctionsHttpError; the useful
    // message is in the response body, so unwrap it when present.
    const context = (error as { context?: Response }).context
    if (context) {
      const payload = (await context.json().catch(() => null)) as FunctionErrorBody | null
      if (payload?.error) throw new Error(payload.error)
    }
    throw error
  }

  return data as TResponse
}

export interface UserAuthStatus {
  banned: boolean
  bannedUntil: string | null
}

export const adminUserActions = {
  banUser(userId: string, banDuration: string) {
    return invokeAdminFunction<{ ok: true; banned_until: string | null }>('admin-ban-user', {
      user_id: userId,
      ban_duration: banDuration,
    })
  },
  unbanUser(userId: string) {
    return invokeAdminFunction<{ ok: true; banned_until: string | null }>('admin-ban-user', {
      user_id: userId,
      ban_duration: 'none',
    })
  },
  deleteUser(userId: string) {
    return invokeAdminFunction<{ ok: true }>('admin-delete-user', { user_id: userId })
  },
  async getUsersAuthStatus(userIds: string[]): Promise<Record<string, UserAuthStatus>> {
    if (userIds.length === 0) return {}
    const { statuses } = await invokeAdminFunction<{ statuses: Record<string, UserAuthStatus> }>(
      'admin-users-status',
      { user_ids: userIds },
    )
    return statuses
  },
}
