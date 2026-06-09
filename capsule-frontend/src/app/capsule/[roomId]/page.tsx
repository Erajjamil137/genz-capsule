"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MemoryDump } from "@/components/memory/MemoryDump";
import { CountdownLock } from "@/components/capsule/CountdownLock";
import { backendApi, getAccessToken, type SquadMemory, type Room } from "@/lib/api";
import { useSocket } from "@/hooks/useSocket";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";

export default function CapsuleRoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [memories, setMemories] = useState<SquadMemory[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const autoLockTriggered = useRef(false);

  const mergeMemory = useCallback(
    (incoming: SquadMemory) => {
      setMemories((prev) => {
        if (prev.some((m) => m.id === incoming.id)) return prev;
        return [
          ...prev,
          {
            ...incoming,
            is_mine: currentUserId ? incoming.user_id === currentUserId : incoming.is_mine,
          },
        ];
      });
    },
    [currentUserId],
  );

  const { presence, aiProgress, unlockCapsuleId, reactions, sendReaction } = useSocket(
    roomId,
    mergeMemory,
  );

  const load = useCallback(async () => {
    const token = await getAccessToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase?.auth.getUser() ?? { data: { user: null } };
      setCurrentUserId(data.user?.id ?? null);
    }

    try {
      const { room: r } = await backendApi.room(roomId);
      setRoom(r);
      const { memories: m } = await backendApi.squadMemories(roomId);
      setMemories(m);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (
        message.includes("Invalid token") ||
        message.includes("Unauthorized") ||
        message.includes("email not verified")
      ) {
        router.replace("/login");
        return;
      }
      throw err;
    }
  }, [roomId, router]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (unlockCapsuleId) router.push(`/weekly-reveal/${unlockCapsuleId}`);
  }, [unlockCapsuleId, router]);

  useEffect(() => {
    if (!room || room.status !== "collecting" || autoLockTriggered.current) return;

    const check = () => {
      const left = new Date(room.week_end).getTime() - Date.now();
      if (left <= 0 && !autoLockTriggered.current) {
        autoLockTriggered.current = true;
        backendApi
          .lockRoom(roomId)
          .then(({ capsule }) => router.push(`/weekly-reveal/${capsule.id}`))
          .catch(() => {
            autoLockTriggered.current = false;
          });
      }
    };

    check();
    const id = setInterval(check, 2000);
    return () => clearInterval(id);
  }, [room, roomId, router]);

  const onUpload = async (body: Parameters<typeof backendApi.uploadMemory>[0]) => {
    const { memory } = await backendApi.uploadMemory(body);
    mergeMemory(memory);
  };

  if (!room) {
    return (
      <p className="text-center text-[#541A1A]/50 py-20">Loading your capsule…</p>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto bg-[#F1E2D1]">
      <header>
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-accent hover:underline"
        >
          ← Back to dashboard
        </Link>
        <h1 className="mt-2 text-3xl font-bold text-body">{room.name}</h1>
        <p className="mt-1 text-sm font-medium text-muted">
          {presence} {presence === 1 ? "friend" : "friends"} online now · Invite{" "}
          <span className="font-mono tracking-widest text-accent">{room.invite_code}</span>
        </p>
      </header>

      <CountdownLock weekEnd={room.week_end} status={room.status} />

      <AnimatePresence>
        {aiProgress && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="glass-card rounded-3xl p-5 border-[#810B38]/20"
          >
            <p className="text-sm font-medium text-[#541A1A]">{aiProgress.message}</p>
            <div className="mt-3 h-2 rounded-full bg-[#DCC3AA]/50 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-[#810B38]"
                animate={{ width: `${aiProgress.progress}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <MemoryDump
            roomId={roomId}
            onUpload={onUpload}
            disabled={room.status !== "collecting"}
          />
        </div>

        <div className="lg:col-span-2 glass-card rounded-3xl p-6 flex flex-col min-h-[320px]">
          <h2 className="text-lg font-semibold text-body">Squad feed</h2>
          <p className="mt-1 text-sm font-medium text-muted">
            {memories.length} {memories.length === 1 ? "drop" : "drops"} from your squad this week
          </p>
          <ul className="mt-4 space-y-3 flex-1 overflow-y-auto max-h-[360px] pr-1">
            {memories.length === 0 ? (
              <li className="rounded-2xl bg-[#DCC3AA]/25 p-6 text-center text-sm text-[#541A1A]/50">
                Be the first to add something — your squad will see it here live.
              </li>
            ) : (
              memories.map((m) => (
                <li
                  key={m.id}
                  className={`rounded-2xl border p-4 overflow-hidden ${
                    m.is_mine
                      ? "border-[#810B38]/40 bg-white/70"
                      : "border-[#DCC3AA]/60 bg-white/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#810B38] capitalize">
                      {m.content_type}
                    </p>
                    <span className="text-xs font-medium text-[#541A1A]/55">
                      {m.is_mine ? "You" : m.author_name}
                    </span>
                  </div>
                  {m.media_url && m.content_type === "image" && (
                    <img
                      src={m.media_url}
                      alt=""
                      className="mt-2 max-h-28 w-full rounded-xl object-cover"
                    />
                  )}
                  <p className="mt-1 text-sm text-[#541A1A]/80 line-clamp-3">
                    {m.content || (m.media_url ? "Media attached" : "")}
                  </p>
                  {m.mood_tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {m.mood_tags.map((t) => (
                        <span
                          key={t}
                          className="text-xs rounded-full bg-[#810B38]/10 text-[#810B38] px-2 py-0.5 capitalize"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-5">
        <p className="text-sm font-medium text-[#541A1A] mb-3">Send a reaction</p>
        <div className="flex gap-2 flex-wrap">
          {["🔥", "💫", "😭", "🫶", "✨"].map((emoji) => (
            <motion.button
              key={emoji}
              type="button"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => sendReaction(emoji)}
              className="rounded-2xl bg-white/70 border border-[#DCC3AA] px-4 py-2 text-xl shadow-sm"
            >
              {emoji}
            </motion.button>
          ))}
        </div>
        {reactions.length > 0 && (
          <p className="mt-3 text-xs text-[#541A1A]/50">
            Live: {reactions.map((r) => r.emoji).join(" ")}
          </p>
        )}
      </div>
    </div>
  );
}
