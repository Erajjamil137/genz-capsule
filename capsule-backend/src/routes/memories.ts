import { Router } from "express";

import { store } from "../store/index.js";

import { authRequired } from "../middleware/auth.js";

import { analyzeMemoryQuick } from "../services/ai-client.js";

import { emitMemoryAdded } from "../socket/hub.js";

import type { ContentType } from "../types.js";



export const memoriesRouter = Router();



memoriesRouter.post("/upload-memory", authRequired, async (req, res) => {

  const body = req.body as {

    room_id: string;

    content_type: ContentType;

    content?: string;

    media_url?: string;

    mood_tags?: string[];

  };

  if (!body.room_id || !body.content_type) {

    res.status(400).json({ error: "room_id and content_type required" });

    return;

  }



  const member = await store.isRoomMember(body.room_id, req.user!.userId);

  if (!member) {

    res.status(403).json({ error: "Not a member of this squad" });

    return;

  }



  let room = await store.ensureCollecting(body.room_id);

  if (!room) {

    res.status(404).json({ error: "Room not found" });

    return;

  }

  if (room.status !== "collecting") {

    res.status(403).json({ error: "Room is locked — try again in a moment" });

    return;

  }



  const ai = analyzeMemoryQuick({

    content: body.content,

    content_type: body.content_type,

    mood_tags: body.mood_tags ?? [],

  });



  const memory = await store.createMemory({

    room_id: body.room_id,

    user_id: req.user!.userId,

    content_type: body.content_type,

    content: body.content ?? null,

    media_url: body.media_url ?? null,

    mood_tags: body.mood_tags ?? [],

    x_percent: 10 + Math.random() * 60,

    y_percent: 10 + Math.random() * 50,

    rotation: (Math.random() - 0.5) * 10,

    scale: 1,

    z_index: 1,

    ai_metadata: ai ?? {},

  });



  const author = await store.findUserById(req.user!.userId);

  const authorName = author?.display_name ?? "Squad mate";

  emitMemoryAdded(body.room_id, memory, authorName);



  res.json({ memory: { ...memory, author_name: authorName, is_mine: true } });

});



memoriesRouter.get("/room/:roomId/my-memories", authRequired, async (req, res) => {

  const roomId = String(req.params.roomId);

  const memories = await store.getMemoriesForRoom(roomId, req.user!.userId, false);

  res.json({ memories });

});



memoriesRouter.get("/room/:roomId/squad-memories", authRequired, async (req, res) => {

  const roomId = String(req.params.roomId);

  const userId = req.user!.userId;

  const member = await store.isRoomMember(roomId, userId);

  if (!member) {

    res.status(403).json({ error: "Not a member of this squad" });

    return;

  }

  const memories = await store.getSquadMemories(roomId, userId);

  res.json({ memories });

});



memoriesRouter.get("/room/:roomId/all", authRequired, async (req, res) => {

  const roomId = String(req.params.roomId);

  const room = await store.getRoom(roomId);

  if (!room) {

    res.status(404).json({ error: "Room not found" });

    return;

  }

  if (room.status === "collecting") {

    res.status(403).json({ error: "Capsule still locked", status: room.status });

    return;

  }

  const memories = await store.getMemoriesForRoom(roomId, undefined, true);

  res.json({ memories, room });

});


