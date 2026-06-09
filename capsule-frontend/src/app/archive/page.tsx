"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { PastZine } from "@/lib/types";

export default function ArchivePage() {
  const [zines, setZines] = useState<PastZine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/zines")
      .then((r) => r.json())
      .then((d) => {
        setZines(d.zines ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold gradient-text">
        Past zines
      </h1>
      <p className="mt-2 text-white/50 text-sm">Locked weeks, compiled into flipbooks</p>

      {loading && <p className="mt-12 text-white/40">Loading...</p>}

      {!loading && zines.length === 0 && (
        <div className="mt-16 rounded-2xl border border-dashed border-white/20 p-12 text-center">
          <p className="text-white/50">No locked zines yet.</p>
          <Link href="/room/main-vibes" className="mt-4 inline-block text-lime-400 font-bold">
            Start dropping on the canvas →
          </Link>
        </div>
      )}

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {zines.map((z, i) => (
          <motion.li
            key={z.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link
              href={`/archive/${z.id}`}
              className={`block rounded-2xl border-2 border-black bg-gradient-to-br ${z.cover_gradient} p-5 shadow-[4px_4px_0_#000] hover:translate-y-0.5 transition`}
            >
              <p className="text-xs font-bold uppercase text-black/60">locked</p>
              <h2 className="mt-1 text-lg font-black text-black line-clamp-2">{z.title}</h2>
              <p className="mt-2 text-sm text-black/70 line-clamp-2">
                {z.narrative_summary}
              </p>
              <p className="mt-4 text-xs text-black/50">
                {z.elements_snapshot?.length ?? 0} drops ·{" "}
                {new Date(z.locked_at).toLocaleDateString()}
              </p>
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
