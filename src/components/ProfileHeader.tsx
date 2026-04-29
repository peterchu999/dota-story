'use client'
import type { User } from '@/types'

type Props = {
  user: User | null
  totalGames: number
  winRate: number
  mostPlayedHero: string
  onSync: () => void
  isSyncing: boolean
}

export default function ProfileHeader({ user, totalGames, winRate, mostPlayedHero, onSync, isSyncing }: Props) {
  const lastSynced = user?.last_synced_at
    ? new Date(user.last_synced_at).toLocaleString()
    : 'Never'

  return (
    <div className="flex flex-col md:flex-row items-center md:items-start gap-6 bg-dota-surface border border-dota-border rounded-2xl p-6">
      {/* Avatar */}
      <div className="relative shrink-0">
        {user?.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatar_url}
            alt={user.display_name ?? 'Player'}
            className="w-24 h-24 rounded-full border-2 border-dota-red"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-dota-border flex items-center justify-center text-3xl">
            🎮
          </div>
        )}
      </div>

      {/* Name + stats */}
      <div className="flex-1 text-center md:text-left">
        <h1 className="text-3xl font-display tracking-wider text-dota-text">
          {user?.display_name ?? 'Loading...'}
        </h1>
        <p className="text-dota-muted text-sm mt-1">
          Steam ID: {user?.steam_id ?? '—'}
        </p>

        <div className="flex flex-wrap justify-center md:justify-start gap-6 mt-4">
          <Stat label="Total Games" value={String(totalGames)} />
          <Stat label="Win Rate" value={`${winRate}%`} color={winRate >= 50 ? '#4ade80' : '#f87171'} />
          <Stat label="Most Played" value={mostPlayedHero} />
        </div>
      </div>

      {/* Sync */}
      <div className="flex flex-col items-center gap-2 shrink-0">
        <button
          onClick={onSync}
          disabled={isSyncing}
          className="bg-dota-red hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-display tracking-widest px-5 py-2 rounded-lg text-sm transition-colors"
        >
          {isSyncing ? '⟳ SYNCING...' : '⟳ SYNC NOW'}
        </button>
        <span className="text-dota-muted text-xs">Last synced: {lastSynced}</span>
      </div>
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="text-center md:text-left">
      <p className="text-dota-muted text-xs uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-display" style={color ? { color } : {}}>
        {value}
      </p>
    </div>
  )
}
