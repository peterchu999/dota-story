import type { Match, TimelineEntry } from '@/types'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

// Pure function — idempotent, no side effects
export function generateTimeline(
  matches: Match[],
  existingEntries: TimelineEntry[]
): TimelineEntry[] {
  if (matches.length === 0) return []

  const existingMatchIds = new Set(existingEntries.map(e => e.match_id).filter(Boolean))
  const existingMonthKeys = new Set(
    existingEntries
      .filter(e => e.entry_type === 'monthly')
      .map(e => e.metadata?.month_key as string)
      .filter(Boolean)
  )

  const sorted = [...matches].sort(
    (a, b) => new Date(a.played_at).getTime() - new Date(b.played_at).getTime()
  )
  const entries: TimelineEntry[] = []

  const add = (entry: Omit<TimelineEntry, 'user_id' | 'id'>) => entries.push(entry)

  // ── Milestones ──────────────────────────────────────────────────────────────

  const firstWin = sorted.find(m => m.result)
  if (firstWin && !existingMatchIds.has(firstWin.match_id)) {
    add({
      entry_type: 'milestone',
      title: 'First Victory',
      subtitle: `Your journey begins — ${firstWin.hero_name}`,
      match_id: firstWin.match_id,
      hero_name: firstWin.hero_name,
      metadata: { kda: `${firstWin.kills}/${firstWin.deaths}/${firstWin.assists}` },
      created_at: firstWin.played_at,
    })
  }

  for (const n of [100, 500, 1000]) {
    if (sorted.length >= n) {
      const m = sorted[n - 1]
      if (!existingMatchIds.has(m.match_id)) {
        add({
          entry_type: 'milestone',
          title: `Game ${n}`,
          subtitle: `A legend in the making — ${m.hero_name}`,
          match_id: m.match_id,
          hero_name: m.hero_name,
          metadata: { game_number: n },
          created_at: m.played_at,
        })
      }
    }
  }

  const firstRampage = sorted.find(m => m.multi_kills >= 5)
  if (firstRampage && !existingMatchIds.has(firstRampage.match_id)) {
    add({
      entry_type: 'milestone',
      title: 'RAMPAGE!',
      subtitle: `First ever Rampage — ${firstRampage.hero_name}`,
      match_id: firstRampage.match_id,
      hero_name: firstRampage.hero_name,
      metadata: { kills: firstRampage.kills },
      created_at: firstRampage.played_at,
    })
  }

  const longestGame = [...sorted].sort((a, b) => b.duration - a.duration)[0]
  if (longestGame && !existingMatchIds.has(longestGame.match_id)) {
    const mins = Math.floor(longestGame.duration / 60)
    add({
      entry_type: 'milestone',
      title: 'The Longest Battle',
      subtitle: `${mins} minutes of pure chaos — ${longestGame.hero_name}`,
      match_id: longestGame.match_id,
      hero_name: longestGame.hero_name,
      metadata: { duration_mins: mins },
      created_at: longestGame.played_at,
    })
  }

  // ── Streaks ──────────────────────────────────────────────────────────────────

  let winStreak = 0
  let lossStreak = 0

  for (const m of sorted) {
    if (m.result) {
      winStreak++
      lossStreak = 0
      if ((winStreak === 5 || winStreak === 7 || winStreak === 10) && !existingMatchIds.has(m.match_id)) {
        const labels: Record<number, string> = { 5: 'On Fire', 7: 'Hot Streak', 10: 'Unstoppable Run' }
        add({
          entry_type: 'streak',
          title: labels[winStreak],
          subtitle: `${winStreak} wins in a row — ${m.hero_name}`,
          match_id: m.match_id,
          hero_name: m.hero_name,
          metadata: { streak_length: winStreak, streak_type: 'win' },
          created_at: m.played_at,
        })
      }
    } else {
      lossStreak++
      winStreak = 0
      if ((lossStreak === 5 || lossStreak === 7 || lossStreak === 9) && !existingMatchIds.has(m.match_id)) {
        const labels: Record<number, string> = {
          5: 'The Rough Patch',
          7: 'The Dark Days',
          9: 'The Great Slump',
        }
        add({
          entry_type: 'streak',
          title: labels[lossStreak],
          subtitle: `${lossStreak} losses in a row`,
          match_id: m.match_id,
          hero_name: m.hero_name,
          metadata: { streak_length: lossStreak, streak_type: 'loss' },
          created_at: m.played_at,
        })
      }
    }
  }

  // ── Cursed entries ───────────────────────────────────────────────────────────

  for (const m of sorted) {
    if (existingMatchIds.has(m.match_id)) continue
    if (m.deaths >= 20) {
      add({
        entry_type: 'cursed',
        title: 'The Sacrifice',
        subtitle: `${m.deaths} deaths on ${m.hero_name} — this is not a drill`,
        match_id: m.match_id,
        hero_name: m.hero_name,
        metadata: { kills: m.kills, deaths: m.deaths, assists: m.assists },
        created_at: m.played_at,
      })
    } else if (m.kills === 0 && m.deaths >= 10) {
      add({
        entry_type: 'cursed',
        title: 'The Void',
        subtitle: `0/${m.deaths}/${m.assists} on ${m.hero_name}`,
        match_id: m.match_id,
        hero_name: m.hero_name,
        metadata: { kills: m.kills, deaths: m.deaths, assists: m.assists },
        created_at: m.played_at,
      })
    }
  }

  // ── Personal bests ───────────────────────────────────────────────────────────

  const withGPM = sorted.filter(m => m.gpm > 0)
  if (withGPM.length > 0) {
    const best = withGPM.reduce((b, m) => (m.gpm > b.gpm ? m : b))
    if (!existingMatchIds.has(best.match_id)) {
      add({
        entry_type: 'personal_best',
        title: 'Gold Printer',
        subtitle: `Personal best — ${best.gpm} GPM on ${best.hero_name}`,
        match_id: best.match_id,
        hero_name: best.hero_name,
        metadata: { gpm: best.gpm },
        created_at: best.played_at,
      })
    }
  }

  const kda = (m: Match) =>
    m.deaths > 0 ? (m.kills + m.assists) / m.deaths : m.kills + m.assists + 1

  const bestKDA = sorted.reduce((b, m) => (kda(m) > kda(b) ? m : b), sorted[0])
  if (bestKDA && !existingMatchIds.has(bestKDA.match_id)) {
    const kdaStr =
      bestKDA.deaths > 0
        ? ((bestKDA.kills + bestKDA.assists) / bestKDA.deaths).toFixed(1)
        : '∞'
    add({
      entry_type: 'personal_best',
      title: 'Peak Performance',
      subtitle: `${bestKDA.kills}/${bestKDA.deaths}/${bestKDA.assists} (${kdaStr} KDA) on ${bestKDA.hero_name}`,
      match_id: bestKDA.match_id,
      hero_name: bestKDA.hero_name,
      metadata: { kills: bestKDA.kills, deaths: bestKDA.deaths, assists: bestKDA.assists, kda: kdaStr },
      created_at: bestKDA.played_at,
    })
  }

  const mostAssists = sorted.reduce((b, m) => (m.assists > b.assists ? m : b), sorted[0])
  if (mostAssists && mostAssists.assists > 20 && !existingMatchIds.has(mostAssists.match_id)) {
    add({
      entry_type: 'personal_best',
      title: 'The Architect',
      subtitle: `${mostAssists.assists} assists — ${mostAssists.hero_name} carried the team`,
      match_id: mostAssists.match_id,
      hero_name: mostAssists.hero_name,
      metadata: { assists: mostAssists.assists },
      created_at: mostAssists.played_at,
    })
  }

  // ── Monthly summaries ────────────────────────────────────────────────────────

  const byMonth = sorted.reduce((acc, m) => {
    const d = new Date(m.played_at)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    ;(acc[key] = acc[key] ?? []).push(m)
    return acc
  }, {} as Record<string, Match[]>)

  for (const [key, monthMatches] of Object.entries(byMonth)) {
    if (existingMonthKeys.has(key)) continue
    const [year, month] = key.split('-').map(Number)
    const wins = monthMatches.filter(m => m.result).length
    const wr = Math.round((wins / monthMatches.length) * 100)
    const heroCounts = monthMatches.reduce((acc, m) => {
      acc[m.hero_name] = (acc[m.hero_name] ?? 0) + 1
      return acc
    }, {} as Record<string, number>)
    const topHero = Object.entries(heroCounts).sort(([, a], [, b]) => b - a)[0]?.[0] ?? ''

    add({
      entry_type: 'monthly',
      title: `${MONTHS[month - 1]} ${year}`,
      subtitle: `${monthMatches.length} games · ${wr}% win rate · ${topHero}`,
      hero_name: topHero,
      metadata: {
        month_key: key,
        games: monthMatches.length,
        wins,
        win_rate: wr,
        most_played_hero: topHero,
        year,
        month,
      },
      created_at: new Date(year, month - 1, 28).toISOString(),
    })
  }

  return entries.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
}
