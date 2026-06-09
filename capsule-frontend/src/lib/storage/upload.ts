import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/gif"];

export async function uploadPhoto(file: File): Promise<string> {
  if (!ALLOWED.includes(file.type)) {
    throw new Error("Only JPEG, PNG, or GIF images allowed");
  }
  if (file.size > MAX_SIZE) {
    throw new Error("Max file size is 5MB");
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return URL.createObjectURL(file);
  }

  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `dump_${Date.now()}.${ext}`;
  const { data, error } = await supabase.storage.from("photo-dumps").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;

  const { data: urlData } = supabase.storage.from("photo-dumps").getPublicUrl(data.path);
  return urlData.publicUrl;
}
