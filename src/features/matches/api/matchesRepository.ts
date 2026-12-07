import { supabase } from '@/core/supabase/client'
import type { MatchListItem, MatchesPageParams, MatchesPageResult, MatchStatus } from '@/features/matches/types'

const MATCH_COLUMNS =
  'id, winner_id, loser_id, winner_score, loser_score, group_id, match_request_id, season_id, status, created_at, winner:users!matches_winner_fkey(name), loser:users!matches_loser_fkey(name), groups(name)' as const

interface MatchRow {
  id: string
  winner_id: string
  loser_id: string
  winner_score: number
  loser_score: number
  group_id: string | null
  match_request_id: string | null
  season_id: string | null
  status: string | null
  created_at: string
  winner: { name: string } | null
  loser: { name: string } | null
  groups: { name: string } | null
}

function mapMatchRow(row: MatchRow): MatchListItem {
  return {
    id: row.id,
    winnerId: row.winner_id,
    winnerName: row.winner?.name ?? 'Unknown',
    loserId: row.loser_id,
    loserName: row.loser?.name ?? 'Unknown',
    winnerScore: row.winner_score,
    loserScore: row.loser_score,
    groupId: row.group_id,
    groupName: row.groups?.name ?? null,
    status: (row.status as MatchStatus | null) ?? 'completed',
    matchRequestId: row.match_request_id,
    seasonId: row.season_id,
    createdAt: row.created_at,
  }
}

export const matchesRepository = {
  async getMatchesPage(params: MatchesPageParams): Promise<MatchesPageResult> {
    const { page, pageSize, search, groupId, status = 'all', sortDir = 'desc' } = params
    const from = page * pageSize
    const to = from + pageSize - 1

    let query = supabase.from('matches').select(MATCH_COLUMNS, { count: 'exact' })

    if (groupId) {
      query = query.eq('group_id', groupId)
    }
    if (status === 'completed') {
      query = query.or('status.eq.completed,status.is.null')
    } else if (status !== 'all') {
      query = query.eq('status', status)
    }

    if (search && search.trim()) {
      // PostgREST can't OR-filter matches by two different embedded relations (winner/loser)
      // to the same table in one request, so resolve matching player ids first, then filter
      // matches by winner_id/loser_id — this keeps pagination and the total count correct.
      const term = search.trim().replace(/[%_]/g, (m) => `\\${m}`)
      const { data: matchingUsers, error: userSearchError } = await supabase
        .from('users')
        .select('id')
        .ilike('name', `%${term}%`)
      if (userSearchError) throw userSearchError

      const ids = matchingUsers.map((u) => u.id)
      if (ids.length === 0) return { rows: [], totalCount: 0 }
      query = query.or(`winner_id.in.(${ids.join(',')}),loser_id.in.(${ids.join(',')})`)
    }

    query = query.order('created_at', { ascending: sortDir === 'asc' }).range(from, to)

    const { data, error, count } = await query
    if (error) throw error

    const rows = (data as unknown as MatchRow[]).map(mapMatchRow)

    return { rows, totalCount: count ?? 0 }
  },

  async getMatchDetail(id: string): Promise<MatchListItem> {
    const { data, error } = await supabase.from('matches').select(MATCH_COLUMNS).eq('id', id).single()
    if (error) throw error
    return mapMatchRow(data as unknown as MatchRow)
  },

  async setStatus(id: string, status: MatchStatus): Promise<void> {
    const { error } = await supabase.from('matches').update({ status }).eq('id', id)
    if (error) throw error
  },

  async deleteMatch(id: string): Promise<void> {
    const { error } = await supabase.rpc('admin_delete_match', { p_match_id: id })
    if (error) throw error
  },
}
