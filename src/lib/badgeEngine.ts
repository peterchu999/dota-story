import type { Match, Badge, Peer } from '@/types'

// Pure function — no side effects, safe to call multiple times with same input
export function processBadges(
  matches: Match[],
  existingBadges: Badge[],
  peers: Peer[]
): Badge[] {
  const newBadges: Badge[] = []
  // Key includes match_id for per-occurrence badges (dark_week)
  const existingKeys = new Set(existingBadges.map(b => `${b.badge_id}|${b.tier}|${b.match_id ?? ''}`))
  const addedKeys = new Set<string>()

  const add = (badge: Omit<Badge, 'unlocked_at'>) => {
    const key = `${badge.badge_id}|${badge.tier}|${badge.match_id ?? ''}`
    if (!existingKeys.has(key) && !addedKeys.has(key)) {
      addedKeys.add(key)
      newBadges.push({ ...badge, unlocked_at: new Date().toISOString() })
    }
  }

  // 1. first_rampage — any match with multi_kills >= 5
  const rampageMatches = matches.filter(m => m.multi_kills >= 5)
  if (rampageMatches.length > 0) {
    add({ badge_id: 'first_rampage', tier: 'bronze', match_id: rampageMatches[0].match_id })
  }

  // 2. feeding_gods — 20+ deaths in a single game
  const feedMatches = matches.filter(m => m.deaths >= 20)
  if (feedMatches.length >= 1) add({ badge_id: 'feeding_gods', tier: 'bronze', match_id: feedMatches[0].match_id })
  if (feedMatches.length >= 3) add({ badge_id: 'feeding_gods', tier: 'silver', match_id: feedMatches[2].match_id })
  if (feedMatches.length >= 5) add({ badge_id: 'feeding_gods', tier: 'gold', match_id: feedMatches[4].match_id })

  // 3. ghost_support — 0 kills, 0 deaths, 10+ assists
  const ghostMatches = matches.filter(m => m.kills === 0 && m.deaths === 0 && m.assists >= 10)
  if (ghostMatches.length >= 1) add({ badge_id: 'ghost_support', tier: 'bronze', match_id: ghostMatches[0].match_id })
  if (ghostMatches.length >= 3) add({ badge_id: 'ghost_support', tier: 'silver', match_id: ghostMatches[2].match_id })
  if (ghostMatches.length >= 5) add({ badge_id: 'ghost_support', tier: 'gold', match_id: ghostMatches[4].match_id })

  // 4. ward_daddy — 20+ observer wards placed
  const wardMatches = matches.filter(m => m.observer_wards >= 20)
  if (wardMatches.length >= 1) add({ badge_id: 'ward_daddy', tier: 'bronze', match_id: wardMatches[0].match_id })
  if (wardMatches.length >= 3) add({ badge_id: 'ward_daddy', tier: 'silver', match_id: wardMatches[2].match_id })
  if (wardMatches.length >= 5) add({ badge_id: 'ward_daddy', tier: 'gold', match_id: wardMatches[4].match_id })

  // 5. mastermind — won with kill deficit (kills+assists < deaths+5 as approximation)
  const mastermindMatches = matches.filter(m => m.result && (m.kills + m.assists) < (m.deaths + 5))
  if (mastermindMatches.length >= 1) add({ badge_id: 'mastermind', tier: 'bronze', match_id: mastermindMatches[0].match_id })
  if (mastermindMatches.length >= 3) add({ badge_id: 'mastermind', tier: 'silver', match_id: mastermindMatches[2].match_id })
  if (mastermindMatches.length >= 5) add({ badge_id: 'mastermind', tier: 'gold', match_id: mastermindMatches[4].match_id })

  // 6. ride_or_die — games with same peer
  if (peers.length > 0) {
    const maxPeerGames = Math.max(...peers.map(p => p.with_games))
    if (maxPeerGames >= 10) add({ badge_id: 'ride_or_die', tier: 'bronze' })
    if (maxPeerGames >= 25) add({ badge_id: 'ride_or_die', tier: 'silver' })
    if (maxPeerGames >= 50) add({ badge_id: 'ride_or_die', tier: 'gold' })
  }

  // 7. one_trick — games on single hero
  const heroCounts = matches.reduce((acc, m) => {
    acc[m.hero_name] = (acc[m.hero_name] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)
  const [topHero, topCount] = Object.entries(heroCounts).sort(([, a], [, b]) => b - a)[0] ?? ['', 0]
  const oneTrickMatch = matches.find(m => m.hero_name === topHero)
  if (topCount >= 50) add({ badge_id: 'one_trick', tier: 'bronze', match_id: oneTrickMatch?.match_id })
  if (topCount >= 100) add({ badge_id: 'one_trick', tier: 'silver', match_id: oneTrickMatch?.match_id })
  if (topCount >= 200) add({ badge_id: 'one_trick', tier: 'gold', match_id: oneTrickMatch?.match_id })

  // 8. veteran — total games
  if (matches.length >= 250) add({ badge_id: 'veteran', tier: 'bronze' })
  if (matches.length >= 500) add({ badge_id: 'veteran', tier: 'silver' })
  if (matches.length >= 1000) add({ badge_id: 'veteran', tier: 'gold' })

  // 9. dark_week — 7+ consecutive losses (one badge per unique streak)
  let lossStreak = 0
  let streakMatch: Match | null = null
  const sorted = [...matches].sort(
    (a, b) => new Date(a.played_at).getTime() - new Date(b.played_at).getTime()
  )
  for (const m of sorted) {
    if (!m.result) {
      lossStreak++
      if (lossStreak === 7) {
        streakMatch = m
        add({ badge_id: 'dark_week', tier: 'bronze', match_id: m.match_id })
      }
    } else {
      lossStreak = 0
      streakMatch = null
    }
  }
  void streakMatch // only used inside the loop above

  // 10. comeback_king — won while personal kills < deaths-3
  const comebackMatches = matches.filter(m => m.result && m.kills < m.deaths - 3)
  if (comebackMatches.length >= 1) add({ badge_id: 'comeback_king', tier: 'bronze', match_id: comebackMatches[0].match_id })
  if (comebackMatches.length >= 3) add({ badge_id: 'comeback_king', tier: 'silver', match_id: comebackMatches[2].match_id })
  if (comebackMatches.length >= 5) add({ badge_id: 'comeback_king', tier: 'gold', match_id: comebackMatches[4].match_id })

  return newBadges
}
