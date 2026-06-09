import {
  analyzeMood,
  generateWeeklyCapsule,
  type FullAnalysis,
  type MemoryLike,
} from "./ai-engine.js";

export type { FullAnalysis };

export function analyzeWeeklyCapsule(memories: unknown[]): FullAnalysis {
  return generateWeeklyCapsule(memories as MemoryLike[]);
}

export function analyzeMemoryQuick(memory: {
  content?: string | null;
  content_type: string;
  mood_tags: string[];
}) {
  return analyzeMood(memory);
}
