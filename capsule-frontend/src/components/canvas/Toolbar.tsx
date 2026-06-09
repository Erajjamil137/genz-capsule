"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { uploadPhoto } from "@/lib/storage/upload";
import type { ElementType } from "@/lib/types";

interface Props {
  locked: boolean;
  authorName: string;
  onAuthorChange: (name: string) => void;
  onAdd: (type: ElementType, content?: string, mediaUrl?: string) => void;
  onCluster: () => void;
  onLock: () => void;
  locking: boolean;
}

export function Toolbar({
  locked,
  authorName,
  onAuthorChange,
  onAdd,
  onCluster,
  onLock,
  locking,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);

  const submitText = (type: ElementType) => {
    if (!text.trim()) return;
    onAdd(type, text.trim());
    setText("");
  };

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadPhoto(file);
      onAdd("image", undefined, url);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (locked) {
    return (
      <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-center text-amber-200 text-sm">
        This week is locked — browse the archive flipbook
      </div>
    );
  }

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/40 p-3 backdrop-blur-md sm:flex-row sm:items-end sm:flex-wrap"
    >
      <label className="flex flex-col gap-1 text-xs text-white/60">
        your @
        <input
          value={authorName}
          onChange={(e) => onAuthorChange(e.target.value)}
          className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm text-white w-28"
          placeholder="anon"
        />
      </label>

      <div className="flex flex-1 flex-col gap-1 min-w-[200px]">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitText("text")}
          placeholder="drop a thought, lyric, or hot take..."
          className="w-full rounded-xl border-2 border-lime-400/50 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-lime-400 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => submitText("text")} accent="lime">
          + text
        </Btn>
        <Btn onClick={() => submitText("meme")} accent="violet">
          + meme
        </Btn>
        <Btn onClick={() => submitText("track")} accent="fuchsia">
          + track
        </Btn>
        <Btn
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          accent="white"
        >
          {uploading ? "..." : "+ photo"}
        </Btn>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = "";
          }}
        />
        <Btn onClick={onCluster} accent="cyan">
          ✨ AI cluster
        </Btn>
        <Btn onClick={onLock} disabled={locking} accent="amber">
          {locking ? "..." : "🔒 lock week"}
        </Btn>
      </div>
    </motion.div>
  );
}

function Btn({
  children,
  onClick,
  disabled,
  accent,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  accent: string;
}) {
  const colors: Record<string, string> = {
    lime: "bg-lime-400 text-black hover:bg-lime-300",
    violet: "bg-violet-500 text-white hover:bg-violet-400",
    fuchsia: "bg-fuchsia-500 text-white hover:bg-fuchsia-400",
    white: "bg-white text-black hover:bg-white/90",
    cyan: "bg-cyan-400 text-black hover:bg-cyan-300",
    amber: "bg-amber-400 text-black hover:bg-amber-300",
  };
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide shadow-[2px_2px_0_#000] transition disabled:opacity-50 ${colors[accent]}`}
    >
      {children}
    </button>
  );
}
