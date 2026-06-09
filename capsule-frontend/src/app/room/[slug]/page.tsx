import { RoomWorkspace } from "@/components/room/RoomWorkspace";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <RoomWorkspace slug={slug} />;
}
