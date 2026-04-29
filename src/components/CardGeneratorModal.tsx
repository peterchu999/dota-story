'use client'
import { useRef, useState } from 'react'
import type { TimelineEntry } from '@/types'
import MomentCard from './cards/MomentCard'
import { exportCard, copyCardToClipboard } from '@/lib/cardExport'

type Props = {
  entry: TimelineEntry
  playerName: string
  onClose: () => void
}

type Format = 'square' | 'vertical' | 'landscape'

export default function CardGeneratorModal({ entry, playerName, onClose }: Props) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    try { await fn() } finally { setBusy(false) }
  }

  const download = (fmt: Format) =>
    run(() => exportCard(cardRef as React.RefObject<HTMLDivElement>, fmt))

  const copy = () =>
    run(async () => {
      await copyCardToClipboard(cardRef as React.RefObject<HTMLDivElement>)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-dota-surface border border-dota-border rounded-2xl p-6 max-w-lg w-full animate-slide-up max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-display text-xl tracking-wider text-dota-text">Share This Moment</h2>
          <button onClick={onClose} className="text-dota-muted hover:text-dota-text text-xl">×</button>
        </div>

        {/* Card preview */}
        <div ref={cardRef} className="rounded-xl overflow-hidden">
          <MomentCard entry={entry} playerName={playerName} />
        </div>

        {/* Export buttons */}
        <div className="mt-4 space-y-2">
          <div className="grid grid-cols-3 gap-2">
            <ExportBtn label="⬇ Square" sublabel="1080×1080" onClick={() => download('square')} disabled={busy} />
            <ExportBtn label="⬇ Story" sublabel="1080×1920" onClick={() => download('vertical')} disabled={busy} />
            <ExportBtn label="⬇ Wallpaper" sublabel="1920×1080" onClick={() => download('landscape')} disabled={busy} />
          </div>
          <button
            onClick={copy}
            disabled={busy}
            className="w-full bg-dota-bg border border-dota-border hover:border-dota-red text-dota-text py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {copied ? '✓ Copied!' : '📋 Copy Image'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ExportBtn({
  label,
  sublabel,
  onClick,
  disabled,
}: {
  label: string
  sublabel: string
  onClick: () => void
  disabled: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center bg-dota-bg border border-dota-border hover:border-dota-red text-dota-text py-3 rounded-lg text-xs transition-colors disabled:opacity-50"
    >
      <span className="font-medium">{label}</span>
      <span className="text-dota-muted text-xs">{sublabel}</span>
    </button>
  )
}
