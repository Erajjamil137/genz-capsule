import { Router } from "express";
import { nanoid } from "nanoid";
import { store } from "../store/index.js";
import { authRequired } from "../middleware/auth.js";
import { analyzeWeeklyCapsule } from "../services/ai-client.js";
import { capsuleWeekEnd } from "../config.js";
import type { Memory, WeeklyCapsule } from "../types.js";

export const capsuleRouter = Router();

capsuleRouter.get("/:id", async (req, res) => {
  const capsule = await store.getCapsule(req.params.id);
  if (!capsule) {
    res.status(404).json({ error: "Capsule not found" });
    return;
  }
  res.json({ capsule });
});

capsuleRouter.get("/room/:roomId/list", async (req, res) => {
  const capsules = await store.listCapsules(req.params.roomId);
  res.json({ capsules });
});

capsuleRouter.post("/generate-weekly-capsule", authRequired, async (req, res) => {
  const { room_id } = req.body as { room_id?: string };
  if (!room_id) {
    res.status(400).json({ error: "room_id required" });
    return;
  }
  const room = await store.getRoom(room_id);
  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  const toAnalyze = await store.getMemoriesForRoom(room_id, undefined, true);

  const analysis = analyzeWeeklyCapsule(toAnalyze);

  const layoutMemories: Memory[] = toAnalyze.map((m, i) => {
    const layout = analysis.layout.find((l) => l.id === m.id);
    return {
      ...m,
      is_visible_to_group: true,
      x_percent: layout?.x_percent ?? 10 + (i % 4) * 20,
      y_percent: layout?.y_percent ?? 15 + Math.floor(i / 4) * 22,
      rotation: layout?.rotation ?? m.rotation,
    };
  });

  const capsule: WeeklyCapsule = {
    id: nanoid(),
    room_id,
    title: analysis.title,
    story: analysis.story,
    vibe_summary: analysis.vibe_summary,
    mood_distribution: analysis.mood_distribution,
    color_palette: analysis.color_palette,
    stickers: analysis.stickers,
    elements_layout: layoutMemories,
    theme: analysis.theme,
    locked_at: new Date().toISOString(),
    playlist: analysis.playlist,
  };

  await store.saveCapsule(capsule);
  await store.updateRoom(room_id, { status: "revealed" });
  await store.revealMemories(room_id);

  const newWeekEnd = capsuleWeekEnd();
  await store.updateRoom(room_id, {
    status: "collecting",
    week_start: new Date().toISOString(),
    week_end: newWeekEnd,
  });

  res.json({ capsule });
});
