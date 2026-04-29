'use client'
import type { Match, Badge, User } from '@/types'
import { getHeroImageUrl } from '@/lib/opendota'
import { useRef, useState } from 'react'
import { exportCard } from '@/lib/cardExport'

type Props = {
  user: User
  matches: Match[]
  badges: Badge[]
}

export default function LegacyCard({ user, matches, badges }: Props) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [exporting, setExporting] = useState(false)

  const wins = matches.filter(m => m.result).length
  const wr = matches.length > 0 ? Math.round((wins / matches.length) * 100) : 0

  const firstGame = matches[0]
  const since = firstGame
    ? new Date(firstGame.played_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })
    : '—'

  const heroCounts = matches.reduce((acc, m) => {
    acc[m.hero_name] = (acc[m.hero_name] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)
  const topHeroes = Object.entries(heroCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)

  const handleExport = async (format: 'square' | 'vertical' | 'landscape') => {
    setExporting(true)
    try {
      await exportCard(cardRef as React.RefObject<HTMLDivElement>, format, `dotaroll-legacy-${format}.png`)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Card preview */}
      <div
        ref={cardRef}
        className="relative w-full max-w-lg mx-auto bg-dota-bg rounded-2xl overflow-hidden p-8 flex flex-col justify-between"
        style={{ aspectRatio: '1/1', border: '2px solid #ffd70033' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-dota-red/10 to-dota-gold/5 pointer-events-none" />

        <div className="relative z-10 flex flex-col h-full justify-between">
          {/* Header */}
          <div>
            <p className="text-dota-gold text-xs uppercase tracking-widest">YOUR DOTA LEGACY</p>
            <h2 className="font-display text-4xl text-dota-text mt-1">{user.display_name}</h2>
            <p className="text-dota-muted text-sm">Since {since}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Stat label="Total Games" value={String(matches.length)} />
            <Stat label="Win Rate" value={`${wr}%`} />
            <Stat label="Badges" value={String(badges.length)} />
          </div>

          {/* Top heroes */}
          <div>
            <p className="text-dota-muted text-xs uppercase tracking-widest mb-2">Top Heroes</p>
            <div className="flex gap-3">
              {topHeroes.map(([hero, count]) => (
                <div key={hero} className="flex flex-col items-center gap-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getHeroImageUrl(hero)}
                    alt={hero}
                    className="h-10 rounded"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                  <span className="text-dota-muted text-xs">{count}g</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between text-sm text-dota-muted">
            <span>{user.display_name}</span>
            <span className="text-dota-red font-bold">dotaroll.gg</span>
          </div>
        </div>
      </div>

      {/* Export buttons */}
      <div className="flex flex-wrap justify-center gap-3">
        {(['square', 'vertical', 'landscape'] as const).map(fmt => (
          <button
            key={fmt}
            onClick={() => handleExport(fmt)}
            disabled={exporting}
            className="bg-dota-surface border border-dota-border hover:border-dota-red text-dota-text px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            ⬇ {fmt.charAt(0).toUpperCase() + fmt.slice(1)}
          </button>
        ))}
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-dota-muted text-xs uppercase tracking-widest">{label}</p>
      <p className="font-display text-3xl text-dota-text">{value}</p>
    </div>
  )
}
