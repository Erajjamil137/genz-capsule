export type RoomStatus = "active" | "locked";
export type ElementType = "text" | "image" | "meme" | "track";

export interface CapsuleRoom {
  id: string;
  slug: string;
  name: string;
  status: RoomStatus;
  week_start: string;
  week_end: string;
  created_at: string;
}

export interface CanvasElement {
  id: string;
  room_id: string;
  element_type: ElementType;
  content: string | null;
  media_url: string | null;
  author_name: string;
  x_percent: number;
  y_percent: number;
  rotation: number;
  scale: number;
  z_index: number;
  created_at: string;
  updated_at: string;
}

export interface PastZine {
  id: string;
  room_id: string;
  title: string;
  narrative_summary: string | null;
  elements_snapshot: CanvasElement[];
  cover_gradient: string;
  locked_at: string;
}

export interface CreateElementInput {
  room_id: string;
  element_type: ElementType;
  content?: string;
  media_url?: string;
  author_name?: string;
  x_percent?: number;
  y_percent?: number;
  rotation?: number;
  scale?: number;
  z_index?: number;
}

export interface UpdateElementInput {
  x_percent?: number;
  y_percent?: number;
  rotation?: number;
  scale?: number;
  z_index?: number;
  content?: string;
}

export type SyncEvent =
  | { type: "element:move"; payload: CanvasElement }
  | { type: "element:create"; payload: CanvasElement }
  | { type: "element:delete"; payload: { id: string; room_id: string } }
  | { type: "room:lock"; payload: { room_id: string } }
  | { type: "ai:cluster"; payload: CanvasElement[] };
