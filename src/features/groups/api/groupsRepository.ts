import { supabase } from '@/core/supabase/client'
import type {
  GroupDetail,
  GroupLeaderboardEntry,
  GroupListItem,
  GroupMatchSummary,
  GroupMember,
  GroupSeasonSummary,
  GroupsPageParams,
  GroupsPageResult,
} from '@/features/groups/types'

const GROUP_COLUMNS =
  'id, name, invite_code, description, avatar_url, is_public, max_members, created_at, archived_at, created_by, owner:users!groups_created_by_fkey(name)' as const

interface GroupRow {
  id: string
  name: string
  invite_code: string | null
  description: string | null
  avatar_url: string | null
  is_public: boolean
  max_members: number
  created_at: string
  archived_at: string | null
  created_by: string | null
  owner: { name: string } | null
}

function mapGroupRow(row: GroupRow): Omit<GroupListItem, 'memberCount' | 'matchCount'> {
  return {
    id: row.id,
    name: row.name,
    inviteCode: row.invite_code,
    description: row.description,
    avatarUrl: row.avatar_url,
    isPublic: row.is_public,
    maxMembers: row.max_members,
    createdAt: row.created_at,
    archivedAt: row.archived_at,
    createdBy: row.created_by,
    ownerName: row.owner?.name ?? null,
  }
}

async function attachCounts(
  groups: Array<Omit<GroupListItem, 'memberCount' | 'matchCount'>>,
): Promise<GroupListItem[]> {
  const ids = groups.map((g) => g.id)
  if (ids.length === 0) return []

  const [membersRes, matchesRes] = await Promise.all([
    supabase.from('group_members').select('group_id').in('group_id', ids),
    supabase.from('matches').select('group_id').in('group_id', ids),
  ])

  if (membersRes.error) throw membersRes.error
  if (matchesRes.error) throw matchesRes.error

  const memberCounts = new Map<string, number>()
  for (const row of membersRes.data) {
    memberCounts.set(row.group_id, (memberCounts.get(row.group_id) ?? 0) + 1)
  }

  const matchCounts = new Map<string, number>()
  for (const row of matchesRes.data) {
    if (!row.group_id) continue
    matchCounts.set(row.group_id, (matchCounts.get(row.group_id) ?? 0) + 1)
  }

  return groups.map((g) => ({
    ...g,
    memberCount: memberCounts.get(g.id) ?? 0,
    matchCount: matchCounts.get(g.id) ?? 0,
  }))
}

