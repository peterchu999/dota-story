'use client'
import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

const TIPS = [
  'No login required — just your Steam ID.',
  'Your profile must have public match data enabled.',
  'First load fetches your last 100 matches.',
  'Return visits sync only new matches — instant.',
]

export default function LandingPage() {
  const router = useRouter()
  const [steamId, setSteamId] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = steamId.trim()
    if (!trimmed) { setError('Please enter a Steam ID.'); return }
    if (!/^\d{17}$/.test(trimmed)) {
      setError('Steam ID must be a 17-digit number (e.g. 76561198006172942).')
      return
    }
    setError('')
    router.push(`/${trimmed}`)
  }

  return (
    <main className="min-h-screen bg-dota-bg flex flex-col items-center justify-center px-4">
      {/* Hero */}
      <div className="text-center mb-12 animate-fade-in">
        <h1
          className="text-7xl md:text-9xl font-display tracking-widest text-dota-text"
          style={{ textShadow: '0 0 40px #C23B2E88' }}
        >
          DOTAROLL
        </h1>
        <p className="mt-4 text-dota-muted text-lg md:text-xl italic">
          Your Dota life, told as a story.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-md animate-slide-up">
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={steamId}
            onChange={e => { setSteamId(e.target.value); setError('') }}
            placeholder="Enter your Steam ID (17 digits)"
            className="w-full bg-dota-surface border border-dota-border rounded-lg px-4 py-3 text-dota-text placeholder-dota-muted focus:outline-none focus:border-dota-red transition-colors text-center text-lg"
          />
          {error && <p className="text-dota-red text-sm text-center">{error}</p>}
          <button
            type="submit"
            className="w-full bg-dota-red hover:bg-red-700 text-white font-display tracking-widest text-xl py-3 rounded-lg transition-colors"
          >
            SEE MY STORY
          </button>
          <p className="text-dota-muted text-xs text-center">
            Find your Steam ID at{' '}
            <span className="text-dota-text">steamidfinder.com</span>
          </p>
        </div>
      </form>

      {/* Feature previews */}
      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full animate-fade-in">
        {[
          {
            icon: '📜',
            title: 'Living Timeline',
            desc: 'Every streak, rampage, and dark week — written as chapters, not stats.',
          },
          {
            icon: '🏆',
            title: 'Badge Shelf',
            desc: 'Quirky achievements that unlock silently. Bronze to Gold. Collect them all.',
          },
          {
            icon: '🃏',
            title: 'Shareable Cards',
            desc: 'One tap to a beautiful PNG card. Post your story anywhere.',
          },
        ].map(f => (
          <div
            key={f.title}
            className="bg-dota-surface border border-dota-border rounded-xl p-6 text-center"
          >
            <div className="text-4xl mb-3">{f.icon}</div>
            <h3 className="text-dota-text font-bold text-lg mb-2">{f.title}</h3>
            <p className="text-dota-muted text-sm">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Tips */}
      <div className="mt-12 flex flex-wrap justify-center gap-3">
        {TIPS.map(t => (
          <span
            key={t}
            className="bg-dota-surface border border-dota-border rounded-full px-4 py-1 text-dota-muted text-xs"
          >
            {t}
          </span>
        ))}
      </div>

      <footer className="mt-16 text-dota-muted text-xs text-center">
        dotaroll.gg · powered by OpenDota
      </footer>
    </main>
  )
}
