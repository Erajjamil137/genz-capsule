import "../preload-env.js";
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { resolveAuthUser } from "../services/user-sync.js";
import { isSupabaseConfigured } from "../lib/supabase.js";

const SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";

export interface AuthPayload {
  userId: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export async function authRequired(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const token = header.slice(7);

  if (isSupabaseConfigured()) {
    const authUser = await resolveAuthUser(token);
    if (!authUser) {
      res.status(401).json({ error: "Unauthorized or email not verified" });
      return;
    }
    req.user = authUser;
    next();
    return;
  }

  try {
    req.user = jwt.verify(token, SECRET) as AuthPayload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

export async function authOptional(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next();
    return;
  }

  const token = header.slice(7);

  if (isSupabaseConfigured()) {
    const authUser = await resolveAuthUser(token);
    if (authUser) req.user = authUser;
    next();
    return;
  }

  try {
    req.user = jwt.verify(token, SECRET) as AuthPayload;
  } catch {
    /* */
  }
  next();
}
