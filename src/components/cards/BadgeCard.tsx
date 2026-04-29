import type { Badge } from '@/types'
import { BADGE_MAP } from '@/lib/badges'

type Props = {
  badge: Badge
  playerName: string
}

const TIER_COLORS = { bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffd700' }

export default function BadgeCard({ badge, playerName }: Props) {
  const def = BADGE_MAP[badge.badge_id]
  const color = TIER_COLORS[badge.tier]
  const unlocked = badge.unlocked_at
    ? new Date(badge.unlocked_at).toLocaleDateString()
    : ''

  return (
    <div
      className="relative w-full bg-dota-bg rounded-2xl flex flex-col items-center justify-center text-center p-10"
      style={{ aspectRatio: '1/1', border: `2px solid ${color}22` }}
    >
      {/* Glow */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{ boxShadow: `inset 0 0 80px ${color}22` }}
      />

      <p className="text-xs uppercase tracking-widest text-dota-muted mb-6">NEW BADGE UNLOCKED</p>

      <span className="text-8xl mb-4">{def?.icon ?? '🏆'}</span>

      <h2 className="font-display text-4xl tracking-widest" style={{ color }}>
        {def?.name ?? badge.badge_id}
      </h2>

      <p className="text-xs uppercase tracking-widest mt-2 mb-4" style={{ color }}>
        {badge.tier}
      </p>

      <p className="text-dota-muted text-sm max-w-xs">{def?.description}</p>

      {unlocked && (
        <p className="text-dota-muted text-xs mt-4">Unlocked {unlocked}</p>
      )}

      {/* Footer */}
      <div className="absolute bottom-6 left-8 right-8 flex justify-between text-sm text-dota-muted">
        <span>{playerName}</span>
        <span className="text-dota-red font-bold">dotaroll.gg</span>
      </div>
    </div>
  )
}
