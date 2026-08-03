import type { Profile } from "./rotation-data";

/** Most active inviters first — by how many different profiles they invited. */
export function byInvitesSent(profiles: Profile[], counts: Record<string, number>) {
  return [...profiles].sort(
    (a, b) => (counts[b.userId ?? ""] ?? 0) - (counts[a.userId ?? ""] ?? 0),
  );
}