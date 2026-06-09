import { demoGetZine, demoListZines } from "@/lib/demo/store";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { PastZine } from "@/lib/types";

export async function listZines(): Promise<PastZine[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoListZines();

  const { data, error } = await supabase
    .from("past_zines_archive")
    .select("*")
    .order("locked_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((z) => ({
    ...z,
    elements_snapshot: z.elements_snapshot ?? [],
  })) as PastZine[];
}

export async function getZine(id: string): Promise<PastZine | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return demoGetZine(id);

  const { data, error } = await supabase
    .from("past_zines_archive")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    elements_snapshot: data.elements_snapshot ?? [],
  } as PastZine;
}
