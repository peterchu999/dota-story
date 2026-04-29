-- Run this in your Supabase SQL editor at app.supabase.com

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  steam_id text UNIQUE NOT NULL,
  display_name text,
  avatar_url text,
  last_synced_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  match_id bigint NOT NULL,
  hero_id int,
  hero_name text,
  kills int DEFAULT 0,
  deaths int DEFAULT 0,
  assists int DEFAULT 0,
  gpm int DEFAULT 0,
  result boolean,
  duration int,
  multi_kills int DEFAULT 0,
  observer_wards int DEFAULT 0,
  played_at timestamptz,
  raw_data jsonb,
  UNIQUE(user_id, match_id)
);

CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  badge_id text NOT NULL,
  tier text DEFAULT 'bronze',
  match_id bigint,
  unlocked_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS timeline_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  entry_type text NOT NULL,
  title text NOT NULL,
  subtitle text,
  match_id bigint,
  hero_name text,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_matches_user_id ON matches(user_id);
CREATE INDEX IF NOT EXISTS idx_matches_played_at ON matches(played_at DESC);
CREATE INDEX IF NOT EXISTS idx_badges_user_id ON badges(user_id);
CREATE INDEX IF NOT EXISTS idx_timeline_user_id ON timeline_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_timeline_created_at ON timeline_entries(created_at DESC);

-- Row Level Security (optional but recommended)
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE timeline_entries ENABLE ROW LEVEL SECURITY;
