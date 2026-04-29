import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase'
import MonthlyWrappedCard from '@/components/cards/MonthlyWrappedCard'
import type { TimelineEntry, User } from '@/types'

export default async function WrappedPage({ params }: { params: Promise<{ steam_id: string }> }) {
  const { steam_id } = await params
  const db = createServerSupabaseClient()
  const { data: user } = await db
    .from('users')
    .select('*')
    .eq('steam_id', steam_id)
    .single()

  const monthly: TimelineEntry[] = user
    ? ((
        await db
          .from('timeline_entries')
          .select('*')
          .eq('user_id', user.id)
          .eq('entry_type', 'monthly')
          .order('created_at', { ascending: false })
      ).data ?? [])
    : []

  return (
    <div className="min-h-screen bg-dota-bg px-4 py-8 max-w-4xl mx-auto">
      <Link href={`/${steam_id}`} className="text-dota-muted hover:text-dota-text text-sm mb-6 inline-block">
        ← Back to dashboard
      </Link>
      <h1 className="text-4xl font-display text-dota-text mb-8">Monthly Wrapped</h1>
      {monthly.length === 0 ? (
        <p className="text-dota-muted">No monthly data yet — sync your matches first.</p>
      ) : (
        <div className="grid gap-6">
          {monthly.map(entry => (
            <MonthlyWrappedCard key={entry.id} entry={entry} playerName={(user as User | null)?.display_name ?? 'Player'} />
          ))}
        </div>
      )}
    </div>
  )
}
