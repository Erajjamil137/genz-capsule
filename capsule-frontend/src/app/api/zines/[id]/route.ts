import { NextResponse } from "next/server";
import { getZine } from "@/lib/data/zines";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const zine = await getZine(id);
  if (!zine) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ zine });
}
