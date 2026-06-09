"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CanvasBoard } from "@/components/canvas/CanvasBoard";
import { Toolbar } from "@/components/canvas/Toolbar";
import { TelemetryPanel } from "@/components/canvas/TelemetryPanel";
import { useCanvas } from "@/hooks/useCanvas";
import type { ElementType } from "@/lib/types";

export function RoomWorkspace({ slug }: { slug: string }) {
  const router = useRouter();
  const {
    room,
    elements,
    loading,
    demo,
    telemetry,
    createElement,
    updateElement,
    deleteElement,
    aiCluster,
    lockWeek,
  } = useCanvas(slug);

  const [author, setAuthor] = useState("you");
  const [locking, setLocking] = useState(false);
  const locked = room?.status === "locked";

  const handleUpdate = useCallback(
    (id: string, patch: Parameters<typeof updateElement>[1]) => {
      updateElement(id, patch);
    },
    [updateElement],
  );

  const handleAdd = useCallback(
    async (type: ElementType, content?: string, mediaUrl?: string) => {
      await createElement({
        element_type: type,
        content: content ?? null,
        media_url: mediaUrl ?? null,
        author_name: author || "anon",
        x_percent: 15 + Math.random() * 50,
        y_percent: 15 + Math.random() * 45,
        rotation: (Math.random() - 0.5) * 14,
        scale: 0.95 + Math.random() * 0.15,
        z_index: elements.length + 2,
      });
    },
    [createElement, author, elements.length],
  );

  const handleLock = async () => {
    if (!confirm("Lock this week? Canvas compiles into a zine and resets.")) return;
    setLocking(true);
    const zine = await lockWeek();
    setLocking(false);
    if (zine?.id) router.push(`/archive/${zine.id}`);
    else router.push("/archive");
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
          className="h-12 w-12 rounded-full border-4 border-fuchsia-500 border-t-transparent"
        />
      </div>
    );
  }

  if (!room) {
    return (
      <p className="text-center text-white/60 py-20">
        Room not found.{" "}
        <Link href="/" className="text-lime-400 underline">
          Go home
        </Link>
      </p>
    );
  }

  const weekEnd = new Date(room.week_end);
  const daysLeft = Math.max(
    0,
    Math.ceil((weekEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
  );

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      <div className="flex-1 min-w-0 space-y-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-fuchsia-400">capsule room</p>
            <h1 className="text-2xl sm:text-3xl font-black text-white">{room.name}</h1>
            <p className="text-sm text-white/50 mt-1">
              {daysLeft}d until lock · {elements.length} drops
              {demo && " · demo mode (add Supabase in .env.local)"}
            </p>
          </div>
          <Link
            href="/archive"
            className="text-sm font-bold text-lime-400 hover:underline"
          >
            past zines →
          </Link>
        </header>

        <Toolbar
          locked={locked}
          authorName={author}
          onAuthorChange={setAuthor}
          onAdd={handleAdd}
          onCluster={aiCluster}
          onLock={handleLock}
          locking={locking}
        />

        <CanvasBoard
          elements={elements}
          locked={locked}
          onUpdate={handleUpdate}
          onDelete={deleteElement}
        />
      </div>

      <TelemetryPanel events={telemetry} demo={demo} />
    </div>
  );
}
