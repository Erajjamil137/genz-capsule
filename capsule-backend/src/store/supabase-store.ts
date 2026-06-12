import { nanoid } from "nanoid";
import { getSupabaseAdmin } from "../lib/supabase.js";
import { capsuleWeekEnd } from "../config.js";
import type { Memory, Room, SquadMemory, User, WeeklyCapsule } from "../types.js";
import type { DataStore } from "./types.js";

function mapMemory(row: Record<string, unknown>): Memory {
  return {
    id: row.id as string,
    room_id: row.room_id as string,
    user_id: row.user_id as string,
    content_type: row.content_type as Memory["content_type"],
    content: (row.content as string) ?? null,
    media_url: (row.media_url as string) ?? null,
    mood_tags: (row.mood_tags as string[]) ?? [],
    is_visible_to_group: Boolean(row.is_visible_to_group),
    x_percent: Number(row.x_percent),
    y_percent: Number(row.y_percent),
    rotation: Number(row.rotation),
    scale: Number(row.scale),
    z_index: Number(row.z_index),
    ai_metadata: (row.ai_metadata as Record<string, unknown>) ?? {},
    created_at: row.created_at as string,
  };
}

function mapRoom(row: Record<string, unknown>): Room {
  return {
    id: row.id as string,
    slug: row.slug as string,
    name: row.name as string,
    status: row.status as Room["status"],
    week_start: row.week_start as string,
    week_end: row.week_end as string,
    invite_code: row.invite_code as string,
    created_by: (row.created_by as string) ?? "",
    created_at: row.created_at as string,
  };
}

function mapCapsule(row: Record<string, unknown>): WeeklyCapsule {
  return {
    id: row.id as string,
    room_id: row.room_id as string,
    title: row.title as string,
    story: (row.story as string) ?? "",
    vibe_summary: (row.vibe_summary as string) ?? "",
    mood_distribution: (row.mood_distribution as Record<string, number>) ?? {},
    color_palette: (row.color_palette as string[]) ?? [],
    stickers: (row.stickers as WeeklyCapsule["stickers"]) ?? [],
    elements_layout: (row.elements_layout as Memory[]) ?? [],
    theme: (row.theme as string) ?? "cozy",
    locked_at: row.locked_at as string,
    playlist: row.playlist as WeeklyCapsule["playlist"],
  };
}

