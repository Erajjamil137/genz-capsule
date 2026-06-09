import type { ContentType, Memory, Room, SquadMemory, User, WeeklyCapsule } from "../types.js";

export interface DataStore {
  findUserByEmail(email: string): Promise<User | null>;
  findUserById(id: string): Promise<User | null>;
  createUser(user: User): Promise<User>;
  getRoom(id: string): Promise<Room | null>;
  ensureCollecting(id: string): Promise<Room | null>;
  getRoomBySlug(slug: string): Promise<Room | null>;
  listRooms(userId?: string): Promise<Room[]>;
  joinRoomByInvite(inviteCode: string, userId: string): Promise<Room>;
  createRoom(name: string, createdBy: string): Promise<Room>;
  createMemory(
    partial: Omit<Memory, "id" | "created_at" | "is_visible_to_group" | "ai_metadata"> & {
      ai_metadata?: Record<string, unknown>;
    },
  ): Promise<Memory>;
  getMemoriesForRoom(roomId: string, userId?: string, includeAll?: boolean): Promise<Memory[]>;
  isRoomMember(roomId: string, userId: string): Promise<boolean>;
  getSquadMemories(roomId: string, viewerUserId: string): Promise<SquadMemory[]>;
  updateRoom(id: string, patch: Partial<Room>): Promise<Room | null>;
  revealMemories(roomId: string): Promise<void>;
  saveCapsule(capsule: WeeklyCapsule): Promise<WeeklyCapsule>;
  getCapsule(id: string): Promise<WeeklyCapsule | null>;
  listCapsules(roomId?: string): Promise<WeeklyCapsule[]>;
  uploadPhoto(
    userId: string,
    file: { data: Buffer; mime: string; filename: string },
  ): Promise<string>;
}

export type { ContentType };
