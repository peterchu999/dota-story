'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Match, Badge, TimelineEntry, User } from '@/types'
import ProfileHeader from './ProfileHeader'
import BadgeShelf from './BadgeShelf'
import TimelineFeed from './TimelineFeed'
import BadgeModal from './BadgeModal'
import CardGeneratorModal from './CardGeneratorModal'
import { useStore } from '@/store/useStore'

type Props = {
  steamId: string
  initialUser: User | null
  initialMatches: Match[]
  initialBadges: Badge[]
  initialTimeline: TimelineEntry[]
}

const ONE_HOUR = 60 * 60 * 1000

export default function Dashboard({
  steamId,
  initialUser,
  initialMatches,
  initialBadges,
  initialTimeline,
}: Props) {
  const [user, setUser] = useState<User | null>(initialUser)
  const [matches, setMatches] = useState<Match[]>(initialMatches)
  const [badges, setBadges] = useState<Badge[]>(initialBadges)
  const [timeline, setTimeline] = useState<TimelineEntry[]>(initialTimeline)

  const { syncState, syncMessage, setSyncState, selectedBadge, setSelectedBadge, cardEntry, setCardEntry } = useStore()

  const needsSync =
    !user ||
    !user.last_synced_at ||
    Date.now() - new Date(user.last_synced_at).getTime() > ONE_HOUR

  const triggerSync = async () => {
    setSyncState('syncing', 'Fetching your match history from OpenDota...')
    try {
      const res = await fetch(`/api/sync/${steamId}`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Sync failed')

      setSyncState('done', `Synced! +${data.matches_added} matches, +${data.badges_added} badges`)

      // Re-fetch fresh data from Supabase via page reload (simplest approach)
      window.location.reload()
    } catch (err) {
      setSyncState('error', err instanceof Error ? err.message : 'Unknown error')
    }
  }

  useEffect(() => {
    if (needsSync && syncState === 'idle') {
      triggerSync()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const wins = matches.filter(m => m.result).length
  const winRate = matches.length > 0 ? Math.round((wins / matches.length) * 100) : 0

  const heroCounts = matches.reduce((acc, m) => {
    acc[m.hero_name] = (acc[m.hero_name] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)
  const mostPlayedHero = Object.entries(heroCounts).sort(([, a], [, b]) => b - a)[0]?.[0] ?? '—'

  return (
    <div className="min-h-screen bg-dota-bg text-dota-text">
      {/* Sync status bar */}
      {syncState === 'syncing' && (
        <div className="sticky top-0 z-50 bg-dota-red text-white text-center py-2 text-sm animate-pulse">
          {syncMessage || 'Syncing your matches…'}
        </div>
      )}
      {syncState === 'error' && (
        <div className="sticky top-0 z-50 bg-red-900 text-white text-center py-2 text-sm">
          {syncMessage} —{' '}
          <button className="underline" onClick={triggerSync}>retry</button>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-12">
        {/* Profile */}
        <ProfileHeader
          user={user}
          totalGames={matches.length}
          winRate={winRate}
          mostPlayedHero={mostPlayedHero}
          onSync={triggerSync}
          isSyncing={syncState === 'syncing'}
        />

        {/* Nav links */}
        <nav className="flex gap-4 text-sm text-dota-muted border-b border-dota-border pb-4">
          {(['badges', 'timeline', 'wrapped', 'legacy'] as const).map(page => (
            <Link
              key={page}
              href={`/${steamId}/${page}`}
              className="hover:text-dota-text transition-colors capitalize"
            >
              {page === 'wrapped' ? 'Monthly Wrapped' : page === 'legacy' ? 'My Legacy' : page.charAt(0).toUpperCase() + page.slice(1)}
            </Link>
          ))}
        </nav>

        {/* Badge shelf */}
        <section>
          <h2 className="text-2xl font-display text-dota-gold mb-4 tracking-widest">BADGE SHELF</h2>
          {syncState === 'syncing' && badges.length === 0 ? (
            <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="aspect-square bg-dota-surface rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <BadgeShelf badges={badges} onSelect={setSelectedBadge} />
          )}
        </section>

        {/* Timeline */}
        <section>
          <h2 className="text-2xl font-display text-dota-gold mb-4 tracking-widest">TIMELINE</h2>
          {syncState === 'syncing' && timeline.length === 0 ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-dota-surface rounded-xl animate-pulse" />
              ))}
            </div>
          ) : timeline.length === 0 ? (
            <p className="text-dota-muted">No timeline entries yet — sync your matches to get started.</p>
          ) : (
            <TimelineFeed timeline={timeline} onShare={setCardEntry} />
          )}
        </section>
      </div>

      {/* Modals */}
      {selectedBadge && <BadgeModal badge={selectedBadge} onClose={() => setSelectedBadge(null)} />}
      {cardEntry && user && (
        <CardGeneratorModal
          entry={cardEntry}
          playerName={user.display_name ?? steamId}
          onClose={() => setCardEntry(null)}
        />
      )}
    </div>
  )
}
