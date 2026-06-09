import type { Memory } from "../types.js";
import type { SocketHub } from "./index.js";

let hub: SocketHub | null = null;

export function setSocketHub(socketHub: SocketHub) {
  hub = socketHub;
}

export function getSocketHub(): SocketHub | null {
  return hub;
}

export function emitMemoryAdded(roomId: string, memory: Memory, authorName: string) {
  hub?.emitMemoryAdded(roomId, {
    ...memory,
    author_name: authorName,
    is_mine: false,
  });
}
