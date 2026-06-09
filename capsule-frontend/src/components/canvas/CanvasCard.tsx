"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { CanvasElement } from "@/lib/types";

const typeStyles: Record<string, string> = {
  text: "bg-lime-300/90 text-black border-black",
  image: "bg-white/95 border-fuchsia-500 p-1",
  meme: "bg-violet-500/90 text-white border-lime-400",
  track: "bg-black/85 text-lime-300 border-lime-400 font-mono text-sm",
};

interface Props {
  element: CanvasElement;
  locked: boolean;
  selected: boolean;
  onSelect: () => void;
  onPointerDown: (e: React.PointerEvent) => void;
  onDelete: () => void;
}

export function CanvasCard({
  element,
  locked,
  selected,
  onSelect,
  onPointerDown,
  onDelete,
}: Props) {
  const style = typeStyles[element.element_type] ?? typeStyles.text;

  return (
    <motion.div
      layout
      initial={{ scale: 0, rotate: -20, opacity: 0 }}
      animate={{
        scale: element.scale,
        rotate: element.rotation,
        opacity: 1,
      }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className={`absolute touch-none select-none cursor-grab active:cursor-grabbing max-w-[min(280px,85vw)] ${
        selected ? "ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-transparent z-50" : ""
      }`}
      style={{
        left: `${element.x_percent}%`,
        top: `${element.y_percent}%`,
        zIndex: element.z_index,
        transformOrigin: "center center",
      }}
      onPointerDown={onPointerDown}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <div
        className={`relative rounded-xl border-2 shadow-[4px_4px_0_#000] ${style} ${
          locked ? "pointer-events-none opacity-80" : ""
        }`}
      >
        {!locked && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="absolute -right-2 -top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black text-xs text-white hover:bg-fuchsia-600"
            aria-label="Delete"
          >
            ×
          </button>
        )}
        <span className="absolute -left-1 -top-3 rounded bg-black px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-lime-300">
          @{element.author_name}
        </span>

        {element.element_type === "image" && element.media_url ? (
          <div className="relative h-36 w-44 overflow-hidden rounded-lg sm:h-44 sm:w-52">
            <Image
              src={element.media_url}
              alt=""
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : (
          <p className="px-3 py-2 text-sm font-medium leading-snug sm:text-base">
            {element.content}
          </p>
        )}
      </div>
    </motion.div>
  );
}
