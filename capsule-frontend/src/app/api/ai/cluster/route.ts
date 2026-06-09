import { NextResponse } from "next/server";
import { clusterLayout } from "@/lib/ai/embeddings";
import { getElements, updateElement } from "@/lib/data/elements";

export async function POST(req: Request) {
  const { room_id } = await req.json();
  if (!room_id) {
    return NextResponse.json({ error: "room_id required" }, { status: 400 });
  }

  const elements = await getElements(room_id);
  const withText = elements
    .filter((e) => e.content || e.media_url)
    .map((e) => ({
      id: e.id,
      text: [e.content, e.media_url].filter(Boolean).join(" "),
    }));

  const layout = clusterLayout(withText);
  const updated = [];

  for (const [id, pos] of layout) {
    const el = await updateElement(id, {
      x_percent: pos.x_percent,
      y_percent: pos.y_percent,
    });
    if (el) updated.push(el);
  }

  return NextResponse.json({ elements: updated, clustered: updated.length });
}
