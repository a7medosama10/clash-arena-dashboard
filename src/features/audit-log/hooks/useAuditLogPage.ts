import { useQuery } from '@tanstack/react-query'
import { auditLogRepository } from '@/features/audit-log/api/auditLogRepository'
import { auditLogKeys } from '@/features/audit-log/api/queryKeys'
import type { AuditLogPageParams } from '@/features/audit-log/types'

export function useAuditLogPage(params: AuditLogPageParams) {
  return useQuery({
    queryKey: auditLogKeys.list(params),
    queryFn: () => auditLogRepository.getAuditLogPage(params),
    placeholderData: (previous) => previous,
  })
}
