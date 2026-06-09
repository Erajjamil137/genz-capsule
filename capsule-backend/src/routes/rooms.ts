import { Router } from "express";
import { store } from "../store/index.js";
import { authOptional, authRequired } from "../middleware/auth.js";

export const roomsRouter = Router();

roomsRouter.get("/", authRequired, async (req, res) => {
  const rooms = await store.listRooms(req.user!.userId);
  res.json({ rooms });
});

roomsRouter.post("/join", authRequired, async (req, res) => {
  const { invite_code } = req.body as { invite_code?: string };
  if (!invite_code?.trim()) {
    res.status(400).json({ error: "invite_code required" });
    return;
  }
  try {
    const room = await store.joinRoomByInvite(invite_code, req.user!.userId);
    res.json({ room });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : "Could not join squad",
    });
  }
});

roomsRouter.post("/", authRequired, async (req, res) => {
  const { name } = req.body as { name?: string };
  if (!name?.trim()) {
    res.status(400).json({ error: "name required" });
    return;
  }
  const room = await store.createRoom(name.trim(), req.user!.userId);
  res.json({ room });
});

roomsRouter.get("/:id", authOptional, async (req, res) => {
  const id = String(req.params.id);
  let room = await store.getRoom(id);
  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }
  room = (await store.ensureCollecting(id)) ?? room;
  res.json({ room });
});
