import type { AuditLogPageParams } from '@/features/audit-log/types'

export const auditLogKeys = {
  all: ['audit-log'] as const,
  lists: () => [...auditLogKeys.all, 'list'] as const,
  list: (params: AuditLogPageParams) => [...auditLogKeys.lists(), params] as const,
}
