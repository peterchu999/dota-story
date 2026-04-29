import type { TimelineEntry } from '@/types'
import { getHeroImageUrl } from '@/lib/opendota'

type Props = {
  entry: TimelineEntry
  playerName: string
}

export default function MomentCard({ entry, playerName }: Props) {
  return (
    <div
      className="relative w-full bg-dota-bg overflow-hidden rounded-2xl flex flex-col justify-between"
      style={{ aspectRatio: '1/1' }}
    >
      {/* Faded hero backdrop */}
      {entry.hero_name && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getHeroImageUrl(entry.hero_name)}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
        />
      )}

      {/* Red gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-dota-bg via-dota-bg/60 to-transparent pointer-events-none" />

      <div className="relative z-10 p-8 flex flex-col h-full justify-between">
        {/* Top */}
        <div>
          <p className="text-dota-red font-display text-sm tracking-widest uppercase">DOTAROLL</p>
        </div>

        {/* Centre */}
        <div>
          {entry.hero_name && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getHeroImageUrl(entry.hero_name)}
              alt={entry.hero_name}
              className="h-16 mb-4 rounded"
            />
          )}
          <h2
            className="font-display text-5xl leading-none tracking-widest text-dota-text uppercase"
            style={{ textShadow: '0 0 30px #C23B2E66' }}
          >
            {entry.title}
          </h2>
          <p className="text-dota-muted text-lg mt-2">{entry.subtitle}</p>

          {/* Stats row */}
          {entry.metadata && (
            <div className="flex gap-6 mt-4">
              {entry.metadata.kills !== undefined && (
                <Stat label="K/D/A" value={`${entry.metadata.kills}/${entry.metadata.deaths}/${entry.metadata.assists}`} />
              )}
              {entry.metadata.gpm !== undefined && (
                <Stat label="GPM" value={String(entry.metadata.gpm)} />
              )}
              {entry.metadata.duration_mins !== undefined && (
                <Stat label="Duration" value={`${entry.metadata.duration_mins}m`} />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center text-dota-muted text-sm">
          <span>{playerName}</span>
          <span className="text-dota-red font-bold">dotaroll.gg</span>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-dota-muted text-xs uppercase tracking-widest">{label}</p>
      <p className="text-dota-text font-mono text-lg font-bold">{value}</p>
    </div>
  )
}
