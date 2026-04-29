import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase'
import BadgeShelf from '@/components/BadgeShelf'
import type { Badge } from '@/types'

export default async function BadgesPage({ params }: { params: Promise<{ steam_id: string }> }) {
  const { steam_id } = await params
  const db = createServerSupabaseClient()
  const { data: user } = await db
    .from('users')
    .select('id, display_name')
    .eq('steam_id', steam_id)
    .single()

  const badges: Badge[] = user
    ? ((await db.from('badges').select('*').eq('user_id', user.id)).data ?? [])
    : []

  return (
    <div className="min-h-screen bg-dota-bg px-4 py-8 max-w-6xl mx-auto">
      <Link href={`/${steam_id}`} className="text-dota-muted hover:text-dota-text text-sm mb-6 inline-block">
        ← Back to dashboard
      </Link>
      <h1 className="text-4xl font-display text-dota-text mb-8">Badge Shelf</h1>
      <BadgeShelf badges={badges} />
    </div>
  )
}
