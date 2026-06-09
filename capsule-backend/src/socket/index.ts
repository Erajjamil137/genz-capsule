import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import type { SquadMemory } from "../types.js";

export function initSocket(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    socket.on("join-room", (roomId: string) => {
      socket.join(`room:${roomId}`);
      io.to(`room:${roomId}`).emit("presence", {
        userId: socket.id,
        action: "joined",
        count: io.sockets.adapter.rooms.get(`room:${roomId}`)?.size ?? 1,
      });
    });

    socket.on("leave-room", (roomId: string) => {
      socket.leave(`room:${roomId}`);
    });

    socket.on("reaction", (data: { roomId: string; emoji: string }) => {
      io.to(`room:${data.roomId}`).emit("reaction", {
        emoji: data.emoji,
        from: socket.id,
        at: Date.now(),
      });
    });
  });

  return {
    io,
    emitCountdown(roomId: string, payload: { secondsLeft: number }) {
      io.to(`room:${roomId}`).emit("countdown", payload);
    },
    emitUnlock(roomId: string, capsuleId: string) {
      io.to(`room:${roomId}`).emit("capsule-unlock", { capsuleId, at: Date.now() });
    },
    emitAiProgress(roomId: string, progress: number, message: string) {
      io.to(`room:${roomId}`).emit("ai-progress", { progress, message });
    },
    emitMemoryAdded(roomId: string, memory: SquadMemory) {
      io.to(`room:${roomId}`).emit("memory-added", { memory });
    },
  };
}

export type SocketHub = ReturnType<typeof initSocket>;
