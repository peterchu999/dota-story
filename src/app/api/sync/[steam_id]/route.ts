import { NextResponse } from 'next/server'
import {
  fetchPlayerProfile,
  fetchPlayerMatches,
  fetchMatchDetailsInBatches,
  fetchPlayerPeers,
} from '@/lib/opendota'
import { createServerSupabaseClient } from '@/lib/supabase'
import { processBadges } from '@/lib/badgeEngine'
import { generateTimeline } from '@/lib/timelineGenerator'
import type { Match } from '@/types'

// Allow up to 60s on Vercel Hobby tier
export const maxDuration = 60

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ steam_id: string }> }
) {
  const { steam_id } = await params
  const db = createServerSupabaseClient()

  try {
    // 1. Player profile
    const profile = await fetchPlayerProfile(steam_id)

    // 2. Upsert user row
    const { data: user, error: userErr } = await db
      .from('users')
      .upsert(
        {
          steam_id,
          display_name: profile.display_name,
          avatar_url: profile.avatar_url,
          last_synced_at: new Date().toISOString(),
        },
        { onConflict: 'steam_id' }
      )
      .select()
      .single()

    if (userErr) throw new Error(`User upsert failed: ${userErr.message}`)

    // 3. Match list (kills/deaths/assists are in the list — no detail needed for those)
    const rawMatches = await fetchPlayerMatches(steam_id, 100)

    // 4. Enrich top 15 matches with detail data (multi_kills, wards, accurate GPM)
    const detailMap = await fetchMatchDetailsInBatches(
      rawMatches.map((m: { match_id: number; player_slot: number }) => ({
        match_id: m.match_id,
        player_slot: m.player_slot,
      })),
      15
    )

    // 5. Peers for ride_or_die badge
    const peers = await fetchPlayerPeers(steam_id)

    // 6. Build match objects
    const matches: Match[] = rawMatches.map((m: {
      match_id: number
      player_slot: number
      radiant_win: boolean
      hero_id: number
      hero_name: string
      kills: number
      deaths: number
      assists: number
      duration: number
      start_time: number
      gold_per_min?: number
    }) => {
      const detail = detailMap[m.match_id]
      return {
        user_id: user.id,
        match_id: m.match_id,
        hero_id: m.hero_id,
        hero_name: m.hero_name,
        kills: m.kills,
        deaths: m.deaths,
        assists: m.assists,
        gpm: detail?.gpm ?? m.gold_per_min ?? 0,
        result: m.radiant_win === (m.player_slot < 128),
        duration: m.duration,
        multi_kills: detail?.multi_kills ?? 0,
        observer_wards: detail?.observer_wards ?? 0,
        played_at: new Date(m.start_time * 1000).toISOString(),
        raw_data: m as unknown as Record<string, unknown>,
      }
    })

    // 7. Insert only new matches (skip duplicates via UNIQUE constraint)
    const { data: existingRows } = await db
      .from('matches')
      .select('match_id')
      .eq('user_id', user.id)

    const knownIds = new Set((existingRows ?? []).map((r: { match_id: number }) => r.match_id))
    const newMatches = matches.filter(m => !knownIds.has(m.match_id))

    if (newMatches.length > 0) {
      await db.from('matches').insert(newMatches)
    }

    // 8. Badge processing
    const { data: existingBadges } = await db
      .from('badges')
      .select('*')
      .eq('user_id', user.id)

    const newBadges = processBadges(matches, existingBadges ?? [], peers)
    if (newBadges.length > 0) {
      await db.from('badges').insert(newBadges.map(b => ({ ...b, user_id: user.id })))
    }

    // 9. Timeline generation
    const { data: existingTimeline } = await db
      .from('timeline_entries')
      .select('*')
      .eq('user_id', user.id)

    const newTimeline = generateTimeline(matches, existingTimeline ?? [])
    if (newTimeline.length > 0) {
      await db.from('timeline_entries').insert(newTimeline.map(e => ({ ...e, user_id: user.id })))
    }

    return NextResponse.json({
      success: true,
      user,
      matches_added: newMatches.length,
      badges_added: newBadges.length,
      timeline_added: newTimeline.length,
    })
  } catch (err) {
    console.error('[sync]', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Sync failed' },
      { status: 500 }
    )
  }
}

// Quick status check — used before deciding whether to trigger a sync
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ steam_id: string }> }
) {
  const { steam_id } = await params
  const db = createServerSupabaseClient()
  const { data: user } = await db
    .from('users')
    .select('id, steam_id, display_name, avatar_url, last_synced_at, created_at')
    .eq('steam_id', steam_id)
    .single()

  return NextResponse.json({ user: user ?? null })
}
