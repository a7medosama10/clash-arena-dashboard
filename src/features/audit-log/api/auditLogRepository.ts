import { supabase } from '@/core/supabase/client'
import type { AuditLogEntry, AuditLogPageParams, AuditLogPageResult } from '@/features/audit-log/types'

const AUDIT_LOG_COLUMNS =
  'id, actor_id, actor_email, action, target_table, target_id, metadata, created_at' as const

interface AuditLogRow {
  id: number
  actor_id: string | null
  actor_email: string | null
  action: string
  target_table: string | null
  target_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string | null
}

function mapRow(row: AuditLogRow): AuditLogEntry {
  return {
    id: row.id,
    actorId: row.actor_id,
    actorEmail: row.actor_email,
    action: row.action,
    targetTable: row.target_table,
    targetId: row.target_id,
    metadata: row.metadata ?? {},
    createdAt: row.created_at ?? '',
  }
}

export const auditLogRepository = {
  async getAuditLogPage(params: AuditLogPageParams): Promise<AuditLogPageResult> {
    const { page, pageSize, search, targetTable, dateFrom, dateTo } = params
    const from = page * pageSize
    const to = from + pageSize - 1

    let query = supabase.from('admin_audit_log').select(AUDIT_LOG_COLUMNS, { count: 'exact' })

    if (search && search.trim()) {
      const term = search.trim().replace(/[%_]/g, (m) => `\\${m}`)
      query = query.or(`actor_email.ilike.%${term}%,action.ilike.%${term}%`)
    }
    if (targetTable && targetTable !== 'all') {
      query = query.eq('target_table', targetTable)
    }
    if (dateFrom) {
      query = query.gte('created_at', dateFrom)
    }
    if (dateTo) {
      query = query.lte('created_at', dateTo)
    }

    query = query.order('created_at', { ascending: false }).range(from, to)

    const { data, error, count } = await query
    if (error) throw error

    return { rows: (data as unknown as AuditLogRow[]).map(mapRow), totalCount: count ?? 0 }
  },
}
