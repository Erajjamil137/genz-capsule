"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ZineFlipbook } from "@/components/archive/ZineFlipbook";
import type { PastZine } from "@/lib/types";

export default function ZinePage() {
  const params = useParams();
  const id = params.id as string;
  const [zine, setZine] = useState<PastZine | null>(null);

  useEffect(() => {
    fetch(`/api/zines/${id}`)
      .then((r) => r.json())
      .then((d) => setZine(d.zine ?? null));
  }, [id]);

  if (!zine) {
    return <p className="text-center text-white/40 py-20">Loading zine...</p>;
  }

  return (
    <div>
      <Link href="/archive" className="text-sm text-fuchsia-400 hover:underline">
        ← all zines
      </Link>
      <h1 className="mt-4 text-center text-xl font-bold text-white/80">{zine.title}</h1>
      <div className="mt-8">
        <ZineFlipbook zine={zine} />
      </div>
    </div>
  );
}
