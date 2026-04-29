export type Match = {
  id?: string
  user_id?: string
  match_id: number
  hero_id: number
  hero_name: string
  kills: number
  deaths: number
  assists: number
  gpm: number
  result: boolean
  duration: number
  multi_kills: number
  observer_wards: number
  played_at: string
  raw_data?: Record<string, unknown>
}

export type Badge = {
  id?: string
  user_id?: string
  badge_id: string
  tier: 'bronze' | 'silver' | 'gold'
  match_id?: number
  unlocked_at: string
}

export type TimelineEntry = {
  id?: string
  user_id?: string
  entry_type: 'milestone' | 'streak' | 'cursed' | 'personal_best' | 'monthly' | 'friend_moment'
  title: string
  subtitle: string
  match_id?: number
  hero_name?: string
  metadata: Record<string, unknown>
  created_at: string
}

export type User = {
  id: string
  steam_id: string
  display_name: string | null
  avatar_url: string | null
  last_synced_at: string | null
  created_at: string
}

export type PlayerProfile = {
  steam_id: string
  display_name: string
  avatar_url: string
  rank_tier: number | null
  profile_url: string
}

export type Peer = {
  account_id: number
  personaname: string
  with_games: number
  with_win: number
  avatar?: string
}

export type BadgeDefinition = {
  badge_id: string
  name: string
  description: string
  icon: string
  tiers: 'one-time' | { bronze: number; silver: number; gold: number }
}

export type SyncResult = {
  success: boolean
  user?: User
  matches_added?: number
  badges_added?: number
  timeline_added?: number
  error?: string
}

export type TimelineFilter = 'all' | 'milestone' | 'streak' | 'cursed' | 'personal_best' | 'monthly'
