import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase'
import TimelineFeed from '@/components/TimelineFeed'
import type { TimelineEntry } from '@/types'

export default async function TimelinePage({ params }: { params: Promise<{ steam_id: string }> }) {
  const { steam_id } = await params
  const db = createServerSupabaseClient()
  const { data: user } = await db
    .from('users')
    .select('id')
    .eq('steam_id', steam_id)
    .single()

  const timeline: TimelineEntry[] = user
    ? ((
        await db
          .from('timeline_entries')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
      ).data ?? [])
    : []

  return (
    <div className="min-h-screen bg-dota-bg px-4 py-8 max-w-4xl mx-auto">
      <Link href={`/${steam_id}`} className="text-dota-muted hover:text-dota-text text-sm mb-6 inline-block">
        ← Back to dashboard
      </Link>
      <h1 className="text-4xl font-display text-dota-text mb-8">Full Timeline</h1>
      <TimelineFeed timeline={timeline} />
    </div>
  )
}