export const supabaseStore: DataStore = {
  async findUserByEmail(email) {
    const { data, error } = await getSupabaseAdmin()
      .from("users")
      .select("*")
      .eq("email", email)
      .maybeSingle();
    if (error) throw error;
    return data as User | null;
  },

  async findUserById(id) {
    const { data, error } = await getSupabaseAdmin()
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data as User | null;
  },

  async createUser(user) {
    const { data, error } = await getSupabaseAdmin().from("users").insert(user).select().single();
    if (error) throw error;
    return data as User;
  },

  async getRoom(id) {
    const { data, error } = await getSupabaseAdmin()
      .from("rooms")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRoom(data) : null;
  },

  async ensureCollecting(id) {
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

  async getRoomBySlug(slug) {
    const { data, error } = await getSupabaseAdmin()
      .from("rooms")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRoom(data) : null;
  },

  async listRooms(userId?) {
    const sb = getSupabaseAdmin();
    if (!userId) {
      const { data, error } = await sb.from("rooms").select("*").order("created_at");
      if (error) throw error;
      return (data ?? []).map(mapRoom);
    }
    const { data, error } = await sb
      .from("room_members")
      .select("rooms(*)")
      .eq("user_id", userId);
    if (error) throw error;
    return (data ?? [])
      .map((row) => {
        const rooms = row.rooms as Record<string, unknown> | Record<string, unknown>[] | null;
        if (!rooms) return null;
        if (Array.isArray(rooms)) return rooms[0] ?? null;
        return rooms;
      })
      .filter((r): r is Record<string, unknown> => Boolean(r))
      .map((r) => mapRoom(r));
  },

  async joinRoomByInvite(inviteCode: string, userId: string) {
    const code = inviteCode.trim().toUpperCase();
    const { data: roomRow, error } = await getSupabaseAdmin()
      .from("rooms")
      .select("*")
      .ilike("invite_code", code)
      .maybeSingle();
    if (error) throw error;
    if (!roomRow) throw new Error("Invalid invite code");

    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("room_members")
      .select("room_id")
      .eq("room_id", roomRow.id)
      .eq("user_id", userId)
      .maybeSingle();

    if (!existing) {
      const { error: joinError } = await sb.from("room_members").insert({
        room_id: roomRow.id,
        user_id: userId,
        role: "member",
      });
      if (joinError) throw joinError;
    }

    return mapRoom(roomRow);
  },

  async createRoom(name, createdBy) {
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
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("rooms").insert(room);
    if (error) throw error;
    await sb.from("room_members").insert({
      room_id: room.id,
      user_id: createdBy,
      role: "owner",
    });
    return room;
  },

  async createMemory(partial) {
    const room = await this.getRoom(partial.room_id);
    const mem: Memory = {
      ...partial,
      id: nanoid(),
      is_visible_to_group: room?.status !== "collecting",
      ai_metadata: partial.ai_metadata ?? {},
      created_at: new Date().toISOString(),
    };
    const { data, error } = await getSupabaseAdmin()
      .from("memories")
      .insert({
        id: mem.id,
        room_id: mem.room_id,
        user_id: mem.user_id,
        content_type: mem.content_type,
        content: mem.content,
        media_url: mem.media_url,
        mood_tags: mem.mood_tags,
        is_visible_to_group: mem.is_visible_to_group,
        x_percent: mem.x_percent,
        y_percent: mem.y_percent,
        rotation: mem.rotation,
        scale: mem.scale,
        z_index: mem.z_index,
        ai_metadata: mem.ai_metadata,
        created_at: mem.created_at,
      })
      .select()
      .single();
    if (error) throw error;
    return mapMemory(data);
  },

  async getMemoriesForRoom(roomId, userId, includeAll = false) {
    const room = await this.getRoom(roomId);
    let query = getSupabaseAdmin().from("memories").select("*").eq("room_id", roomId);
    if (!includeAll && room?.status === "collecting" && userId) {
      query = query.eq("user_id", userId);
    }
    const { data, error } = await query.order("created_at", { ascending: true });
    if (error) throw error;
    return (data ?? []).map(mapMemory);
  },

  async isRoomMember(roomId, userId) {
    const room = await this.getRoom(roomId);
    if (!room) return false;
    if (room.created_by === userId) return true;
    const { data, error } = await getSupabaseAdmin()
      .from("room_members")
      .select("user_id")
      .eq("room_id", roomId)
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return Boolean(data);
  },

  async getSquadMemories(roomId, viewerUserId) {
    const memories = await this.getMemoriesForRoom(roomId, undefined, true);
    const names = new Map<string, string>();
    for (const mem of memories) {
      if (names.has(mem.user_id)) continue;
      const user = await this.findUserById(mem.user_id);
      names.set(mem.user_id, user?.display_name ?? "Squad mate");
    }
    return memories.map(
      (mem): SquadMemory => ({
        ...mem,
        author_name: names.get(mem.user_id) ?? "Squad mate",
        is_mine: mem.user_id === viewerUserId,
      }),
    );
  },

  async updateRoom(id, patch) {
    const { data, error } = await getSupabaseAdmin()
      .from("rooms")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data ? mapRoom(data) : null;
  },

  async revealMemories(roomId) {
    const { error } = await getSupabaseAdmin()
      .from("memories")
      .update({ is_visible_to_group: true })
      .eq("room_id", roomId);
    if (error) throw error;
  },

  async saveCapsule(capsule) {
    const { error } = await getSupabaseAdmin().from("weekly_capsules").insert({
      id: capsule.id,
      room_id: capsule.room_id,
      title: capsule.title,
      story: capsule.story,
      vibe_summary: capsule.vibe_summary,
      mood_distribution: capsule.mood_distribution,
      color_palette: capsule.color_palette,
      stickers: capsule.stickers,
      elements_layout: capsule.elements_layout,
      theme: capsule.theme,
      playlist: capsule.playlist ?? null,
      locked_at: capsule.locked_at,
    });
    if (error) throw error;
    return capsule;
  },

  async getCapsule(id) {
    const { data, error } = await getSupabaseAdmin()
      .from("weekly_capsules")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? mapCapsule(data) : null;
  },

  async listCapsules(roomId?) {
    let query = getSupabaseAdmin().from("weekly_capsules").select("*");
    if (roomId) query = query.eq("room_id", roomId);
    const { data, error } = await query.order("locked_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map(mapCapsule);
  },

  async uploadPhoto(
    userId: string,
    file: { data: Buffer; mime: string; filename: string },
  ) {
    const ext = file.filename.split(".").pop() ?? "jpg";
    const path = `${userId}/${Date.now()}-${nanoid(6)}.${ext}`;
    const { error } = await getSupabaseAdmin().storage.from("photo-dumps").upload(path, file.data, {
      contentType: file.mime,
      upsert: false,
    });
    if (error) throw error;
    const { data } = getSupabaseAdmin().storage.from("photo-dumps").getPublicUrl(path);
    return data.publicUrl;
  },
};
