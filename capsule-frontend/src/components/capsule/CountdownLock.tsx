"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function CountdownLock({
  weekEnd,
  status,
  wsSeconds,
}: {
  weekEnd: string;
  status: string;
  wsSeconds?: number | null;
}) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, Math.floor((new Date(weekEnd).getTime() - Date.now()) / 1000));
      setSeconds(wsSeconds ?? left);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [weekEnd, wsSeconds]);

  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const isCollecting = status === "collecting";
  const underDay = seconds < 86400;

  return (
    <motion.div
      className="glass-card rounded-3xl p-6 text-center"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="inline-flex items-center gap-2 rounded-full bg-[#810B38]/10 px-4 py-1.5 text-sm font-medium text-[#810B38]">
        <span aria-hidden>🔒</span>
        Locks when the timer ends — not before
      </div>
      <p className="mt-4 text-sm font-medium text-muted">
        {isCollecting
          ? underDay
            ? "Demo mode: capsule closes in about 1 hour"
            : "Time until reveal"
          : `Status: ${status}`}
      </p>
      <div className="mt-3 flex justify-center gap-3 sm:gap-4 font-bold text-2xl sm:text-3xl text-body tabular-nums">
        {d > 0 && (
          <>
            <span>{d}d</span>
            <span className="text-[#DCC3AA]">:</span>
          </>
        )}
        <span>{h}h</span>
        <span className="text-[#DCC3AA]">:</span>
        <span>{m}m</span>
        <span className="text-[#DCC3AA]">:</span>
        <span>{s}s</span>
      </div>
      {isCollecting && (
        <p className="mt-4 text-xs font-medium text-muted max-w-sm mx-auto leading-relaxed">
          Your squad cannot unlock early. When the timer hits zero, the capsule seals and
          AI builds your weekly scrapbook automatically.
        </p>
      )}
    </motion.div>
  );
}
