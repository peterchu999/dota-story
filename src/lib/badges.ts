import type { BadgeDefinition } from '@/types'

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    badge_id: 'first_rampage',
    name: 'Unstoppable',
    description: 'Achieve your first Rampage — 5 kills without dying.',
    icon: '🐉',
    tiers: 'one-time',
  },
  {
    badge_id: 'feeding_gods',
    name: 'Feeding the Gods',
    description: 'Die 20+ times in a single game.',
    icon: '💀',
    tiers: { bronze: 1, silver: 3, gold: 5 },
  },
  {
    badge_id: 'ghost_support',
    name: 'Ghost Support',
    description: '0 kills, 0 deaths, 10+ assists in one game.',
    icon: '👻',
    tiers: { bronze: 1, silver: 3, gold: 5 },
  },
  {
    badge_id: 'ward_daddy',
    name: 'Ward Daddy',
    description: 'Place 20+ observer wards in a single game.',
    icon: '🔮',
    tiers: { bronze: 1, silver: 3, gold: 5 },
  },
  {
    badge_id: 'mastermind',
    name: 'Mastermind',
    description: 'Win a game despite being in a severe kill deficit.',
    icon: '🧠',
    tiers: { bronze: 1, silver: 3, gold: 5 },
  },
  {
    badge_id: 'ride_or_die',
    name: 'Ride or Die',
    description: 'Play 10/25/50 games with the same friend.',
    icon: '🤝',
    tiers: { bronze: 10, silver: 25, gold: 50 },
  },
  {
    badge_id: 'one_trick',
    name: 'One Trick',
    description: 'Play 50/100/200 games on the same hero.',
    icon: '🎭',
    tiers: { bronze: 50, silver: 100, gold: 200 },
  },
  {
    badge_id: 'veteran',
    name: 'Veteran',
    description: 'Reach 250/500/1000 total games played.',
    icon: '🕰️',
    tiers: { bronze: 250, silver: 500, gold: 1000 },
  },
  {
    badge_id: 'dark_week',
    name: 'Dark Week',
    description: 'Suffer through a 7+ game loss streak.',
    icon: '🌑',
    tiers: 'one-time',
  },
  {
    badge_id: 'comeback_king',
    name: 'Comeback King',
    description: 'Win a game where you were significantly behind in kills.',
    icon: '👑',
    tiers: { bronze: 1, silver: 3, gold: 5 },
  },
]

export const BADGE_MAP = Object.fromEntries(BADGE_DEFINITIONS.map(b => [b.badge_id, b]))
