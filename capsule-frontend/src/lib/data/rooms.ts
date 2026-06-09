import { isSupabaseConfigured } from "@/lib/config";
import {
  demoCreateRoom,
  demoGetRoomBySlug,
  demoListRooms,
  demoLockRoom,
} from "@/lib/demo/store";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { CapsuleRoom, PastZine } from "@/lib/types";

export async function listRooms(): Promise<CapsuleRoom[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoListRooms();

  const { data, error } = await supabase
    .from("capsule_rooms")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as CapsuleRoom[];
}

export async function getRoomBySlug(slug: string): Promise<CapsuleRoom | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoGetRoomBySlug(slug);

  const { data, error } = await supabase
    .from("capsule_rooms")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();
  if (error) throw error;
  return data as CapsuleRoom | null;
}

export async function createRoom(name: string, slug: string): Promise<CapsuleRoom> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoCreateRoom(name, slug);

  const { data, error } = await supabase
    .from("capsule_rooms")
    .insert({
      name,
      slug,
      status: "active",
      week_start: new Date().toISOString(),
      week_end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data as CapsuleRoom;
}

export async function lockRoom(roomId: string): Promise<PastZine | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoLockRoom(roomId);

  const { data: elements } = await supabase
    .from("canvas_elements")
    .select("*")
    .eq("room_id", roomId);

  const { data: room } = await supabase
    .from("capsule_rooms")
    .select("*")
    .eq("id", roomId)
    .single();

  if (!room || room.status === "locked") return null;

  const texts = (elements ?? [])
    .map((e: { content?: string }) => e.content)
    .filter(Boolean)
    .join(" · ");

  const summary = texts
    ? `Capsule week locked: ${texts.slice(0, 400)}`
    : "Another week in the books.";

  const { data: zine, error: zineErr } = await supabase
    .from("past_zines_archive")
    .insert({
      room_id: roomId,
      title: `${room.name} — ${new Date().toLocaleDateString()}`,
      narrative_summary: summary,
      elements_snapshot: elements ?? [],
    })
    .select()
    .single();
  if (zineErr) throw zineErr;

  await supabase.from("capsule_rooms").update({ status: "locked" }).eq("id", roomId);
  await supabase.from("canvas_elements").delete().eq("room_id", roomId);

  await supabase.from("capsule_rooms").insert({
    name: room.name,
    slug: room.slug,
    status: "active",
    week_start: new Date().toISOString(),
    week_end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });

  return zine as PastZine;
}

export function isUsingDemo(): boolean {
  return !isSupabaseConfigured();
}
