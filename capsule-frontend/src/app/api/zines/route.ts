import { NextResponse } from "next/server";
import { listZines } from "@/lib/data/zines";

export async function GET() {
  const zines = await listZines();
  return NextResponse.json({ zines });
}
