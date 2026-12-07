import { supabase } from '@/core/supabase/client'
import type {
  BroadcastInput,
  NotificationListItem,
  NotificationsPageParams,
  NotificationsPageResult,
  NotificationType,
} from '@/features/notifications/types'

const NOTIFICATION_COLUMNS =
  'id, user_id, title, message, type, is_read, created_at, group_id, users(name)' as const

interface NotificationRow {
  id: number
  user_id: string
  title: string
  message: string
  type: string
  is_read: boolean
  created_at: string
  group_id: string | null
  users: { name: string } | null
}

function mapRow(row: NotificationRow): NotificationListItem {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.users?.name ?? 'Unknown',
    title: row.title,
    message: row.message,
    type: row.type as NotificationType,
    isRead: row.is_read,
    createdAt: row.created_at,
    groupId: row.group_id,
  }
}

export const notificationsRepository = {
  async getNotificationsPage(params: NotificationsPageParams): Promise<NotificationsPageResult> {
    const { page, pageSize, type = 'all', readState = 'all', search } = params
    const from = page * pageSize
    const to = from + pageSize - 1

    let query = supabase.from('user_notifications').select(NOTIFICATION_COLUMNS, { count: 'exact' })

    if (type !== 'all') {
      query = query.eq('type', type)
    }
    if (readState !== 'all') {
      query = query.eq('is_read', readState === 'read')
    }
    if (search && search.trim()) {
      const term = search.trim().replace(/[%_]/g, (m) => `\\${m}`)
      const { data: matchingUsers, error: searchError } = await supabase
        .from('users')
        .select('id')
        .ilike('name', `%${term}%`)
      if (searchError) throw searchError

      const ids = matchingUsers.map((u) => u.id)
      if (ids.length === 0) return { rows: [], totalCount: 0 }
      query = query.in('user_id', ids)
    }

    query = query.order('created_at', { ascending: false }).range(from, to)

    const { data, error, count } = await query
    if (error) throw error

    return { rows: (data as unknown as NotificationRow[]).map(mapRow), totalCount: count ?? 0 }
  },

  async deleteNotification(id: number): Promise<void> {
    const { error } = await supabase.from('user_notifications').delete().eq('id', id)
    if (error) throw error
  },

  async broadcast(input: BroadcastInput): Promise<{ recipientCount: number }> {
    const target =
      input.target.kind === 'all'
        ? { kind: 'all' }
        : input.target.kind === 'group'
          ? { kind: 'group', group_id: input.target.groupId }
          : { kind: 'users', user_ids: input.target.userIds }

    const { data, error } = await supabase.functions.invoke<{ ok: true; recipientCount: number }>(
      'admin-broadcast-notification',
      { body: { target, title: input.title, message: input.message, type: input.type } },
    )

    if (error) {
      const context = (error as { context?: Response }).context
      if (context) {
        const payload = (await context.json().catch(() => null)) as { error?: string } | null
        if (payload?.error) throw new Error(payload.error)
      }
      throw error
    }

    return { recipientCount: data?.recipientCount ?? 0 }
  },
}
