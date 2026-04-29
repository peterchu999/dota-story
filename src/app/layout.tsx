import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DOTAROLL — Your Dota life, told as a story',
  description:
    'A personal Dota 2 memory and achievement tracker. Your career as a living timeline — badges, milestones, and shareable cards.',
  openGraph: {
    title: 'DOTAROLL',
    description: 'Your Dota life, told as a story.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
