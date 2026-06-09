"use client";

import { motion } from "framer-motion";

export function MoodChart({ distribution }: { distribution: Record<string, number> }) {
  const entries = Object.entries(distribution).sort((a, b) => b[1] - a[1]);

  return (
    <div className="glass-card rounded-3xl p-6">
      <p className="text-sm font-medium text-[#810B38] mb-4">Emotional distribution</p>
      <div className="space-y-3">
        {entries.map(([mood, pct], i) => (
          <div key={mood}>
            <div className="flex justify-between text-sm capitalize mb-1">
              <span className="text-[#541A1A]">{mood}</span>
              <span className="text-[#810B38] font-medium">{Math.round(pct * 100)}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#DCC3AA]/50 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct * 100}%` }}
                transition={{ delay: i * 0.08, duration: 0.6 }}
                className="h-full rounded-full bg-[#810B38]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
