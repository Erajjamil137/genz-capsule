"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import type { PastZine } from "@/lib/types";

export function ZineFlipbook({ zine }: { zine: PastZine }) {
  const [page, setPage] = useState(0);
  const elements = zine.elements_snapshot;
  const total = Math.max(1, elements.length + 1);

  const next = () => setPage((p) => Math.min(total - 1, p + 1));
  const prev = () => setPage((p) => Math.max(0, p - 1));

  return (
    <div className="mx-auto max-w-lg">
      <div
        className={`relative aspect-[3/4] rounded-2xl border-4 border-black bg-gradient-to-br ${zine.cover_gradient} shadow-[8px_8px_0_#000] overflow-hidden`}
      >
        <AnimatePresence mode="wait">
          {page === 0 ? (
            <motion.div
              key="cover"
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: -90, opacity: 0 }}
              className="absolute inset-0 flex flex-col justify-end p-8 bg-black/30"
            >
              <p className="text-xs uppercase tracking-widest text-lime-300">locked zine</p>
              <h2 className="text-3xl font-black text-white mt-2">{zine.title}</h2>
              <p className="mt-4 text-sm text-white/80 leading-relaxed">
                {zine.narrative_summary}
              </p>
              <p className="mt-auto text-xs text-white/50">
                {new Date(zine.locked_at).toLocaleString()}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={elements[page - 1]?.id ?? page}
              initial={{ x: 80, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -80, opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center p-6 bg-white/95"
            >
              <ZinePage el={elements[page - 1]} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={prev}
          disabled={page === 0}
          className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-black disabled:opacity-30"
        >
          ← prev
        </button>
        <span className="text-sm text-white/60">
          {page + 1} / {total}
        </span>
        <button
          type="button"
          onClick={next}
          disabled={page >= total - 1}
          className="rounded-lg bg-lime-400 px-4 py-2 text-sm font-bold text-black disabled:opacity-30"
        >
          next →
        </button>
      </div>
    </div>
  );
}

function ZinePage({ el }: { el: PastZine["elements_snapshot"][0] }) {
  if (!el) return null;
  if (el.element_type === "image" && el.media_url) {
    return (
      <div className="relative h-full w-full">
        <Image src={el.media_url} alt="" fill className="object-contain" unoptimized />
        <p className="absolute bottom-2 left-2 text-xs font-bold">@{el.author_name}</p>
      </div>
    );
  }
  return (
    <div className="text-center max-w-sm">
      <p className="text-xs uppercase text-violet-600 mb-2">{el.element_type}</p>
      <p className="text-xl font-bold text-black">{el.content}</p>
      <p className="mt-4 text-sm text-black/50">@{el.author_name}</p>
    </div>
  );
}
