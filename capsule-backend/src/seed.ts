import "./preload-env.js";
import bcrypt from "bcryptjs";
import { getSupabaseAdmin, isSupabaseConfigured } from "./lib/supabase.js";
import { store, getStorageMode } from "./store/index.js";

const DEMO_EMAIL = "demo@capsule.app";
const DEMO_PASSWORD = "demo1234";

async function ensureDemoAuthUser(): Promise<string> {
  const admin = getSupabaseAdmin();
  const { data: listed, error: listError } = await admin.auth.admin.listUsers();
  if (listError) throw listError;

  const existing = listed.users.find((u) => u.email === DEMO_EMAIL);
  if (existing) return existing.id;

  const { data, error } = await admin.auth.admin.createUser({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { display_name: "Demo User" },
  });
  if (error) throw error;
  console.log("Demo auth user: demo@capsule.app / demo1234");
  return data.user.id;
}

export async function seedDefaults() {
  let demoUserId = "user-demo";

  if (isSupabaseConfigured()) {
    demoUserId = await ensureDemoAuthUser();
    const existingById = await store.findUserById(demoUserId);
    const existingByEmail = await store.findUserByEmail(DEMO_EMAIL);
    if (existingById) {
      demoUserId = existingById.id;
    } else if (existingByEmail) {
      demoUserId = existingByEmail.id;
    } else {
      await store.createUser({
        id: demoUserId,
        email: DEMO_EMAIL,
        display_name: "Demo User",
        password_hash: "supabase-auth",
        created_at: new Date().toISOString(),
      });
    }
  } else {
    let demoUser = await store.findUserByEmail(DEMO_EMAIL);
    if (!demoUser) {
      demoUser = await store.createUser({
        id: demoUserId,
        email: DEMO_EMAIL,
        display_name: "Demo User",
        password_hash: await bcrypt.hash(DEMO_PASSWORD, 10),
        created_at: new Date().toISOString(),
      });
      console.log("Demo user: demo@capsule.app / demo1234");
    }
    demoUserId = demoUser.id;
  }

  const rooms = await store.listRooms(demoUserId);
  if (rooms.length === 0) {
    await store.createRoom("Main Squad", demoUserId);
    console.log("Seeded default room: Main Squad");
  }

  console.log(`Storage: ${getStorageMode()}`);
}
