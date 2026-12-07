export interface AuditLogEntry {
  id: number
  actorId: string | null
  actorEmail: string | null
  action: string
  targetTable: string | null
  targetId: string | null
  metadata: Record<string, unknown>
  createdAt: string
}

export interface AuditLogPageParams {
  page: number
  pageSize: number
  search?: string
  targetTable?: string
  dateFrom?: string
  dateTo?: string
}

export interface AuditLogPageResult {
  rows: AuditLogEntry[]
  totalCount: number
}
