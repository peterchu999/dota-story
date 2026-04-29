import axios from 'axios'

const BASE_URL = 'https://api.opendota.com/api'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

type RawHero = { id: number; name: string; localized_name: string }
type RawMatch = {
  match_id: number
  player_slot: number
  radiant_win: boolean
  hero_id: number
  duration: number
  start_time: number
  kills: number
  deaths: number
  assists: number
  gold_per_min?: number
  leaver_status?: number
  party_size?: number
}
type RawPlayer = {
  player_slot: number
  account_id?: number
  hero_id: number
  kills: number
  deaths: number
  assists: number
  gold_per_min?: number
  obs_placed?: number
  kill_streaks?: Record<string, number>
  multi_kills?: Record<string, number>
}

// Hero name cache — populated on first call, reused after
let heroesCache: Record<number, string> = {}

async function getHeroesMap(): Promise<Record<number, string>> {
  if (Object.keys(heroesCache).length > 0) return heroesCache
  const { data } = await axios.get<RawHero[]>(`${BASE_URL}/heroes`)
  heroesCache = data.reduce((acc, h) => {
    acc[h.id] = h.name.replace('npc_dota_hero_', '')
    return acc
  }, {} as Record<number, string>)
  return heroesCache
}

export async function fetchPlayerProfile(steamId: string) {
  const { data } = await axios.get(`${BASE_URL}/players/${steamId}`)
  return {
    steam_id: steamId,
    display_name: data.profile?.personaname ?? 'Unknown Player',
    avatar_url: data.profile?.avatarfull ?? '',
    rank_tier: data.rank_tier ?? null,
    profile_url: data.profile?.profileurl ?? '',
  }
}

export async function fetchPlayerMatches(steamId: string, limit = 100) {
  const heroesMap = await getHeroesMap()
  const { data } = await axios.get<RawMatch[]>(
    `${BASE_URL}/players/${steamId}/matches?limit=${limit}&significant=1`
  )
  return data.map(m => ({
    ...m,
    hero_name: heroesMap[m.hero_id] ?? `hero_${m.hero_id}`,
  }))
}

export async function fetchMatchDetail(
  matchId: number,
  playerSlot: number
): Promise<{ multi_kills: number; observer_wards: number; gpm: number }> {
  const { data } = await axios.get<{ players: RawPlayer[] }>(`${BASE_URL}/matches/${matchId}`)
  const player = data.players?.find(p => p.player_slot === playerSlot)
  if (!player) return { multi_kills: 0, observer_wards: 0, gpm: 0 }

  let maxStreak = 0
  if (player.kill_streaks) {
    maxStreak = Math.max(maxStreak, ...Object.keys(player.kill_streaks).map(Number))
  }
  if (player.multi_kills) {
    maxStreak = Math.max(maxStreak, ...Object.keys(player.multi_kills).map(Number))
  }

  return {
    multi_kills: maxStreak,
    observer_wards: player.obs_placed ?? 0,
    gpm: player.gold_per_min ?? 0,
  }
}

export async function fetchPlayerPeers(steamId: string) {
  const { data } = await axios.get(`${BASE_URL}/players/${steamId}/peers`)
  return data
}

export async function fetchPlayerHeroes(steamId: string) {
  const { data } = await axios.get(`${BASE_URL}/players/${steamId}/heroes`)
  return data
}

export async function fetchMatchDetailsInBatches(
  matches: Array<{ match_id: number; player_slot: number }>,
  limit = 15
): Promise<Record<number, { multi_kills: number; observer_wards: number; gpm: number }>> {
  const results: Record<number, { multi_kills: number; observer_wards: number; gpm: number }> = {}
  const batch = matches.slice(0, limit)

  for (const m of batch) {
    try {
      results[m.match_id] = await fetchMatchDetail(m.match_id, m.player_slot)
    } catch {
      results[m.match_id] = { multi_kills: 0, observer_wards: 0, gpm: 0 }
    }
    await sleep(100)
  }

  return results
}

export const getHeroImageUrl = (heroName: string) =>
  `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/${heroName}.png`

export const getRankName = (rankTier: number | null): string => {
  if (!rankTier) return 'Unranked'
  const ranks = ['', 'Herald', 'Guardian', 'Crusader', 'Archon', 'Legend', 'Ancient', 'Divine', 'Immortal']
  const tier = Math.floor(rankTier / 10)
  const stars = rankTier % 10
  if (tier >= 8) return 'Immortal'
  return `${ranks[tier] ?? 'Unknown'} ${stars}`
}
