import { createServerSupabaseClient } from '@/lib/supabase'
import Dashboard from '@/components/Dashboard'
import type { Match, Badge, TimelineEntry, User } from '@/types'

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ steam_id: string }>
}) {
  const { steam_id } = await params
  const db = createServerSupabaseClient()

  const { data: user } = await db
    .from('users')
    .select('*')
    .eq('steam_id', steam_id)
    .single()

  let matches: Match[] = []
  let badges: Badge[] = []
  let timeline: TimelineEntry[] = []

  if (user) {
    const [mRes, bRes, tRes] = await Promise.all([
      db
        .from('matches')
        .select('*')
        .eq('user_id', user.id)
        .order('played_at', { ascending: false })
        .limit(500),
      db.from('badges').select('*').eq('user_id', user.id),
      db
        .from('timeline_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ])
    matches = (mRes.data ?? []) as Match[]
    badges = (bRes.data ?? []) as Badge[]
    timeline = (tRes.data ?? []) as TimelineEntry[]
  }

  return (
    <Dashboard
      steamId={steam_id}
      initialUser={user as User | null}
      initialMatches={matches}
      initialBadges={badges}
      initialTimeline={timeline}
    />
  )
}
