/** Capsule collection window — 1 hour for demo/testing (set CAPSULE_DURATION_MS in .env) */
export const CAPSULE_DURATION_MS = Number(
  process.env.CAPSULE_DURATION_MS ?? 60 * 60 * 1000,
);

export function capsuleWeekEnd(): string {
  return new Date(Date.now() + CAPSULE_DURATION_MS).toISOString();
}
