import "../preload-env.js";
import { demoStore } from "../demo/store.js";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { supabaseStore } from "./supabase-store.js";
import type { DataStore } from "./types.js";

let _store: DataStore | null = null;

function getStore(): DataStore {
  if (!_store) {
    _store = isSupabaseConfigured() ? supabaseStore : demoStore;
  }
  return _store;
}

export const store: DataStore = new Proxy({} as DataStore, {
  get(_target, prop) {
    const impl = getStore() as unknown as Record<string | symbol, unknown>;
    const value = impl[prop];
    return typeof value === "function" ? (value as (...args: unknown[]) => unknown).bind(getStore()) : value;
  },
});

export function getStorageMode(): "supabase" | "json" {
  return isSupabaseConfigured() ? "supabase" : "json";
}
