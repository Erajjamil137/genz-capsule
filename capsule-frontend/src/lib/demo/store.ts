import { promises as fs } from "fs";
import path from "path";
import { nanoid } from "nanoid";
import type {
  CanvasElement,
  CapsuleRoom,
  CreateElementInput,
  PastZine,
  UpdateElementInput,
} from "@/lib/types";
import { DEMO_ROOM_SLUG } from "@/lib/config";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "demo-db.json");

interface DemoDb {
  rooms: CapsuleRoom[];
  elements: CanvasElement[];
  zines: PastZine[];
}

const defaultRoom: CapsuleRoom = {
  id: "demo-room-1",
  slug: DEMO_ROOM_SLUG,
  name: "Main Vibes Capsule",
  status: "active",
  week_start: new Date().toISOString(),
  week_end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: new Date().toISOString(),
};

const seedElements: CanvasElement[] = [
  {
    id: "seed-1",
    room_id: "demo-room-1",
    element_type: "text",
    content: "this week hits different ✨",
    media_url: null,
    author_name: "maya",
    x_percent: 12,
    y_percent: 18,
    rotation: -4,
    scale: 1,
    z_index: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "seed-2",
    room_id: "demo-room-1",
    element_type: "meme",
    content: "POV: it's sunday and the capsule locks tomorrow",
    media_url: null,
    author_name: "jay",
    x_percent: 55,
    y_percent: 35,
    rotation: 6,
    scale: 1.05,
    z_index: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "seed-3",
    room_id: "demo-room-1",
    element_type: "track",
    content: "🎧 midnights — you're on your own kid",
    media_url: null,
    author_name: "zoe",
    x_percent: 28,
    y_percent: 62,
    rotation: -2,
    scale: 0.95,
    z_index: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

async function ensureDb(): Promise<DemoDb> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    return JSON.parse(raw) as DemoDb;
  } catch {
    const initial: DemoDb = {
      rooms: [defaultRoom],
      elements: [...seedElements],
      zines: [],
    };
    await fs.writeFile(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
}

async function saveDb(db: DemoDb): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2));
}

export async function demoGetRoomBySlug(slug: string): Promise<CapsuleRoom | null> {
  const db = await ensureDb();
  return db.rooms.find((r) => r.slug === slug) ?? null;
}

export async function demoListRooms(): Promise<CapsuleRoom[]> {
  const db = await ensureDb();
  return db.rooms;
}

export async function demoCreateRoom(name: string, slug: string): Promise<CapsuleRoom> {
  const db = await ensureDb();
  const room: CapsuleRoom = {
    id: nanoid(),
    slug,
    name,
    status: "active",
    week_start: new Date().toISOString(),
    week_end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
  };
  db.rooms.push(room);
  await saveDb(db);
  return room;
}

export async function demoGetElements(roomId: string): Promise<CanvasElement[]> {
  const db = await ensureDb();
  return db.elements
    .filter((e) => e.room_id === roomId)
    .sort((a, b) => a.z_index - b.z_index);
}

export async function demoCreateElement(input: CreateElementInput): Promise<CanvasElement> {
  const db = await ensureDb();
  const el: CanvasElement = {
    id: nanoid(),
    room_id: input.room_id,
    element_type: input.element_type,
    content: input.content ?? null,
    media_url: input.media_url ?? null,
    author_name: input.author_name ?? "anon",
    x_percent: input.x_percent ?? 20 + Math.random() * 40,
    y_percent: input.y_percent ?? 20 + Math.random() * 40,
    rotation: input.rotation ?? (Math.random() - 0.5) * 12,
    scale: input.scale ?? 1,
    z_index: input.z_index ?? db.elements.length + 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.elements.push(el);
  await saveDb(db);
  return el;
}

export async function demoUpdateElement(
  id: string,
  patch: UpdateElementInput,
): Promise<CanvasElement | null> {
  const db = await ensureDb();
  const idx = db.elements.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  db.elements[idx] = {
    ...db.elements[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  await saveDb(db);
  return db.elements[idx];
}

export async function demoDeleteElement(id: string): Promise<boolean> {
  const db = await ensureDb();
  const before = db.elements.length;
  db.elements = db.elements.filter((e) => e.id !== id);
  if (db.elements.length === before) return false;
  await saveDb(db);
  return true;
}

export async function demoLockRoom(roomId: string): Promise<PastZine | null> {
  const db = await ensureDb();
  const room = db.rooms.find((r) => r.id === roomId);
  if (!room || room.status === "locked") return null;

  const elements = db.elements.filter((e) => e.room_id === roomId);
  const zine: PastZine = {
    id: nanoid(),
    room_id: roomId,
    title: `${room.name} — Week ${new Date().toLocaleDateString()}`,
    narrative_summary: buildNarrative(elements),
    elements_snapshot: elements,
    cover_gradient: "from-violet-600 via-fuchsia-500 to-lime-400",
    locked_at: new Date().toISOString(),
  };

  room.status = "locked";
  db.zines.push(zine);

  const newRoom: CapsuleRoom = {
    id: nanoid(),
    slug: room.slug,
    name: room.name,
    status: "active",
    week_start: new Date().toISOString(),
    week_end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
  };
  db.rooms = db.rooms.filter((r) => r.id !== roomId);
  db.rooms.push(newRoom);
  db.elements = db.elements.filter((e) => e.room_id !== roomId);

  await saveDb(db);
  return zine;
}

export async function demoListZines(): Promise<PastZine[]> {
  const db = await ensureDb();
  return db.zines.sort(
    (a, b) => new Date(b.locked_at).getTime() - new Date(a.locked_at).getTime(),
  );
}

export async function demoGetZine(id: string): Promise<PastZine | null> {
  const db = await ensureDb();
  return db.zines.find((z) => z.id === id) ?? null;
}

function buildNarrative(elements: CanvasElement[]): string {
  const texts = elements
    .map((e) => e.content)
    .filter(Boolean)
    .slice(0, 8)
    .join(" · ");
  return texts
    ? `A chaotic week in the capsule: ${texts}. Locked, compiled, never forgotten.`
    : "An empty week — but the vibes were immaculate anyway.";
}
