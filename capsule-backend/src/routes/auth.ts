import { Router } from "express";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { store } from "../store/index.js";
import { authRequired, signToken } from "../middleware/auth.js";

export const authRouter = Router();

function legacyAuthDisabled(res: import("express").Response): boolean {
  if (isSupabaseConfigured()) {
    res.status(403).json({
      error: "Use Supabase Auth on the frontend (register/login pages). Email verification is required.",
    });
    return true;
  }
  return false;
}

authRouter.post("/register", async (req, res) => {
  if (legacyAuthDisabled(res)) return;
  const { email, password, display_name } = req.body as {
    email?: string;
    password?: string;
    display_name?: string;
  };
  if (!email || !password || !display_name) {
    res.status(400).json({ error: "email, password, display_name required" });
    return;
  }
  const existing = await store.findUserByEmail(email.toLowerCase());
  if (existing) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }
  const user = await store.createUser({
    id: nanoid(),
    email: email.toLowerCase(),
    display_name,
    password_hash: await bcrypt.hash(password, 10),
    created_at: new Date().toISOString(),
  });
  const token = signToken({ userId: user.id, email: user.email });
  res.json({
    user: { id: user.id, email: user.email, display_name: user.display_name },
    token,
  });
});

authRouter.post("/login", async (req, res) => {
  if (legacyAuthDisabled(res)) return;
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: "email and password required" });
    return;
  }
  const user = await store.findUserByEmail(email.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const token = signToken({ userId: user.id, email: user.email });
  res.json({
    user: { id: user.id, email: user.email, display_name: user.display_name },
    token,
  });
});

authRouter.get("/me", authRequired, async (req, res) => {
  const user = await store.findUserById(req.user!.userId);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    user: { id: user.id, email: user.email, display_name: user.display_name },
  });
});
