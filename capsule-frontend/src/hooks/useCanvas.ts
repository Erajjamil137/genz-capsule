"use client";

import { useCallback, useEffect, useState } from "react";
import type { CanvasElement, CapsuleRoom, SyncEvent } from "@/lib/types";
import { useCanvasSync } from "./useCanvasSync";

export function useCanvas(slug: string) {
  const [room, setRoom] = useState<CapsuleRoom | null>(null);
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [telemetry, setTelemetry] = useState<SyncEvent[]>([]);

  const pushTelemetry = useCallback((event: SyncEvent) => {
    setTelemetry((prev) => [event, ...prev].slice(0, 24));
  }, []);

  const handleSync = useCallback(
    (event: SyncEvent) => {
      pushTelemetry(event);
      if (event.type === "element:create") {
        setElements((prev) => {
          if (prev.some((e) => e.id === event.payload.id)) return prev;
          return [...prev, event.payload];
        });
      } else if (event.type === "element:move") {
        setElements((prev) =>
          prev.map((e) => (e.id === event.payload.id ? event.payload : e)),
        );
      } else if (event.type === "element:delete") {
        setElements((prev) => prev.filter((e) => e.id !== event.payload.id));
      } else if (event.type === "ai:cluster") {
        setElements(event.payload);
      }
    },
    [pushTelemetry],
  );

  const { broadcast } = useCanvasSync(room?.id ?? null, handleSync);

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/rooms/${encodeURIComponent(slug)}`);
    if (!res.ok) return;
    const data = await res.json();
    setRoom(data.room);
    setElements(data.elements);
    setDemo(data.demo);
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!demo) return;
    const id = setInterval(refresh, 3000);
    return () => clearInterval(id);
  }, [demo, refresh]);

  const createElement = useCallback(
    async (partial: Omit<CanvasElement, "id" | "created_at" | "updated_at" | "room_id"> & {
      element_type: CanvasElement["element_type"];
    }) => {
      if (!room) return;
      const res = await fetch("/api/elements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          room_id: room.id,
          ...partial,
        }),
      });
      const data = await res.json();
      if (data.element) {
        setElements((prev) => [...prev, data.element]);
        broadcast({ type: "element:create", payload: data.element });
        pushTelemetry({ type: "element:create", payload: data.element });
      }
      return data.element as CanvasElement;
    },
    [room, broadcast, pushTelemetry],
  );

  const updateElement = useCallback(
    async (id: string, patch: Partial<CanvasElement>) => {
      const res = await fetch(`/api/elements/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (data.element) {
        setElements((prev) => prev.map((e) => (e.id === id ? data.element : e)));
        broadcast({ type: "element:move", payload: data.element });
      }
      return data.element as CanvasElement;
    },
    [broadcast],
  );

  const deleteElement = useCallback(
    async (id: string) => {
      await fetch(`/api/elements/${id}`, { method: "DELETE" });
      setElements((prev) => prev.filter((e) => e.id !== id));
      if (room) {
        broadcast({ type: "element:delete", payload: { id, room_id: room.id } });
      }
    },
    [room, broadcast],
  );

  const aiCluster = useCallback(async () => {
    if (!room) return;
    const res = await fetch("/api/ai/cluster", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room_id: room.id }),
    });
    const data = (await res.json()) as { elements?: CanvasElement[] };
    if (data.elements) {
      const updated = data.elements;
      setElements((prev) => {
        const map = new Map<string, CanvasElement>(
          updated.map((e) => [e.id, e]),
        );
        return prev.map((e) => map.get(e.id) ?? e);
      });
      broadcast({ type: "ai:cluster", payload: data.elements });
    }
  }, [room, broadcast]);

  const lockWeek = useCallback(async () => {
    if (!room) return null;
    const res = await fetch("/api/zine/lock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room_id: room.id }),
    });
    const data = await res.json();
    return data.zine;
  }, [room]);

  return {
    room,
    elements,
    loading,
    demo,
    telemetry,
    createElement,
    updateElement,
    deleteElement,
    aiCluster,
    lockWeek,
    refresh,
  };
}
