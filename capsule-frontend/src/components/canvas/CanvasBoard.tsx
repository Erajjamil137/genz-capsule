"use client";

import { useCallback, useRef, useState } from "react";
import { CanvasCard } from "./CanvasCard";
import type { CanvasElement } from "@/lib/types";

interface Props {
  elements: CanvasElement[];
  locked: boolean;
  onUpdate: (id: string, patch: Partial<CanvasElement>) => void;
  onDelete: (id: string) => void;
}

export function CanvasBoard({ elements, locked, onUpdate, onDelete }: Props) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const toPercent = useCallback((clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(2, Math.min(92, x)),
      y: Math.max(2, Math.min(88, y)),
    };
  }, []);

  const onPointerDown = useCallback(
    (id: string, e: React.PointerEvent) => {
      if (locked) return;
      const el = elements.find((x) => x.id === id);
      if (!el || !boardRef.current) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        id,
        startX: e.clientX,
        startY: e.clientY,
        origX: el.x_percent,
        origY: el.y_percent,
      };
      setSelectedId(id);
      onUpdate(id, { z_index: Math.max(...elements.map((x) => x.z_index), 0) + 1 });
    },
    [elements, locked, onUpdate],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || !boardRef.current) return;
      const rect = boardRef.current.getBoundingClientRect();
      const dx = ((e.clientX - drag.startX) / rect.width) * 100;
      const dy = ((e.clientY - drag.startY) / rect.height) * 100;
      onUpdate(drag.id, {
        x_percent: Math.max(2, Math.min(92, drag.origX + dx)),
        y_percent: Math.max(2, Math.min(88, drag.origY + dy)),
      });
    },
    [onUpdate],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (dragRef.current) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          /* */
        }
        dragRef.current = null;
      }
    },
    [],
  );

  return (
    <div
      ref={boardRef}
      className="relative min-h-[calc(100dvh-12rem)] w-full overflow-hidden rounded-2xl border-2 border-white/10 bg-[radial-gradient(circle_at_20%_30%,#3b0764_0%,transparent_50%),radial-gradient(circle_at_80%_70%,#831843_0%,transparent_45%),linear-gradient(160deg,#0f0f14_0%,#1a0a2e_100%)] shadow-inner"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onClick={() => setSelectedId(null)}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)
          `,
          backgroundSize: "32px 32px",
        }}
      />
      {elements.map((el) => (
        <CanvasCard
          key={el.id}
          element={el}
          locked={locked}
          selected={selectedId === el.id}
          onSelect={() => setSelectedId(el.id)}
          onPointerDown={(e) => onPointerDown(el.id, e)}
          onDelete={() => onDelete(el.id)}
        />
      ))}
      {elements.length === 0 && (
        <p className="absolute inset-0 flex items-center justify-center text-center text-white/40 text-sm px-8">
          Drop a thought, meme, or photo — drag it anywhere on the canvas
        </p>
      )}
    </div>
  );
}
