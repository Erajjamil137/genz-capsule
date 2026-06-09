"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";

export function CreateSquadModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError("");
    try {
      await onCreate(name.trim());
      setName("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create squad");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#541A1A]/30 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card w-full max-w-md rounded-3xl p-8"
          >
            <h2 className="text-xl font-semibold text-[#541A1A]">Create new squad</h2>
            <p className="mt-2 text-sm text-[#541A1A]/70">
              Start a fresh capsule with your friends. Memories stay private until week end.
            </p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Squad name"
                className="w-full rounded-2xl border border-[#DCC3AA] bg-white/80 px-4 py-3 text-[#541A1A] placeholder:text-[#541A1A]/40 focus:border-[#810B38] focus:outline-none focus:ring-2 focus:ring-[#810B38]/20"
                required
              />
              {error && <p className="text-sm text-[#810B38]">{error}</p>}
              <div className="flex gap-3">
                <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={loading} className="flex-1">
                  {loading ? "Creating…" : "Create squad"}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
