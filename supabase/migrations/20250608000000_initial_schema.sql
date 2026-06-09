-- Gen-Z Capsule — production schema (TEXT ids match Express backend nanoid)
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- Users (custom JWT auth — passwords managed by Express backend)
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.rooms (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'collecting'
    CHECK (status IN ('collecting', 'locked', 'revealed')),
  week_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  week_end TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '7 days'),
  invite_code TEXT UNIQUE NOT NULL,
  created_by TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.room_members (
  room_id TEXT NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.memories (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN (
    'image', 'text', 'spotify', 'youtube', 'movie', 'tweet', 'meme', 'screenshot'
  )),
  content TEXT,
  media_url TEXT,
  mood_tags TEXT[] NOT NULL DEFAULT '{}',
  is_visible_to_group BOOLEAN NOT NULL DEFAULT false,
  x_percent REAL NOT NULL DEFAULT 10,
  y_percent REAL NOT NULL DEFAULT 10,
  rotation REAL NOT NULL DEFAULT 0,
  scale REAL NOT NULL DEFAULT 1,
  z_index INTEGER NOT NULL DEFAULT 1,
  ai_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.weekly_capsules (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  story TEXT,
  vibe_summary TEXT,
  mood_distribution JSONB NOT NULL DEFAULT '{}'::jsonb,
  color_palette JSONB NOT NULL DEFAULT '[]'::jsonb,
  stickers JSONB NOT NULL DEFAULT '[]'::jsonb,
  elements_layout JSONB NOT NULL DEFAULT '[]'::jsonb,
  theme TEXT NOT NULL DEFAULT 'cozy',
  playlist JSONB,
  locked_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_memories_room ON public.memories(room_id);
CREATE INDEX IF NOT EXISTS idx_memories_user ON public.memories(user_id);
CREATE INDEX IF NOT EXISTS idx_weekly_capsules_room ON public.weekly_capsules(room_id);
CREATE INDEX IF NOT EXISTS idx_room_members_user ON public.room_members(user_id);

-- RLS (backend uses service_role which bypasses RLS; anon key is read-only)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_capsules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_select" ON public.users FOR SELECT USING (true);
CREATE POLICY "rooms_all" ON public.rooms FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "room_members_all" ON public.room_members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "memories_all" ON public.memories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "capsules_all" ON public.weekly_capsules FOR ALL USING (true) WITH CHECK (true);

-- Realtime (optional — for live canvas features)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.memories;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.rooms;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Storage bucket for memory images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'photo-dumps',
  'photo-dumps',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "photo_dumps_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'photo-dumps');

CREATE POLICY "photo_dumps_service_insert" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'photo-dumps');

CREATE POLICY "photo_dumps_service_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'photo-dumps');
