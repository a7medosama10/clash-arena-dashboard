export const NOTIFICATION_TYPES = [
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

export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

export interface NotificationListItem {
  id: number
  userId: string
  userName: string
  title: string
  message: string
  type: NotificationType
  isRead: boolean
  createdAt: string
  groupId: string | null
}

export interface NotificationsPageParams {
  page: number
  pageSize: number
  type?: 'all' | NotificationType
  readState?: 'all' | 'read' | 'unread'
  search?: string
}

export interface NotificationsPageResult {
  rows: NotificationListItem[]
  totalCount: number
}

export type BroadcastTarget =
  | { kind: 'all' }
  | { kind: 'group'; groupId: string }
  | { kind: 'users'; userIds: string[] }

export interface BroadcastInput {
  target: BroadcastTarget
  title: string
  message: string
  type: NotificationType
}
