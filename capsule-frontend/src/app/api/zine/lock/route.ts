import { NextResponse } from "next/server";
import { lockRoom } from "@/lib/data/rooms";

export async function POST(req: Request) {
  const { room_id } = await req.json();
  if (!room_id) {
    return NextResponse.json({ error: "room_id required" }, { status: 400 });
  }
  const zine = await lockRoom(room_id);
  if (!zine) {
    return NextResponse.json({ error: "Could not lock room" }, { status: 400 });
  }
  return NextResponse.json({ zine });
}
