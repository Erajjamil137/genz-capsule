import { createHash } from "crypto";

const MOOD_KEYWORDS: Record<string, string[]> = {
  adventurous: ["trip", "travel", "hike", "explore", "road"],
  stressed: ["exam", "deadline", "stress", "tired", "assignment"],
  peaceful: ["calm", "quiet", "tea", "sunset", "nature"],
  romantic: ["love", "date", "crush", "heart"],
  exhausted: ["sleep", "3am", "insomnia", "coffee", "midnight"],
  chaotic: ["meme", "lol", "wild", "crazy", "random"],
  cozy: ["blanket", "rain", "home", "warm", "comfort"],
};

const OBJECT_STICKERS: Record<string, [string, string]> = {
  coffee: ["☕", "coffee"],
  book: ["📚", "books"],
  flower: ["🌸", "flowers"],
  sunset: ["🌅", "sunset"],
  headphone: ["🎧", "music"],
  cat: ["🐱", "pet"],
  pizza: ["🍕", "food"],
  phone: ["📱", "screenshot"],
};

const OBJECT_KEYWORDS: Record<string, string[]> = {
  coffee: ["coffee", "latte", "espresso"],
  book: ["book", "read", "study"],
  flower: ["flower", "bloom"],
  sunset: ["sunset", "golden hour", "sky"],
  headphone: ["spotify", "song", "music", "playlist", "track"],
  cat: ["cat", "kitten"],
  pizza: ["pizza", "food"],
  phone: ["screenshot", "screen", "tweet"],
};

export interface MemoryLike {
  id?: string;
  content?: string | null;
  content_type?: string;
  mood_tags?: string[];
}

export interface Sticker {
  id: string;
  emoji: string;
  label: string;
  x_percent: number;
  y_percent: number;
}

export interface LayoutItem {
  id: string;
  x_percent: number;
  y_percent: number;
  rotation: number;
}

export interface FullAnalysis {
  mood_distribution: Record<string, number>;
  color_palette: string[];
  theme: string;
  stickers: Sticker[];
  title: string;
  story: string;
  vibe_summary: string;
  playlist: {
    spotify_url: string | null;
    vibe_description: string;
    track_names: string[];
  };
  layout: LayoutItem[];
}

export function pseudoEmbed(text: string, dim = 384): number[] {
  const vec = new Array(dim).fill(0);
  const lower = text.toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    vec[i % dim] += lower.charCodeAt(i) / 255;
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

export function scoreMoods(text: string, tags: string[]): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const k of Object.keys(MOOD_KEYWORDS)) scores[k] = 0.1;

  const blob = (text || "").toLowerCase();
  for (const tag of tags) {
    const t = tag.toLowerCase();
    if (t in scores) scores[t] += 0.5;
  }
  for (const [mood, words] of Object.entries(MOOD_KEYWORDS)) {
    for (const w of words) {
      if (blob.includes(w)) scores[mood] += 0.25;
    }
  }

  const total = Object.values(scores).reduce((s, v) => s + v, 0) || 1;
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(scores)) {
    result[k] = Math.round((v / total) * 1000) / 1000;
  }
  return result;
}

export function detectObjects(text: string, contentType: string): string[] {
  const blob = `${(text || "").toLowerCase()} ${contentType}`;
  const found: string[] = [];
  for (const [key, words] of Object.entries(OBJECT_KEYWORDS)) {
    if (words.some((w) => blob.includes(w))) found.push(key);
  }
  if (found.length === 0) {
    return blob.includes("chaotic") ? ["coffee", "headphone"] : ["sunset", "flower"];
  }
  return found.slice(0, 5);
}

export function extractPalette(memories: MemoryLike[]): string[] {
  const themes: string[] = [];
  for (const m of memories) {
    const tags = m.mood_tags ?? [];
    if (tags.includes("chaotic")) themes.push("#e879f9");
    if (tags.includes("peaceful") || tags.includes("cozy")) themes.push("#fcd34d");
    if (tags.includes("stressed")) themes.push("#6366f1");
  }

  if (themes.length === 0) {
    const h = createHash("md5").update(JSON.stringify(memories)).digest("hex");
    for (let i = 0; i < 12; i += 4) themes.push(`#${h.slice(i, i + 6)}`);
  }

  const base = ["#7c3aed", "#ec4899", "#a3e635", "#22d3ee"];
  return [...new Set([...themes, ...base])].slice(0, 6);
}

