"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { Memory, WeeklyCapsule } from "@/lib/api";
import { themeFromCapsule } from "@/lib/themes";

export function AiMoodBoard({
  capsule,
  exportId = "mood-board-export",
}: {
  capsule: WeeklyCapsule;
  exportId?: string;
}) {
  const theme = themeFromCapsule(capsule.theme, capsule.color_palette);
  const items = capsule.elements_layout ?? [];

  return (
    <div
      id={exportId}
      className={`relative min-h-[480px] overflow-hidden rounded-3xl border border-[#DCC3AA] bg-gradient-to-br ${theme.bg} p-4 sm:p-6`}
      style={{ boxShadow: "var(--shadow-soft)" }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{ background: theme.gradient }}
      />

      {capsule.stickers?.map((s, i) => (
        <motion.span
          key={s.id}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: i * 0.1, type: "spring" }}
          className="absolute text-4xl sm:text-5xl drop-shadow-lg"
          style={{ left: `${s.x_percent}%`, top: `${s.y_percent}%` }}
          title={s.label}
        >
          {s.emoji}
        </motion.span>
      ))}

      {items.map((m: Memory, i) => (
        <motion.div
          key={m.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 + i * 0.06 }}
          className={`absolute max-w-[200px] rounded-2xl border border-[#DCC3AA] p-2 shadow-sm ${theme.glass}`}
          style={{
            left: `${m.x_percent}%`,
            top: `${m.y_percent}%`,
            transform: `rotate(${m.rotation}deg) scale(${m.scale})`,
            zIndex: m.z_index + 10,
          }}
        >
          {m.media_url ? (
            <div className="relative h-24 w-32">
              <Image src={m.media_url} alt="" fill className="rounded object-cover" unoptimized />
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-[#541A1A] line-clamp-4">{m.content}</p>
          )}
          <p className="mt-1 text-[10px] text-white/50 capitalize">{m.content_type}</p>
        </motion.div>
      ))}
    </div>
  );
}
