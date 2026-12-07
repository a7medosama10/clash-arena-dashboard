import { supabase } from '@/core/supabase/client'
import type {
  UserDetail,
  UserGroupMembership,
  UserListItem,
  UserMatchSummary,
  UsersPageParams,
  UsersPageResult,
} from '@/features/users/types'

const USER_COLUMNS = 'id, name, email, phone_number, age, profile_image, created_at' as const

interface UserRow {
  id: string
  name: string
  email: string
  phone_number: string | null
  age: number | null
  profile_image: string | null
  created_at: string
}

function mapUserRow(row: UserRow): Omit<UserListItem, 'groupCount' | 'matchCount' | 'wins' | 'losses'> {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phoneNumber: row.phone_number,
    age: row.age,
    profileImage: row.profile_image,
    createdAt: row.created_at,
  }
}

/** Attaches group/match/win/loss counts for a bounded set of user ids (one page at a time). */
async function attachCounts(
  users: Array<Omit<UserListItem, 'groupCount' | 'matchCount' | 'wins' | 'losses'>>,
): Promise<UserListItem[]> {
  const ids = users.map((u) => u.id)
  if (ids.length === 0) return []

  const [groupMembersRes, matchesRes] = await Promise.all([
    supabase.from('group_members').select('user_id').in('user_id', ids),
    supabase.from('matches').select('winner_id, loser_id').or(
      `winner_id.in.(${ids.join(',')}),loser_id.in.(${ids.join(',')})`,
    ),
  ])

  if (groupMembersRes.error) throw groupMembersRes.error
  if (matchesRes.error) throw matchesRes.error

  const groupCounts = new Map<string, number>()
  for (const row of groupMembersRes.data) {
    groupCounts.set(row.user_id, (groupCounts.get(row.user_id) ?? 0) + 1)
  }

  const wins = new Map<string, number>()
  const losses = new Map<string, number>()
  for (const row of matchesRes.data) {
    if (ids.includes(row.winner_id)) wins.set(row.winner_id, (wins.get(row.winner_id) ?? 0) + 1)
    if (ids.includes(row.loser_id)) losses.set(row.loser_id, (losses.get(row.loser_id) ?? 0) + 1)
  }

  return users.map((u) => {
    const w = wins.get(u.id) ?? 0
    const l = losses.get(u.id) ?? 0
    return {
      ...u,
      groupCount: groupCounts.get(u.id) ?? 0,
      matchCount: w + l,
      wins: w,
      losses: l,
    }
  })
}

export const usersRepository = {
  async getUsersPage(params: UsersPageParams): Promise<UsersPageResult> {
    const { page, pageSize, search, sortBy = 'created_at', sortDir = 'desc' } = params
    const from = page * pageSize
    const to = from + pageSize - 1

    let query = supabase.from('users').select(USER_COLUMNS, { count: 'exact' })

    if (search && search.trim()) {
      const term = search.trim().replace(/[%_]/g, (m) => `\\${m}`)
      query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%`)
    }

    query = query.order(sortBy, { ascending: sortDir === 'asc' }).range(from, to)

    const { data, error, count } = await query
    if (error) throw error

    const base = (data as UserRow[]).map(mapUserRow)
    const rows = await attachCounts(base)

    return { rows, totalCount: count ?? 0 }
  },

  async getUserDetail(id: string): Promise<UserDetail> {
    const [userRes, membershipsRes, matchesRes, tokensRes, achievementsRes] = await Promise.all([
      supabase.from('users').select(USER_COLUMNS).eq('id', id).single(),
      supabase
        .from('group_members')
        .select('group_id, role, joined_at, groups(name)')
        .eq('user_id', id),
      supabase
        .from('matches')
        .select(
          'id, created_at, status, winner_id, loser_id, winner_score, loser_score, winner:users!matches_winner_fkey(name), loser:users!matches_loser_fkey(name)',
        )
        .or(`winner_id.eq.${id},loser_id.eq.${id}`)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('user_tokens')
        .select('id, device_type, last_active, created_at')
        .eq('user_id', id),
      supabase
        .from('user_achievements')
        .select('id, achievement_id, group_id, awarded_at, achievements(title)')
        .eq('user_id', id),
    ])

    if (userRes.error) throw userRes.error
    if (membershipsRes.error) throw membershipsRes.error
    if (matchesRes.error) throw matchesRes.error
    if (tokensRes.error) throw tokensRes.error
    if (achievementsRes.error) throw achievementsRes.error

    const base = mapUserRow(userRes.data as UserRow)

    const groups: UserGroupMembership[] = membershipsRes.data.map((row) => ({
      groupId: row.group_id,
      groupName: (row.groups as { name: string } | null)?.name ?? 'Unknown group',
      role: row.role,
      joinedAt: row.joined_at,
    }))

    const matches: UserMatchSummary[] = matchesRes.data.map((row) => {
      const isWin = row.winner_id === id
      const opponentName = isWin
        ? ((row.loser as { name: string } | null)?.name ?? 'Unknown')
        : ((row.winner as { name: string } | null)?.name ?? 'Unknown')
      return {
        id: row.id,
        opponentId: isWin ? row.loser_id : row.winner_id,
        opponentName,
        isWin,
        myScore: isWin ? row.winner_score : row.loser_score,
        opponentScore: isWin ? row.loser_score : row.winner_score,
        status: row.status,
        createdAt: row.created_at,
      }
    })

    const tokens = tokensRes.data.map((row) => ({
      id: row.id,
      deviceType: row.device_type,
      lastActive: row.last_active,
      createdAt: row.created_at,
    }))

    const achievements = achievementsRes.data.map((row) => ({
      id: row.id,
      achievementId: row.achievement_id,
      title: (row.achievements as { title: string } | null)?.title ?? 'Unknown achievement',
      groupId: row.group_id,
      awardedAt: row.awarded_at,
    }))

    const wins = matches.filter((m) => m.isWin).length
    const losses = matches.length - wins

    return {
      ...base,
      groupCount: groups.length,
      matchCount: matches.length,
      wins,
      losses,
      groups,
      matches,
      tokens,
      achievements,
    }
  },

  async updateUserProfile(
    id: string,
    patch: { name: string; phoneNumber: string | null; age: number | null },
  ): Promise<void> {
    const { error } = await supabase
      .from('users')
      .update({ name: patch.name, phone_number: patch.phoneNumber, age: patch.age })
      .eq('id', id)
    if (error) throw error
  },

  async removeFromGroup(userId: string, groupId: string): Promise<void> {
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('user_id', userId)
      .eq('group_id', groupId)
    if (error) throw error
  },
}