export function pickTheme(moodDist: Record<string, number>): string {
  const top = Object.entries(moodDist).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  if (top === "chaotic" || top === "adventurous") return "chaotic-neon";
  if (top === "peaceful" || top === "cozy" || top === "romantic") return "cozy-warm";
  if (top === "stressed" || top === "exhausted") return "midnight-glitch";
  return "dreamy-gradient";
}

export function clusterLayout(memories: MemoryLike[]): LayoutItem[] {
  return memories.map((m, i) => {
    const text = `${m.content ?? ""} ${(m.mood_tags ?? []).join(" ")}`;
    const vec = pseudoEmbed(text, 32);
    return {
      id: m.id ?? String(i),
      x_percent: 8 + (i % 4) * 23 + vec[0] * 5,
      y_percent: 10 + Math.floor(i / 4) * 25 + vec[1] * 5,
      rotation: (vec[2] - 0.5) * 14,
    };
  });
}

export function generateStory(
  memories: MemoryLike[],
  moodDist: Record<string, number>,
): [string, string, string] {
  const topMood = Object.entries(moodDist).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  const snippets = memories
    .map((m) => (m.content ?? "").slice(0, 80))
    .filter(Boolean)
    .slice(0, 4);
  const joined = snippets.length ? snippets.join(" · ") : "quiet moments and scattered thoughts";

  const titles: Record<string, string> = {
    chaotic: "Beautiful Chaos Theory",
    cozy: "Soft Focus Week",
    peaceful: "Slow Living Archives",
    stressed: "Surviving & Thriving",
  };
  const title = titles[topMood] ?? "Our Capsule Week";

  const story =
    `This week felt ${topMood} yet strangely comforting. ` +
    `${joined}. ` +
    "Assignments, midnight coffees, blurry sunsets, and impulsive playlists " +
    "shaped the emotional atmosphere of the capsule.";

  const vibe = `${topMood.charAt(0).toUpperCase() + topMood.slice(1)} energy with scrapbook nostalgia — ${Math.round((moodDist[topMood] ?? 0.3) * 100)}% dominant vibe.`;
  return [title, story, vibe];
}

export function playlistFromMemories(memories: MemoryLike[]) {
  const tracks: string[] = [];
  for (const m of memories) {
    const c = (m.content ?? "").toLowerCase();
    if (m.content_type === "spotify" || c.includes("spotify.com")) {
      tracks.push(m.content ?? "Spotify link");
    }
    if ((m.content ?? "").includes("—")) {
      tracks.push((m.content ?? "").split("—").pop()!.trim());
    }
  }
  if (tracks.length === 0) {
    tracks.push("Heat Waves", "Blinding Lights", "Anti-Hero", "Espresso");
  }
  return {
    spotify_url: "https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO",
    vibe_description: "AI-curated capsule playlist — main character hours",
    track_names: tracks.slice(0, 8),
  };
}

export function detectStickers(memories: MemoryLike[]): Sticker[] {
  const stickers: Sticker[] = [];
  const seen = new Set<string>();
  for (const m of memories) {
    for (const obj of detectObjects(m.content ?? "", m.content_type ?? "text")) {
      if (seen.has(obj)) continue;
      seen.add(obj);
      const [emoji, label] = OBJECT_STICKERS[obj] ?? ["✨", obj];
      stickers.push({
        id: `s-${stickers.length}`,
        emoji,
        label,
        x_percent: 15 + (stickers.length * 17) % 70,
        y_percent: 20 + (stickers.length * 13) % 60,
      });
    }
  }
  return stickers.slice(0, 12);
}

export function analyzeMood(memory: {
  content?: string | null;
  content_type: string;
  mood_tags: string[];
}) {
  const text = memory.content ?? "";
  return {
    mood_scores: scoreMoods(text, memory.mood_tags),
    objects: detectObjects(text, memory.content_type),
    embedding: pseudoEmbed(text),
  };
}

export function generateWeeklyCapsule(memories: MemoryLike[]): FullAnalysis {
  const allText = memories.map((m) => m.content ?? "").join(" ");
  const allTags = memories.flatMap((m) => m.mood_tags ?? []);
  const moodDist = scoreMoods(allText, allTags);
  const palette = extractPalette(memories);
  const theme = pickTheme(moodDist);
  const [title, story, vibe] = generateStory(memories, moodDist);
  const stickers = detectStickers(memories);
  const layout = clusterLayout(memories);
  const playlist = playlistFromMemories(memories);

  return {
    mood_distribution: moodDist,
    color_palette: palette,
    theme,
    stickers,
    title,
    story,
    vibe_summary: vibe,
    playlist,
    layout,
  };
}
