import type { TimelineEntry } from '@/types'
import { getHeroImageUrl } from '@/lib/opendota'

type Props = {
  entry: TimelineEntry
  playerName: string
}

export default function MonthlyWrappedCard({ entry, playerName }: Props) {
  const meta = entry.metadata as {
    games?: number
    wins?: number
    win_rate?: number
    most_played_hero?: string
  }

  return (
    <div
      className="relative w-full bg-dota-bg rounded-2xl overflow-hidden flex flex-col justify-between p-8"
      style={{ aspectRatio: '1/1', border: '2px solid #c084fc33' }}
    >
      {/* Backdrop hero */}
      {meta.most_played_hero && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getHeroImageUrl(meta.most_played_hero)}
          alt=""
          className="absolute right-0 top-0 h-full object-cover opacity-10 pointer-events-none"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-dota-bg via-dota-bg/80 to-transparent pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full justify-between">
        {/* Header */}
        <div>
          <p className="text-xs uppercase tracking-widest text-purple-400 mb-2">Monthly Wrapped</p>
          <h2 className="font-display text-5xl text-dota-text tracking-wider">{entry.title}</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <BigStat label="Games" value={String(meta.games ?? 0)} />
          <BigStat
            label="Win Rate"
            value={`${meta.win_rate ?? 0}%`}
            color={(meta.win_rate ?? 0) >= 50 ? '#4ade80' : '#f87171'}
          />
          <div className="flex flex-col">
            <p className="text-dota-muted text-xs uppercase tracking-widest">Top Hero</p>
            {meta.most_played_hero && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={getHeroImageUrl(meta.most_played_hero)}
                alt={meta.most_played_hero}
                className="h-10 mt-1 rounded"
              />
            )}
            <p className="text-dota-text text-sm mt-1">{meta.most_played_hero}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between text-sm text-dota-muted">
          <span>{playerName}</span>
          <span className="text-dota-red font-bold">dotaroll.gg</span>
        </div>
      </div>
    </div>
  )
}

function BigStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <p className="text-dota-muted text-xs uppercase tracking-widest">{label}</p>
      <p className="font-display text-4xl mt-1" style={color ? { color } : {}}>
        {value}
      </p>
    </div>
  )
}
