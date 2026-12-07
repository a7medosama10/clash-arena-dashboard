import { supabase } from '@/core/supabase/client'
import type {
  MatchRequestListItem,
  MatchRequestsPageParams,
  MatchRequestsPageResult,
  MatchRequestStatus,
} from '@/features/match-requests/types'

const MATCH_REQUEST_COLUMNS =
  'id, group_id, requester_id, opponent_id, winner_id, loser_id, winner_score, loser_score, status, note, match_id, expires_at, created_at, responded_at, groups(name), requester:users!match_requests_requester_id_fkey(name), opponent:users!match_requests_opponent_id_fkey(name), winner:users!match_requests_winner_id_fkey(name), loser:users!match_requests_loser_id_fkey(name)' as const

interface MatchRequestRow {
  id: string
  group_id: string
  requester_id: string
  opponent_id: string
  winner_id: string
  loser_id: string
  winner_score: number
  loser_score: number
  status: string
  note: string | null
  match_id: string | null
  expires_at: string
  created_at: string
  responded_at: string | null
  groups: { name: string } | null
  requester: { name: string } | null
  opponent: { name: string } | null
  winner: { name: string } | null
  loser: { name: string } | null
}

function mapRow(row: MatchRequestRow): MatchRequestListItem {
  const isOverdue = row.status === 'pending' && new Date(row.expires_at) < new Date()
  return {
    id: row.id,
    groupId: row.group_id,
    groupName: row.groups?.name ?? null,
    requesterId: row.requester_id,
    requesterName: row.requester?.name ?? 'Unknown',
    opponentId: row.opponent_id,
    opponentName: row.opponent?.name ?? 'Unknown',
    winnerId: row.winner_id,
    winnerName: row.winner?.name ?? 'Unknown',
    loserId: row.loser_id,
    loserName: row.loser?.name ?? 'Unknown',
    winnerScore: row.winner_score,
    loserScore: row.loser_score,
    status: row.status as MatchRequestStatus,
    note: row.note,
    matchId: row.match_id,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    respondedAt: row.responded_at,
    isOverdue,
  }
}

export const matchRequestsRepository = {
  async getMatchRequestsPage(params: MatchRequestsPageParams): Promise<MatchRequestsPageResult> {
    const { page, pageSize, status = 'all', overdueOnly = false, sortDir = 'desc' } = params
    const from = page * pageSize
    const to = from + pageSize - 1

    let query = supabase.from('match_requests').select(MATCH_REQUEST_COLUMNS, { count: 'exact' })

    if (status !== 'all') {
      query = query.eq('status', status)
    }
    if (overdueOnly) {
      query = query.eq('status', 'pending').lt('expires_at', new Date().toISOString())
    }

    query = query.order('created_at', { ascending: sortDir === 'asc' }).range(from, to)

    const { data, error, count } = await query
    if (error) throw error

    return { rows: (data as unknown as MatchRequestRow[]).map(mapRow), totalCount: count ?? 0 }
  },

  async getMatchRequestDetail(id: string): Promise<MatchRequestListItem> {
    const { data, error } = await supabase
      .from('match_requests')
      .select(MATCH_REQUEST_COLUMNS)
      .eq('id', id)
      .single()
    if (error) throw error
    return mapRow(data as unknown as MatchRequestRow)
  },

  async getStuckRequestsCount(): Promise<number> {
    const { count, error } = await supabase
      .from('match_requests')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending')
      .lt('expires_at', new Date().toISOString())
    if (error) throw error
    return count ?? 0
  },

  async forceExpire(id: string): Promise<void> {
    const { error } = await supabase
      .from('match_requests')
      .update({ status: 'expired', responded_at: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  },

  /**
   * The plan (§3) references an `expire_match_requests()` RPC as "already deployed", but it
   * doesn't actually exist on the live DB (confirmed via pg_proc) — likely drift between the
   * plan doc and the app. This does the same thing directly, gated by the admin UPDATE policy.
   */
  async forceExpireAllStuck(): Promise<number> {
    const { data, error } = await supabase
      .from('match_requests')
      .update({ status: 'expired', responded_at: new Date().toISOString() })
      .eq('status', 'pending')
      .lt('expires_at', new Date().toISOString())
      .select('id')
    if (error) throw error
    return data.length
  },

  async deleteMatchRequest(id: string): Promise<void> {
    const { error } = await supabase.from('match_requests').delete().eq('id', id)
    if (error) throw error
  },
}
