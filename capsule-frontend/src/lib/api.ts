import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("capsule_token");
}

export async function getAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session?.access_token) return null;

    const expiresAt = session.expires_at ?? 0;
    if (expiresAt * 1000 < Date.now() + 60_000) {
      const { data: refreshed } = await supabase.auth.refreshSession();
      return refreshed.session?.access_token ?? session.access_token;
    }
    return session.access_token;
  }
  return getToken();
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem("capsule_token", token);
  else localStorage.removeItem("capsule_token");
}

export function clearToken() {
  setToken(null);
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = await getAccessToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      `Cannot reach the API at ${API}. Make sure the backend is running (npm run dev).`,
    );
  }
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") {
      clearToken();
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseBrowserClient();
        await supabase?.auth.signOut();
      }
    }
    throw new Error(data.error ?? "Request failed");
  }
  return data as T;
}

export const backendApi = {
  register: (body: { email: string; password: string; display_name: string }) =>
    api<{ user: User; token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body: { email: string; password: string }) =>
    api<{ user: User; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  me: () => api<{ user: User }>("/api/auth/me"),
  rooms: () => api<{ rooms: Room[] }>("/api/rooms"),
  createRoom: (name: string) =>
    api<{ room: Room }>("/api/rooms", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  joinRoom: (invite_code: string) =>
    api<{ room: Room }>("/api/rooms/join", {
      method: "POST",
      body: JSON.stringify({ invite_code }),
    }),
  room: (id: string) => api<{ room: Room }>(`/api/rooms/${id}`),
  uploadMemory: (body: UploadMemoryBody) =>
    api<{ memory: SquadMemory }>("/api/upload-memory", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  myMemories: (roomId: string) =>
    api<{ memories: Memory[] }>(`/api/room/${roomId}/my-memories`),
  squadMemories: (roomId: string) =>
    api<{ memories: SquadMemory[] }>(`/api/room/${roomId}/squad-memories`),
  allMemories: (roomId: string) =>
    api<{ memories: Memory[]; room: Room }>(`/api/room/${roomId}/all`),
  lockRoom: (room_id: string) =>
    api<{ capsule: WeeklyCapsule }>("/api/lock-room", {
      method: "POST",
      body: JSON.stringify({ room_id }),
    }),
  getCapsule: (id: string) => api<{ capsule: WeeklyCapsule }>(`/api/capsule/${id}`),
  listCapsules: (roomId: string) =>
    api<{ capsules: WeeklyCapsule[] }>(`/api/capsule/room/${roomId}/list`),
  uploadMedia: async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
    const data = btoa(binary);
    const { url } = await api<{ url: string }>("/api/upload-media", {
      method: "POST",
      body: JSON.stringify({
        data,
        mime: file.type,
        filename: file.name,
      }),
    });
    return url;
  },
};

export interface User {
  id: string;
  email: string;
  display_name: string;
}

export interface Room {
  id: string;
  slug: string;
  name: string;
  status: "collecting" | "locked" | "revealed";
  week_start: string;
  week_end: string;
  invite_code: string;
}

export interface Memory {
  id: string;
  room_id: string;
  user_id: string;
  content_type: string;
  content: string | null;
  media_url: string | null;
  mood_tags: string[];
  x_percent: number;
  y_percent: number;
  rotation: number;
  scale: number;
  z_index: number;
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
  stickers: { id: string; emoji: string; label: string; x_percent: number; y_percent: number }[];
  elements_layout: Memory[];
  theme: string;
  locked_at: string;
  playlist?: {
    spotify_url: string | null;
    vibe_description: string;
    track_names: string[];
  };
}

export interface UploadMemoryBody {
  room_id: string;
  content_type: string;
  content?: string;
  media_url?: string;
  mood_tags?: string[];
}

export const MOOD_OPTIONS = [
  "adventurous",
  "stressed",
  "peaceful",
  "romantic",
  "exhausted",
  "chaotic",
  "cozy",
] as const;
