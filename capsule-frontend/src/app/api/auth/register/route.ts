import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";

const API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function POST(req: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Use the register page — Supabase Auth with email verification is required." },
      { status: 403 },
    );
  }
  const body = await req.json();
  const res = await fetch(`${API}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
