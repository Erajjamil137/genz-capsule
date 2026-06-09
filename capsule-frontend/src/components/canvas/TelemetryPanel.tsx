"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { SyncEvent } from "@/lib/types";

export function TelemetryPanel({ events, demo }: { events: SyncEvent[]; demo: boolean }) {
  return (
    <aside className="hidden lg:flex w-72 flex-col rounded-2xl border border-emerald-500/30 bg-[#0a0f0a] font-mono text-[11px] text-emerald-400/90 overflow-hidden">
      <div className="border-b border-emerald-500/20 px-3 py-2 flex justify-between items-center">
        <span className="uppercase tracking-widest text-emerald-300">live sync</span>
        <span className={`rounded px-1.5 py-0.5 text-[9px] ${demo ? "bg-amber-500/20 text-amber-300" : "bg-lime-500/20 text-lime-300"}`}>
          {demo ? "demo" : "supabase"}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2 max-h-[calc(100dvh-14rem)]">
        <AnimatePresence initial={false}>
          {events.length === 0 && (
            <p className="text-white/30 p-2">waiting for canvas events...</p>
          )}
          {events.map((ev, i) => (
            <motion.pre
              key={`${ev.type}-${i}`}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="whitespace-pre-wrap break-all rounded bg-black/50 p-2 border border-emerald-900/50"
            >
              {JSON.stringify(ev, null, 2)}
            </motion.pre>
          ))}
        </AnimatePresence>
      </div>
    </aside>
  );
}
