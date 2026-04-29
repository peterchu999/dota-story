'use client'
import { useState } from 'react'
import type { TimelineEntry, TimelineFilter } from '@/types'
import { getHeroImageUrl } from '@/lib/opendota'

type Props = {
  timeline: TimelineEntry[]
  onShare?: (entry: TimelineEntry) => void
}

const FILTERS: { label: string; value: TimelineFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Milestones', value: 'milestone' },
  { label: 'Streaks', value: 'streak' },
  { label: 'Cursed', value: 'cursed' },
  { label: 'Personal Best', value: 'personal_best' },
  { label: 'Monthly', value: 'monthly' },
]

const ENTRY_ICONS: Record<TimelineEntry['entry_type'], string> = {
  milestone: '🏆',
  streak: '⚡',
  cursed: '💀',
  personal_best: '📈',
  monthly: '📅',
  friend_moment: '🤝',
}

const ENTRY_COLORS: Record<TimelineEntry['entry_type'], string> = {
  milestone: '#ffd700',
  streak: '#60a5fa',
  cursed: '#f87171',
  personal_best: '#4ade80',
  monthly: '#c084fc',
  friend_moment: '#fb923c',
}

export default function TimelineFeed({ timeline, onShare }: Props) {
  const [filter, setFilter] = useState<TimelineFilter>('all')

  const filtered =
    filter === 'all' ? timeline : timeline.filter(e => e.entry_type === filter)

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              filter === f.value
                ? 'bg-dota-red border-dota-red text-white'
                : 'border-dota-border text-dota-muted hover:text-dota-text hover:border-dota-muted'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Entries */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <p className="text-dota-muted text-center py-12">No entries found.</p>
        )}
        {filtered.map((entry, i) => (
          <TimelineCard key={entry.id ?? i} entry={entry} onShare={onShare} />
        ))}
      </div>
    </div>
  )
}

function TimelineCard({ entry, onShare }: { entry: TimelineEntry; onShare?: (e: TimelineEntry) => void }) {
  const color = ENTRY_COLORS[entry.entry_type]
  const icon = ENTRY_ICONS[entry.entry_type]
  const date = new Date(entry.created_at).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <div
      className="flex items-center gap-4 bg-dota-surface border border-dota-border rounded-xl px-5 py-4 hover:border-opacity-60 transition-all animate-slide-up"
      style={{ borderLeftColor: color, borderLeftWidth: 3 }}
    >
      {/* Hero image */}
      {entry.hero_name && entry.entry_type !== 'monthly' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getHeroImageUrl(entry.hero_name)}
          alt={entry.hero_name}
          className="w-14 h-8 object-cover rounded shrink-0 opacity-90"
          onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
        />
      ) : (
        <div className="text-2xl shrink-0 w-14 text-center">{icon}</div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm">{icon}</span>
          <h3
            className="font-display tracking-wide text-lg leading-tight truncate"
            style={{ color }}
          >
            {entry.title}
          </h3>
        </div>
        <p className="text-dota-muted text-sm truncate">{entry.subtitle}</p>
      </div>

      {/* Date + share */}
      <div className="flex flex-col items-end gap-2 shrink-0">
        <span className="text-dota-muted text-xs">{date}</span>
        {onShare && (
          <button
            onClick={() => onShare(entry)}
            className="text-xs text-dota-muted hover:text-dota-red transition-colors"
            title="Generate share card"
          >
            Share ↗
          </button>
        )}
      </div>
    </div>
  )
}
