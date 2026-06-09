"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import type { SquadMemory } from "@/lib/api";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:4000";

export function useSocket(
  roomId: string | null,
  onMemoryAdded?: (memory: SquadMemory) => void,
) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [presence, setPresence] = useState(1);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [aiProgress, setAiProgress] = useState<{ progress: number; message: string } | null>(
    null,
  );
  const [unlockCapsuleId, setUnlockCapsuleId] = useState<string | null>(null);
  const [reactions, setReactions] = useState<{ emoji: string; at: number }[]>([]);
  const onMemoryAddedRef = useRef(onMemoryAdded);
  onMemoryAddedRef.current = onMemoryAdded;

  useEffect(() => {
    if (!roomId) return;
    const s = io(WS_URL, { transports: ["websocket", "polling"] });
    setSocket(s);
    s.emit("join-room", roomId);

    s.on("presence", (d: { count: number }) => setPresence(d.count));
    s.on("countdown", (d: { secondsLeft: number }) => setCountdown(d.secondsLeft));
    s.on("ai-progress", (d: { progress: number; message: string }) => setAiProgress(d));
    s.on("capsule-unlock", (d: { capsuleId: string }) => setUnlockCapsuleId(d.capsuleId));
    s.on("reaction", (d: { emoji: string }) => {
      setReactions((prev) => [...prev, { emoji: d.emoji, at: Date.now() }].slice(-12));
    });
    s.on("memory-added", (d: { memory: SquadMemory }) => {
      onMemoryAddedRef.current?.(d.memory);
    });

    return () => {
      s.emit("leave-room", roomId);
      s.disconnect();
    };
  }, [roomId]);

  const sendReaction = useCallback(
    (emoji: string) => {
      if (socket && roomId) socket.emit("reaction", { roomId, emoji });
    },
    [socket, roomId],
  );

  return {
    presence,
    countdown,
    aiProgress,
    unlockCapsuleId,
    reactions,
    sendReaction,
    clearUnlock: () => setUnlockCapsuleId(null),
  };
}
