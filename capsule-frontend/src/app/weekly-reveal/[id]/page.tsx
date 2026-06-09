import { CinematicReveal } from "@/components/capsule/CinematicReveal";
import type { WeeklyCapsule } from "@/lib/api";

const API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function fetchCapsule(id: string): Promise<WeeklyCapsule | null> {
  try {
    const res = await fetch(`${API}/api/capsule/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.capsule as WeeklyCapsule;
  } catch {
    return null;
  }
}

/** SSR — server-rendered weekly reveal shell + SEO metadata */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const capsule = await fetchCapsule(id);
  return {
    title: capsule ? `${capsule.title} | Gen-Z Capsule` : "Weekly Reveal",
    description: capsule?.vibe_summary ?? "AI-generated weekly memory capsule",
  };
}

export default async function WeeklyRevealPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const capsule = await fetchCapsule(id);

  if (!capsule) {
    return (
      <p className="text-center text-white/50 py-20">
        Capsule not found. Start from the{" "}
        <a href="/dashboard" className="text-lime-400 underline">
          dashboard
        </a>
        .
      </p>
    );
  }

  return <CinematicReveal capsule={capsule} />;
}
