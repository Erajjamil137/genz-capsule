export type RoomStatus = "collecting" | "locked" | "revealed";
export type ContentType =
  | "image"
  | "text"
  | "goal"
  | "spotify"
  | "youtube"
  | "movie"
  | "tweet"
  | "meme"
  | "screenshot";

export interface User {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  created_at: string;
}

export interface Room {
  id: string;
  slug: string;
  name: string;
  status: RoomStatus;
  week_start: string;
  week_end: string;
  invite_code: string;
  created_by: string;
  created_at: string;
}

export interface Memory {
  id: string;
  room_id: string;
  user_id: string;
  content_type: ContentType;
  content: string | null;
  media_url: string | null;
  mood_tags: string[];
  is_visible_to_group: boolean;
  x_percent: number;
  y_percent: number;
  rotation: number;
  scale: number;
  z_index: number;
  ai_metadata: Record<string, unknown>;
  created_at: string;
}

export interface SquadMemory extends Memory {
  author_name: string;
  is_mine: boolean;
}

export interface WeeklyCapsule {
  id: string;
  room_id: string;
  title: string;
  story: string;
  vibe_summary: string;
  mood_distribution: Record<string, number>;
  color_palette: string[];
  stickers: StickerMeta[];
  elements_layout: Memory[];
  theme: string;
  locked_at: string;
  playlist?: {
    spotify_url: string | null;
    vibe_description: string;
    track_names: string[];
  };
}

export interface StickerMeta {
  id: string;
  emoji: string;
  label: string;
  x_percent: number;
  y_percent: number;
}
