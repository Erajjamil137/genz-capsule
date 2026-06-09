import "./preload-env.js";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { nanoid } from "nanoid";
import { authRouter } from "./routes/auth.js";
import { memoriesRouter } from "./routes/memories.js";
import { capsuleRouter } from "./routes/capsule.js";
import { roomsRouter } from "./routes/rooms.js";
import { mediaRouter } from "./routes/media.js";
import { initSocket } from "./socket/index.js";
import { setSocketHub } from "./socket/hub.js";
import { store, getStorageMode } from "./store/index.js";
import { seedDefaults } from "./seed.js";
import { capsuleWeekEnd } from "./config.js";
import { analyzeWeeklyCapsule } from "./services/ai-client.js";
import type { WeeklyCapsule } from "./types.js";

const app = express();
const httpServer = createServer(app);
const socketHub = initSocket(httpServer);
setSocketHub(socketHub);

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
  }),
);
app.use(express.json({ limit: "10mb" }));

app.get("/health", (_req, res) =>
  res.json({ ok: true, service: "capsule-backend", storage: getStorageMode() }),
);

app.use("/api/auth", authRouter);
app.use("/api", memoriesRouter);
app.use("/api", mediaRouter);
app.use("/api/rooms", roomsRouter);
app.use("/api/capsule", capsuleRouter);

app.post("/api/lock-room", async (req, res) => {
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

  await store.updateRoom(room_id, { status: "locked" });
  socketHub.emitAiProgress(room_id, 10, "Analyzing memories...");

  const memories = await store.getMemoriesForRoom(room_id, undefined, true);
  socketHub.emitAiProgress(room_id, 45, "Extracting vibes & colors...");

  const analysis = analyzeWeeklyCapsule(memories);
  socketHub.emitAiProgress(room_id, 75, "Generating cinematic story...");

  const capsule: WeeklyCapsule = {
    id: nanoid(),
    room_id,
    title: analysis.title,
    story: analysis.story,
    vibe_summary: analysis.vibe_summary,
    mood_distribution: analysis.mood_distribution,
    color_palette: analysis.color_palette,
    stickers: analysis.stickers,
    elements_layout: memories.map((m, i) => ({
      ...m,
      is_visible_to_group: true,
      x_percent: 10 + (i % 4) * 22,
      y_percent: 12 + Math.floor(i / 4) * 24,
    })),
    theme: analysis.theme,
    locked_at: new Date().toISOString(),
    playlist: analysis.playlist,
  };

  await store.saveCapsule(capsule);
  await store.revealMemories(room_id);
  await store.updateRoom(room_id, { status: "revealed" });

  socketHub.emitAiProgress(room_id, 100, "Capsule ready!");
  socketHub.emitUnlock(room_id, capsule.id);

  await store.updateRoom(room_id, {
    status: "collecting",
    week_start: new Date().toISOString(),
    week_end: capsuleWeekEnd(),
  });

  res.json({ capsule });
});

const PORT = Number(process.env.PORT ?? 4000);
httpServer.listen(PORT, async () => {
  console.log(`capsule-backend on http://localhost:${PORT}`);
  try {
    await seedDefaults();
  } catch (err) {
    console.warn("Seed skipped:", err instanceof Error ? err.message : err);
  }
});

export { socketHub };
