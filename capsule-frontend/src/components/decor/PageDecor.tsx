"use client";

import { motion } from "framer-motion";
import { FloatingDoodles } from "./DoodleSprites";

export function PageDecor({ variant = "home" }: { variant?: "home" | "subtle" }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden>
      {/* Light-only ambient shapes — no dark overlays */}
      <motion.div
        className="blob-shape absolute -top-20 -right-16 h-64 w-64 rounded-full opacity-50"
        style={{ background: "#DCC3AA" }}
      />
      <motion.div
        className="blob-shape absolute top-1/4 -left-16 h-48 w-48 rounded-[45%] opacity-35"
        style={{ background: "#F1E2D1", boxShadow: "inset 0 0 0 2px #DCC3AA" }}
      />
      <motion.div
        className="blob-shape absolute bottom-10 right-1/3 h-32 w-32 rounded-full opacity-25"
        style={{ background: "#DCC3AA" }}
      />

      {variant === "home" && <FloatingDoodles />}
    </div>
  );
}
