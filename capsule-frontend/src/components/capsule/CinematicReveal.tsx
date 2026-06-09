"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { WeeklyCapsule } from "@/lib/api";
import { AiMoodBoard } from "./AiMoodBoard";
import { MoodChart } from "./MoodChart";
import { ExportModal } from "./ExportModal";
import { themeFromCapsule } from "@/lib/themes";

export function CinematicReveal({ capsule }: { capsule: WeeklyCapsule }) {
  const [act, setAct] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);
  const theme = themeFromCapsule(capsule.theme, capsule.color_palette);

  useEffect(() => {
    const timers = [
      setTimeout(() => setAct(1), 800),
      setTimeout(() => setAct(2), 2800),
      setTimeout(() => setAct(3), 4800),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className={`min-h-screen bg-gradient-to-b ${theme.bg}`}>
      <AnimatePresence mode="wait">
        {act === 0 && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center"
          >
            <motion.p
              initial={{ letterSpacing: "0.5em", opacity: 0 }}
              animate={{ letterSpacing: "0.2em", opacity: 1 }}
              className="text-sm font-medium text-[#F1E2D1]/70"
            >
              This week
            </motion.p>
            <motion.h1
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-4 text-4xl sm:text-6xl font-bold text-[#F1E2D1]"
            >
              {capsule.title}
            </motion.h1>
          </motion.div>
        )}

        {act >= 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8 px-4 py-8 max-w-5xl mx-auto"
          >
            {act >= 1 && (
              <motion.blockquote
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-lg sm:text-2xl leading-relaxed text-[#F1E2D1]/95 font-light italic border-l-4 border-[#DCC3AA] pl-6"
              >
                {capsule.story}
              </motion.blockquote>
            )}

            {act >= 2 && (
              <>
                <p className={`text-sm ${theme.accent}`}>{capsule.vibe_summary}</p>
                <MoodChart distribution={capsule.mood_distribution} />
                <AiMoodBoard capsule={capsule} />
              </>
            )}

            {act >= 3 && capsule.playlist && (
              <div className="glass-card rounded-3xl p-6">
                <p className="text-sm font-medium text-[#810B38] mb-2">
                  Playlist of the week
                </p>
                <p className="text-sm text-[#541A1A]/75 mb-4">{capsule.playlist.vibe_description}</p>
                <ul className="text-sm text-[#541A1A]/60 mb-4 space-y-1">
                  {capsule.playlist.track_names.map((t) => (
                    <li key={t}>♫ {t}</li>
                  ))}
                </ul>
                {capsule.playlist.spotify_url && (
                  <iframe
                    title="Spotify"
                    src={capsule.playlist.spotify_url}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="rounded-xl"
                  />
                )}
              </div>
            )}

            {act >= 3 && (
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="w-full rounded-full bg-[#810B38] py-4 font-semibold text-[#F1E2D1] shadow-[var(--shadow-lift)] hover:scale-[1.02] transition-transform"
              >
                Download capsule to your device
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} capsule={capsule} />
    </div>
  );
}
