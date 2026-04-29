'use client'
import type { Badge } from '@/types'
import { BADGE_MAP } from '@/lib/badges'

type Props = {
  badge: Badge
  onClose: () => void
}

const TIER_COLORS = { bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffd700' }

export default function BadgeModal({ badge, onClose }: Props) {
  const def = BADGE_MAP[badge.badge_id]
  if (!def) return null

  const color = TIER_COLORS[badge.tier]
  const unlocked = badge.unlocked_at
    ? new Date(badge.unlocked_at).toLocaleDateString()
    : 'Unknown'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-dota-surface border rounded-2xl p-8 max-w-sm w-full text-center animate-slide-up"
        style={{ borderColor: color }}
        onClick={e => e.stopPropagation()}
      >
        <div className="text-6xl mb-4">{def.icon}</div>
        <h2 className="text-2xl font-display tracking-widest" style={{ color }}>
          {def.name}
        </h2>
        <p className="text-xs uppercase tracking-widest mt-1 mb-4" style={{ color }}>
          {badge.tier}
        </p>
        <p className="text-dota-muted text-sm mb-6">{def.description}</p>
        <div className="bg-dota-bg rounded-xl p-4 text-sm space-y-1">
          <div className="flex justify-between">
            <span className="text-dota-muted">Unlocked</span>
            <span className="text-dota-text">{unlocked}</span>
          </div>
          {badge.match_id && (
            <div className="flex justify-between">
              <span className="text-dota-muted">Match</span>
              <a
                href={`https://www.opendota.com/matches/${badge.match_id}`}
                target="_blank"
                rel="noreferrer"
                className="text-dota-red hover:underline"
              >
                #{badge.match_id}
              </a>
            </div>
          )}
        </div>
        <button
          onClick={onClose}
          className="mt-6 text-dota-muted hover:text-dota-text text-sm transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  )
}
