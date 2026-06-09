"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { backendApi, MOOD_OPTIONS, type UploadMemoryBody } from "@/lib/api";
import { Button } from "@/components/ui/Button";

const CONTENT_TYPES = [
  { id: "text", label: "Note", icon: "✏️" },
  { id: "goal", label: "Goal", icon: "🎯" },
  { id: "tweet", label: "Tweet", icon: "🐦" },
  { id: "spotify", label: "Song", icon: "🎵" },
  { id: "youtube", label: "YouTube", icon: "▶️" },
  { id: "image", label: "Image", icon: "📸" },
  { id: "screenshot", label: "Screenshot", icon: "📱" },
  { id: "meme", label: "Meme", icon: "😂" },
  { id: "movie", label: "Movie", icon: "🎬" },
] as const;

interface Props {
  roomId: string;
  onUpload: (body: UploadMemoryBody) => Promise<void>;
  disabled?: boolean;
}

export function MemoryDump({ roomId, onUpload, disabled = false }: Props) {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [moods, setMoods] = useState<string[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleMood = (m: string) => {
    setMoods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  const handleFile = (file: File) => {
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    if (!selectedType) setSelectedType("image");
  };

  const canSave =
    !disabled &&
    selectedType !== null &&
    (content.trim().length > 0 || preview !== null);

  const submit = async () => {
    if (!selectedType || !canSave) return;
    setLoading(true);
    try {
      let mediaUrl: string | undefined;
      if (selectedFile) {
        mediaUrl = await backendApi.uploadMedia(selectedFile);
      }

      await onUpload({
        room_id: roomId,
        content_type: selectedType,
        content: content.trim() || undefined,
        media_url: mediaUrl,
        mood_tags: moods,
      });
      setContent("");
      setMoods([]);
      setPreview(null);
      setSelectedFile(null);
      setSelectedType(null);
      if (fileRef.current) fileRef.current.value = "";
    } finally {
      setLoading(false);
    }
  };

  const needsImage = selectedType === "image" || selectedType === "screenshot";

  return (
    <motion.div layout className="glass-card rounded-3xl p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-body">Memory dump</h2>
      {disabled ? (
        <p className="mt-2 rounded-2xl bg-[#810B38]/10 px-4 py-3 text-sm font-medium text-[#810B38]">
          This capsule is sealing or revealing — refresh in a moment to start the new week.
        </p>
      ) : (
        <p className="mt-1 text-sm font-medium text-muted">
          Choose what you&apos;re saving first — nothing is selected by default.
        </p>
      )}

      <p className="mt-6 text-sm font-medium text-[#810B38]">What are you storing?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {CONTENT_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSelectedType(t.id);
              if (t.id !== "image" && t.id !== "screenshot") {
                setPreview(null);
                setSelectedFile(null);
              }
            }}
            className={`chip ${selectedType === t.id ? "chip-selected" : "chip-unselected"}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {selectedType ? (
          <motion.div
            key={selectedType}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 overflow-hidden"
          >
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                selectedType === "spotify"
                  ? "Paste your Spotify link or song name…"
                  : selectedType === "tweet"
                    ? "Paste tweet text or link…"
                    : "Write your memory, caption, or link…"
              }
              className="w-full rounded-2xl border border-[#DCC3AA] bg-white/80 px-4 py-3 text-sm text-[#541A1A] min-h-[100px] focus:border-[#810B38] focus:outline-none focus:ring-2 focus:ring-[#810B38]/15 placeholder:text-[#541A1A]/35"
            />

            {needsImage && (
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="mt-3 text-sm font-medium text-[#810B38] hover:underline"
                >
                  Attach image file
                </button>
                {preview && (
                  <img
                    src={preview}
                    alt=""
                    className="mt-3 max-h-36 rounded-2xl object-cover border border-[#DCC3AA]"
                  />
                )}
              </>
            )}

            <p className="mt-5 text-sm font-medium text-[#541A1A]/70">Mood tags (optional)</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMood(m)}
                  className={`chip capitalize ${
                    moods.includes(m) ? "chip-selected" : "chip-unselected"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 rounded-2xl bg-[#DCC3AA]/30 px-4 py-3 text-sm text-[#541A1A]/60 text-center"
          >
            Select a type above to unlock the form
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-6">
        <Button
          variant="primary"
          disabled={!canSave || loading}
          onClick={submit}
          className="w-full"
        >
          {loading ? "Saving…" : "Save memory privately"}
        </Button>
        <p className="mt-2 text-center text-xs text-[#541A1A]/50">
          Only you can see this until the capsule locks at week end
        </p>
      </div>
    </motion.div>
  );
}
