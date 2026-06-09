"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { backendApi, getAccessToken, type Room, type Memory } from "@/lib/api";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";
import { CreateSquadModal } from "@/components/dashboard/CreateSquadModal";
import { Button } from "@/components/ui/Button";
import { DoodleBlob } from "@/components/decor/DoodleSprites";

const CURRENT_KEY = "capsule_current_room";

export default function DashboardPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [memoryCount, setMemoryCount] = useState(0);
  const [recentPreview, setRecentPreview] = useState<Memory[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [joining, setJoining] = useState(false);

  const load = async () => {
    const { rooms: r } = await backendApi.rooms();
    setRooms(r);
    const savedId = localStorage.getItem(CURRENT_KEY);
    const active =
      r.find((x) => x.id === savedId) ??
      r.find((x) => x.status === "collecting") ??
      r[0] ??
      null;
    setCurrentRoom(active);
    if (active) {
      localStorage.setItem(CURRENT_KEY, active.id);
      try {
        const { memories } = await backendApi.myMemories(active.id);
        setMemoryCount(memories.length);
        setRecentPreview(memories.slice(-3).reverse());
      } catch {
        setMemoryCount(0);
        setRecentPreview([]);
      }
    }
  };

  useEffect(() => {
    (async () => {
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseBrowserClient();
        const { data } = await supabase?.auth.getSession() ?? { data: { session: null } };
        if (!data.session) {
          router.replace("/login");
          return;
        }
        if (!data.session.user.email_confirmed_at) {
          router.replace(
            `/verify-email?email=${encodeURIComponent(data.session.user.email ?? "")}`,
          );
          return;
        }
      } else {
        const token = await getAccessToken();
        if (!token) {
          router.replace("/login");
          return;
        }
      }
      load().catch(() => router.replace("/login"));
    })();
  }, [router]);

  const handleJoinSquad = async () => {
    if (!inviteCode.trim()) return;
    setJoining(true);
    setJoinError("");
    try {
      const { room } = await backendApi.joinRoom(inviteCode.trim());
      localStorage.setItem(CURRENT_KEY, room.id);
      await load();
      router.push(`/capsule/${room.id}`);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : "Could not join squad");
    } finally {
      setJoining(false);
    }
  };

  const handleCreateSquad = async (name: string) => {
    const { room } = await backendApi.createRoom(name);
    localStorage.setItem(CURRENT_KEY, room.id);
    await load();
    router.push(`/capsule/${room.id}`);
  };

  const otherSquads = rooms.filter((r) => r.id !== currentRoom?.id);

  return (
    <div className="max-w-4xl mx-auto bg-[#F1E2D1] min-h-[70vh]">
      <header className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-body">Your space</h1>
        <p className="mt-2 text-muted font-medium">
          Pick up where you left off or start something new with your squad.
        </p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -4 }}
          className="glass-card rounded-3xl p-6 sm:p-8 min-h-[300px] flex flex-col"
        >
          <p className="text-sm font-semibold text-accent">Your current creation</p>
          {currentRoom ? (
            <>
              <h2 className="mt-2 text-2xl font-bold text-body">{currentRoom.name}</h2>
              <p className="mt-1 text-sm font-medium text-body opacity-80">
                {memoryCount} {memoryCount === 1 ? "memory" : "memories"} saved this week
              </p>
              <p className="text-xs text-muted mt-1 capitalize">Status: {currentRoom.status}</p>
              {recentPreview.length > 0 ? (
                <ul className="mt-4 space-y-2 flex-1">
                  {recentPreview.map((m) => (
                    <li
                      key={m.id}
                      className="rounded-2xl bg-white px-4 py-2.5 text-sm font-medium text-body truncate border border-[#DCC3AA]"
                    >
                      <span className="text-accent font-semibold capitalize mr-2">
                        {m.content_type}
                      </span>
                      {m.content || "Media attached"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-6 text-sm font-medium text-muted flex-1">
                  No memories yet — open your capsule and add your first drop.
                </p>
              )}
              <Link href={`/capsule/${currentRoom.id}`} className="mt-6 block">
                <Button variant="primary" className="w-full text-center">
                  Continue creating
                </Button>
              </Link>
            </>
          ) : (
            <p className="mt-4 text-muted font-medium flex-1">Create a squad to get started.</p>
          )}
        </motion.div>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          whileHover={{ y: -4, scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setModalOpen(true)}
          className="glass-card rounded-3xl p-6 sm:p-8 min-h-[300px] flex flex-col items-center justify-center text-center border-2 border-dashed border-[#810B38]/40 hover:border-[#810B38] transition-colors cursor-pointer group"
        >
          <div className="group-hover:scale-110 transition-transform">
            <DoodleBlob size={72} />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-body">Create new squad</h2>
          <p className="mt-2 text-sm font-medium text-muted max-w-xs">
            Spin up a fresh capsule for a new friend group or a new week.
          </p>
          <span className="mt-6 text-sm font-semibold text-accent group-hover:underline">
            Tap to begin
          </span>
        </motion.button>
      </div>

      {rooms.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-body">Your squads</h2>
          <p className="mt-1 text-sm font-medium text-muted mb-4">
            Open any squad you&apos;ve created — including previous ones.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {rooms.map((r, i) => (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                  r.id === currentRoom?.id ? "ring-2 ring-[#810B38]/50" : ""
                }`}
              >
                <div>
                  <p className="font-bold text-body">{r.name}</p>
                  <p className="text-xs font-medium text-muted mt-0.5 capitalize">
                    {r.status} · Invite {r.invite_code}
                  </p>
                  {r.id === currentRoom?.id && (
                    <span className="inline-block mt-1 text-xs font-semibold text-accent">
                      Current
                    </span>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link
                    href={`/capsule/${r.id}`}
                    className="btn-primary px-4 py-2 text-sm inline-block text-center"
                    onClick={() => localStorage.setItem(CURRENT_KEY, r.id)}
                  >
                    Open squad
                  </Link>
                </div>
              </motion.li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10 glass-card rounded-3xl p-6">
        <h2 className="text-lg font-bold text-body">Join a friend&apos;s squad</h2>
        <p className="mt-1 text-sm text-muted">
          Enter their invite code to collaborate on the same capsule (per doc: invite link / capsule ID).
        </p>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            placeholder="Invite code e.g. VIBES42"
            className="flex-1 rounded-2xl border border-[#DCC3AA] bg-white/80 px-4 py-3 text-sm uppercase tracking-widest"
          />
          <Button
            variant="outline"
            disabled={joining || !inviteCode.trim()}
            onClick={handleJoinSquad}
          >
            {joining ? "Joining…" : "Join squad"}
          </Button>
        </div>
        {joinError && <p className="mt-2 text-sm text-[#810B38]">{joinError}</p>}
      </section>

      {otherSquads.length > 0 && currentRoom && (
        <p className="mt-4 text-xs text-muted text-center">
          Tip: Use &quot;Open squad&quot; to jump back into {otherSquads.map((s) => s.name).join(", ")}.
        </p>
      )}

      <CreateSquadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreateSquad}
      />
    </div>
  );
}
