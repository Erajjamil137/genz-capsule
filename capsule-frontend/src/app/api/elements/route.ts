import { NextResponse } from "next/server";
import { createElement } from "@/lib/data/elements";
import type { CreateElementInput } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as CreateElementInput;
  if (!body.room_id || !body.element_type) {
    return NextResponse.json({ error: "room_id and element_type required" }, { status: 400 });
  }
  const element = await createElement(body);
  return NextResponse.json({ element });
}
