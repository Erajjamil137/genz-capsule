"use client";

import { useCallback, useEffect, useRef } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CanvasElement, SyncEvent } from "@/lib/types";

const CHANNEL_NAME = "genz-capsule-sync";

export function useCanvasSync(
  roomId: string | null,
  onEvent: (event: SyncEvent) => void,
) {
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const broadcast = useCallback((event: SyncEvent) => {
    if (typeof window === "undefined") return;
    try {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.postMessage(event);
      bc.close();
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!roomId) return;

    const bc =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(CHANNEL_NAME)
        : null;

    const handler = (msg: MessageEvent<SyncEvent>) => {
      onEventRef.current(msg.data);
    };
    bc?.addEventListener("message", handler);

    const supabase = getSupabaseBrowserClient();
    let channel: ReturnType<NonNullable<typeof supabase>["channel"]> | null = null;

    if (supabase) {
      channel = supabase
        .channel(`room-${roomId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "canvas_elements",
            filter: `room_id=eq.${roomId}`,
          },
          (payload) => {
            if (payload.eventType === "INSERT" && payload.new) {
              onEventRef.current({
                type: "element:create",
                payload: payload.new as CanvasElement,
              });
            } else if (payload.eventType === "UPDATE" && payload.new) {
              onEventRef.current({
                type: "element:move",
                payload: payload.new as CanvasElement,
              });
            } else if (payload.eventType === "DELETE" && payload.old) {
              const old = payload.old as { id: string; room_id: string };
              onEventRef.current({
                type: "element:delete",
                payload: { id: old.id, room_id: old.room_id },
              });
            }
          },
        )
        .subscribe();
    }

    return () => {
      bc?.removeEventListener("message", handler);
      bc?.close();
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [roomId]);

  return { broadcast };
}