export const groupsRepository = {
  async getGroupsPage(params: GroupsPageParams): Promise<GroupsPageResult> {
    const { page, pageSize, search, visibility = 'all', status = 'all', sortBy = 'created_at', sortDir = 'desc' } =
      params
    const from = page * pageSize
    const to = from + pageSize - 1

    let query = supabase.from('groups').select(GROUP_COLUMNS, { count: 'exact' })

    if (search && search.trim()) {
      const term = search.trim().replace(/[%_]/g, (m) => `\\${m}`)
      query = query.or(`name.ilike.%${term}%,invite_code.ilike.%${term}%`)
    }
    if (visibility !== 'all') {
      query = query.eq('is_public', visibility === 'public')
    }
    if (status !== 'all') {
      query = status === 'archived' ? query.not('archived_at', 'is', null) : query.is('archived_at', null)
    }

    query = query.order(sortBy, { ascending: sortDir === 'asc' }).range(from, to)

    const { data, error, count } = await query
    if (error) throw error

    const base = (data as unknown as GroupRow[]).map(mapGroupRow)
    const rows = await attachCounts(base)

    return { rows, totalCount: count ?? 0 }
  },

  async getGroupDetail(id: string): Promise<GroupDetail> {
    const [groupRes, membersRes, matchesRes, seasonsRes] = await Promise.all([
      supabase.from('groups').select(GROUP_COLUMNS).eq('id', id).single(),
      supabase
        .from('group_members')
        .select('id, user_id, role, joined_at, users(name, email)')
        .eq('group_id', id)
        .order('role', { ascending: true }),
      supabase
        .from('matches')
        .select(
          'id, created_at, status, winner_id, loser_id, winner_score, loser_score, winner:users!matches_winner_fkey(name), loser:users!matches_loser_fkey(name)',
        )
        .eq('group_id', id)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('seasons')
        .select('id, name, status, starts_at, ends_at')
        .eq('group_id', id)
        .order('created_at', { ascending: false }),
    ])

    if (groupRes.error) throw groupRes.error
    if (membersRes.error) throw membersRes.error
    if (matchesRes.error) throw matchesRes.error
    if (seasonsRes.error) throw seasonsRes.error

    const base = mapGroupRow(groupRes.data as unknown as GroupRow)

    const members: GroupMember[] = membersRes.data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      name: (row.users as { name: string; email: string } | null)?.name ?? 'Unknown',
      email: (row.users as { name: string; email: string } | null)?.email ?? '',
      role: row.role,
      joinedAt: row.joined_at,
    }))

    const matches: GroupMatchSummary[] = matchesRes.data.map((row) => ({
      id: row.id,
      winnerId: row.winner_id,
      winnerName: (row.winner as { name: string } | null)?.name ?? 'Unknown',
      loserId: row.loser_id,
      loserName: (row.loser as { name: string } | null)?.name ?? 'Unknown',
      winnerScore: row.winner_score,
      loserScore: row.loser_score,
      status: row.status,
      createdAt: row.created_at,
    }))

    const seasons: GroupSeasonSummary[] = seasonsRes.data.map((row) => ({
      id: row.id,
      name: row.name,
      status: row.status,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
    }))

    const leaderboardMap = new Map<string, GroupLeaderboardEntry>()
    for (const member of members) {
      leaderboardMap.set(member.userId, { userId: member.userId, name: member.name, wins: 0, losses: 0 })
    }
    for (const match of matches) {
      const winnerEntry = leaderboardMap.get(match.winnerId)
      if (winnerEntry) winnerEntry.wins += 1
      const loserEntry = leaderboardMap.get(match.loserId)
      if (loserEntry) loserEntry.losses += 1
    }
    const leaderboard = [...leaderboardMap.values()].sort((a, b) => b.wins - a.wins)

    return {
      ...base,
      memberCount: members.length,
      matchCount: matches.length,
      members,
      matches,
      seasons,
      leaderboard,
    }
  },

  async updateGroup(
    id: string,
    patch: { name: string; description: string | null; maxMembers: number; isPublic: boolean },
  ): Promise<void> {
    const { error } = await supabase
      .from('groups')
      .update({
        name: patch.name,
        description: patch.description,
        max_members: patch.maxMembers,
        is_public: patch.isPublic,
      })
      .eq('id', id)
    if (error) throw error
  },

  async setArchived(id: string, archived: boolean): Promise<void> {
    const { error } = await supabase
      .from('groups')
      .update({ archived_at: archived ? new Date().toISOString() : null })
      .eq('id', id)
    if (error) throw error
  },

  async deleteGroup(id: string): Promise<void> {
    const { error } = await supabase.rpc('admin_delete_group', { p_group_id: id })
    if (error) throw error
  },

  async removeMember(groupId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('group_id', groupId)
      .eq('user_id', userId)
    if (error) throw error
  },

  async changeMemberRole(groupId: string, userId: string, role: string): Promise<void> {
    const { error } = await supabase
      .from('group_members')
      .update({ role })
      .eq('group_id', groupId)
      .eq('user_id', userId)
    if (error) throw error
  },

  async reassignOwner(groupId: string, newOwnerUserId: string): Promise<void> {
    const { error } = await supabase.rpc('admin_reassign_group_owner', {
      p_group_id: groupId,
      p_new_owner_user_id: newOwnerUserId,
    })
    if (error) throw error
  },

  async regenerateInviteCode(groupId: string): Promise<string> {
    const { data: newCode, error: genError } = await supabase.rpc('generate_invite_code')
    if (genError) throw genError

    const { error: updateError } = await supabase
      .from('groups')
      .update({ invite_code: newCode })
      .eq('id', groupId)
    if (updateError) throw updateError

    return newCode as string
  },
}
