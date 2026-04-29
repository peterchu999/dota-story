'use client'
import type { Badge } from '@/types'
import { BADGE_DEFINITIONS } from '@/lib/badges'

type Props = {
  badges: Badge[]
  onSelect?: (badge: Badge) => void
}

const TIER_COLORS = {
  bronze: { ring: '#cd7f32', bg: '#cd7f3215' },
  silver: { ring: '#c0c0c0', bg: '#c0c0c015' },
  gold: { ring: '#ffd700', bg: '#ffd70015' },
}

export default function BadgeShelf({ badges, onSelect }: Props) {
  // Index earned badges by badge_id → highest tier
  const TIER_ORDER = { bronze: 1, silver: 2, gold: 3 }
  const earned = badges.reduce((acc, b) => {
    const current = acc[b.badge_id]
    if (!current || TIER_ORDER[b.tier] > TIER_ORDER[current.tier]) {
      acc[b.badge_id] = b
    }
    return acc
  }, {} as Record<string, Badge>)

  const earnedCount = Object.keys(earned).length
  const total = BADGE_DEFINITIONS.length

  return (
    <div>
      <p className="text-dota-muted text-sm mb-4">
        {earnedCount} / {total} badges collected
      </p>
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 gap-3">
        {BADGE_DEFINITIONS.map(def => {
          const badge = earned[def.badge_id]
          const colors = badge ? TIER_COLORS[badge.tier] : null

          return (
            <button
              key={def.badge_id}
              onClick={() => badge && onSelect?.(badge)}
              disabled={!badge}
              title={`${def.name}${badge ? ` (${badge.tier})` : ' — Locked'}`}
              className="aspect-square rounded-xl border flex flex-col items-center justify-center gap-1 transition-transform hover:scale-105 disabled:opacity-40 disabled:grayscale disabled:cursor-default"
              style={
                colors
                  ? { borderColor: colors.ring, backgroundColor: colors.bg }
                  : { borderColor: '#21262D', backgroundColor: '#161B22' }
              }
            >
              <span className="text-2xl">{def.icon}</span>
              {badge && (
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: TIER_COLORS[badge.tier].ring }}
                >
                  {badge.tier[0].toUpperCase()}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
