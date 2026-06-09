import {
  demoCreateElement,
  demoDeleteElement,
  demoGetElements,
  demoUpdateElement,
} from "@/lib/demo/store";
import { embedText } from "@/lib/ai/embeddings";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { CanvasElement, CreateElementInput, UpdateElementInput } from "@/lib/types";

export async function getElements(roomId: string): Promise<CanvasElement[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoGetElements(roomId);

  const { data, error } = await supabase
    .from("canvas_elements")
    .select("*")
    .eq("room_id", roomId)
    .order("z_index", { ascending: true });
  if (error) throw error;
  return data as CanvasElement[];
}

export async function createElement(input: CreateElementInput): Promise<CanvasElement> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoCreateElement(input);

  const textForEmbed = input.content ?? input.media_url ?? "";
  const embedding = textForEmbed ? await embedText(textForEmbed) : null;

  const { data, error } = await supabase
    .from("canvas_elements")
    .insert({
      room_id: input.room_id,
      element_type: input.element_type,
      content: input.content ?? null,
      media_url: input.media_url ?? null,
      author_name: input.author_name ?? "anon",
      x_percent: input.x_percent ?? 20,
      y_percent: input.y_percent ?? 20,
      rotation: input.rotation ?? 0,
      scale: input.scale ?? 1,
      z_index: input.z_index ?? 1,
      embedding: embedding,
    })
    .select()
    .single();
  if (error) throw error;
  return data as CanvasElement;
}

export async function updateElement(
  id: string,
  patch: UpdateElementInput,
): Promise<CanvasElement | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoUpdateElement(id, patch);

  const { data, error } = await supabase
    .from("canvas_elements")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data as CanvasElement | null;
}

export async function deleteElement(id: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoDeleteElement(id);

  const { error } = await supabase.from("canvas_elements").delete().eq("id", id);
  if (error) throw error;
  return true;
}
