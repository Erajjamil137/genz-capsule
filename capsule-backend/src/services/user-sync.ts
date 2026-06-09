import "../preload-env.js";
import { getSupabaseAdmin, isSupabaseConfigured } from "../lib/supabase.js";
import { store } from "../store/index.js";
import type { User } from "../types.js";

export async function ensureProfileFromAuth(authUser: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): Promise<User> {
  const existing = await store.findUserById(authUser.id);
  if (existing) return existing;

  const email = (authUser.email ?? "").toLowerCase();
  if (email) {
    const byEmail = await store.findUserByEmail(email);
    if (byEmail) return byEmail;
  }

  const displayName =
    (authUser.user_metadata?.display_name as string) ||
    authUser.email?.split("@")[0] ||
    "Capsule User";

  return store.createUser({
    id: authUser.id,
    email,
    display_name: displayName,
    password_hash: "supabase-auth",
    created_at: new Date().toISOString(),
  });
}

export async function resolveAuthUser(token: string): Promise<{
  userId: string;
  email: string;
} | null> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabaseAdmin().auth.getUser(token);
    if (error || !data.user?.email) return null;
    if (!data.user.email_confirmed_at) return null;
    const profile = await ensureProfileFromAuth(data.user);
    return { userId: profile.id, email: profile.email };
  }
  return null;
}
