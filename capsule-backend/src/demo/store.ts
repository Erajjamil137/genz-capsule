import { promises as fs } from "fs";
import path from "path";
import { nanoid } from "nanoid";
import type { Memory, Room, SquadMemory, User, WeeklyCapsule, ContentType } from "../types.js";
import { capsuleWeekEnd } from "../config.js";

const DATA = path.join(process.cwd(), ".data", "backend-db.json");

interface RoomMember {
  room_id: string;
  user_id: string;
}

interface Db {
  users: User[];
  rooms: Room[];
  memories: Memory[];
  capsules: WeeklyCapsule[];
  room_members?: RoomMember[];
}

const defaultDb = (): Db => ({
  users: [],
  rooms: [
    {
      id: "room-demo",
      slug: "main-squad",
      name: "Main Squad",
      status: "collecting",
      week_start: new Date().toISOString(),
      week_end: capsuleWeekEnd(),
      invite_code: "VIBES42",
      created_by: "",
      created_at: new Date().toISOString(),
    },
  ],
  memories: [],
  capsules: [],
});

function normalizeDb(db: Db): Db {
  if (!db.room_members) db.room_members = [];
  return db;
}

async function load(): Promise<Db> {
  try {
    const raw = await fs.readFile(DATA, "utf-8");
    return normalizeDb(JSON.parse(raw) as Db);
  } catch {
    const db = defaultDb();
    await save(db);
    return db;
  }
}

async function save(db: Db): Promise<void> {
  await fs.mkdir(path.dirname(DATA), { recursive: true });
  await fs.writeFile(DATA, JSON.stringify(db, null, 2));
}

export const demoStore = {
  async findUserByEmail(email: string) {
    const db = await load();
    return db.users.find((u) => u.email === email) ?? null;
  },
  async findUserById(id: string) {
    const db = await load();
    return db.users.find((u) => u.id === id) ?? null;
  },
  async createUser(user: User) {
    const db = await load();
    db.users.push(user);
    await save(db);
    return user;
  },
  async getRoom(id: string) {
    const db = await load();
    return db.rooms.find((r) => r.id === id) ?? null;
  },
  /** After a reveal, or when a week has ended, open the room for a new collection period. */
  async ensureCollecting(id: string) {
    const room = await this.getRoom(id);
    if (!room) return null;
    if (room.status === "locked") return room;

    const weekEnded = new Date(room.week_end).getTime() <= Date.now();
    if (room.status === "collecting" && !weekEnded) return room;

    return this.updateRoom(id, {
      status: "collecting",
      week_start: new Date().toISOString(),
      week_end: capsuleWeekEnd(),
    });
  },
  async getRoomBySlug(slug: string) {
    const db = await load();
    return db.rooms.find((r) => r.slug === slug) ?? null;
  },
  async listRooms(userId?: string) {
    const db = await load();
    if (!userId) return db.rooms;
    const memberRoomIds = new Set(
      db.memories.filter((m) => m.user_id === userId).map((m) => m.room_id),
    );
    return db.rooms.filter(
      (r) => r.created_by === userId || memberRoomIds.has(r.id) || r.slug === "main-squad",
    );
  },
  async joinRoomByInvite(inviteCode: string, userId: string) {
    const db = await load();
    const room = db.rooms.find(
      (r) => r.invite_code.toUpperCase() === inviteCode.trim().toUpperCase(),
    );
    if (!room) throw new Error("Invalid invite code");
    const members = db.room_members ?? [];
    if (!members.some((m) => m.room_id === room.id && m.user_id === userId)) {
      members.push({ room_id: room.id, user_id: userId });
      db.room_members = members;
      await save(db);
    }
    return room;
  },
  async createRoom(name: string, createdBy: string) {
    const db = await load();
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32);
    const room: Room = {
      id: nanoid(),
      slug: slug || "squad",
      name,
      status: "collecting",
      week_start: new Date().toISOString(),
      week_end: capsuleWeekEnd(),
      invite_code: nanoid(6).toUpperCase(),
      created_by: createdBy,
      created_at: new Date().toISOString(),
    };
    db.rooms.push(room);
    const members = db.room_members ?? [];
    members.push({ room_id: room.id, user_id: createdBy });
    db.room_members = members;
    await save(db);
    return room;
  },
  async createMemory(
    partial: Omit<Memory, "id" | "created_at" | "is_visible_to_group" | "ai_metadata"> & {
      ai_metadata?: Record<string, unknown>;
    },
  ) {
    const db = await load();
    const room = db.rooms.find((r) => r.id === partial.room_id);
    const mem: Memory = {
      ...partial,
      id: nanoid(),
      is_visible_to_group: room?.status !== "collecting" ? true : false,
      ai_metadata: partial.ai_metadata ?? {},
      created_at: new Date().toISOString(),
    };
    db.memories.push(mem);
    await save(db);
    return mem;
  },
  async getMemoriesForRoom(roomId: string, userId?: string, includeAll = false) {
    const db = await load();
    const room = db.rooms.find((r) => r.id === roomId);
    return db.memories.filter((m) => {
      if (m.room_id !== roomId) return false;
      if (includeAll) return true;
      if (room?.status !== "collecting") return true;
      return userId ? m.user_id === userId : false;
    });
  },
  async isRoomMember(roomId: string, userId: string) {
    const db = await load();
    const room = db.rooms.find((r) => r.id === roomId);
    if (!room) return false;
    if (room.created_by === userId) return true;
    const members = db.room_members ?? [];
    if (members.some((m) => m.room_id === roomId && m.user_id === userId)) return true;
    return db.memories.some((m) => m.room_id === roomId && m.user_id === userId);
  },
  async getSquadMemories(roomId: string, viewerUserId: string) {
    const db = await load();
    const memories = db.memories.filter((m) => m.room_id === roomId);
    return memories.map((mem): SquadMemory => {
      const user = db.users.find((u) => u.id === mem.user_id);
      return {
        ...mem,
        author_name: user?.display_name ?? "Squad mate",
        is_mine: mem.user_id === viewerUserId,
      };
    });
  },
  async updateRoom(id: string, patch: Partial<Room>) {
    const db = await load();
    const idx = db.rooms.findIndex((r) => r.id === id);
    if (idx < 0) return null;
    db.rooms[idx] = { ...db.rooms[idx], ...patch };
    await save(db);
    return db.rooms[idx];
  },
  async revealMemories(roomId: string) {
    const db = await load();
    db.memories.forEach((m) => {
      if (m.room_id === roomId) m.is_visible_to_group = true;
    });
    await save(db);
  },
  async saveCapsule(capsule: WeeklyCapsule) {
    const db = await load();
    db.capsules.push(capsule);
    await save(db);
    return capsule;
  },
  async getCapsule(id: string) {
    const db = await load();
    return db.capsules.find((c) => c.id === id) ?? null;
  },
  async listCapsules(roomId?: string) {
    const db = await load();
    return roomId ? db.capsules.filter((c) => c.room_id === roomId) : db.capsules;
  },
  async uploadPhoto(
    _userId: string,
    file: { data: Buffer; mime: string; filename: string },
  ) {
    const b64 = file.data.toString("base64");
    return `data:${file.mime};base64,${b64}`;
  },
};

export type { ContentType };
