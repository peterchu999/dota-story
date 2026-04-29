import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase'
import LegacyCard from '@/components/cards/LegacyCard'
import type { Match, Badge } from '@/types'

export default async function LegacyPage({ params }: { params: Promise<{ steam_id: string }> }) {
  const { steam_id } = await params
  const db = createServerSupabaseClient()
  const { data: user } = await db
    .from('users')
    .select('*')
    .eq('steam_id', steam_id)
    .single()

  const [matchesRes, badgesRes] = await Promise.all([
    user
      ? db.from('matches').select('*').eq('user_id', user.id).order('played_at', { ascending: true })
      : Promise.resolve({ data: [] }),
    user
      ? db.from('badges').select('*').eq('user_id', user.id)
      : Promise.resolve({ data: [] }),
  ])

  const matches: Match[] = (matchesRes.data ?? []) as Match[]
  const badges: Badge[] = (badgesRes.data ?? []) as Badge[]

  return (
    <div className="min-h-screen bg-dota-bg px-4 py-8 max-w-4xl mx-auto">
      <Link href={`/${steam_id}`} className="text-dota-muted hover:text-dota-text text-sm mb-6 inline-block">
        ← Back to dashboard
      </Link>
      <h1 className="text-4xl font-display text-dota-text mb-8">Your Legacy</h1>
      {!user ? (
        <p className="text-dota-muted">No data found — sync your matches first.</p>
      ) : (
        <LegacyCard user={user} matches={matches} badges={badges} />
      )}
    </div>
  )
}
