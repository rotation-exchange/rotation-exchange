import { createServerFn } from "@tanstack/react-start";

/** How many distinct profiles each user has sent an invite to. */
export const getInviteCounts = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("invitations")
    .select("sender_id,recipient_id")
    .eq("kind", "invite");
  if (error) throw error;
  const map = new Map<string, Set<string>>();
  for (const row of data ?? []) {
    const set = map.get(row.sender_id) ?? new Set<string>();
    set.add(row.recipient_id);
    map.set(row.sender_id, set);
  }
  const counts: Record<string, number> = {};
  for (const [sender, set] of map) counts[sender] = set.size;
  return counts;
});