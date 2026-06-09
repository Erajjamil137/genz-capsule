"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { WeeklyCapsule } from "@/lib/api";
import { exportPdf, exportPng, exportStoryTxt, exportZip } from "@/lib/export";
import { Button } from "@/components/ui/Button";

export function ExportModal({
  open,
  onClose,
  capsule,
}: {
  open: boolean;
  onClose: () => void;
  capsule: WeeklyCapsule;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    try {
      await fn();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Export failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#541A1A]/25 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card w-full max-w-md rounded-3xl p-8"
          >
            <h3 className="text-xl font-semibold text-[#541A1A]">Download your capsule</h3>
            <p className="mt-1 text-sm text-[#541A1A]/65">Save to your device</p>
            <div className="mt-6 grid gap-2">
              {[
                ["PNG mood board", () => exportPng("mood-board-export", `${capsule.id}.png`)],
                ["PDF scrapbook", () => exportPdf("mood-board-export", capsule)],
                ["ZIP archive", () => exportZip(capsule)],
                ["Story (.txt)", () => exportStoryTxt(capsule)],
              ].map(([label, fn]) => (
                <button
                  key={label as string}
                  type="button"
                  disabled={!!busy}
                  onClick={() => run(label as string, fn as () => Promise<void>)}
                  className="rounded-2xl bg-white/70 border border-[#DCC3AA] px-4 py-3 text-left text-sm font-medium text-[#541A1A] hover:bg-white transition-colors disabled:opacity-50"
                >
                  {busy === label ? "Preparing…" : `Download ${label}`}
                </button>
              ))}
            </div>
            <Button variant="ghost" onClick={onClose} className="mt-4 w-full">
              Close
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
