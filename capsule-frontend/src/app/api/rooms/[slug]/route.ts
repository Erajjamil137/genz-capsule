import { NextResponse } from "next/server";
import { getRoomBySlug } from "@/lib/data/rooms";
import { getElements } from "@/lib/data/elements";
import { isUsingDemo } from "@/lib/data/rooms";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }
  const elements = await getElements(room.id);
  return NextResponse.json({ room, elements, demo: isUsingDemo() });
}
