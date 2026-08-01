import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Invitation = {
  id: string;
  thread_id: string;
  kind: string;
  sender_id: string;
  sender_name: string;
  sender_slug: string;
  recipient_id: string;
  recipient_slug: string;
  message: string;
  read_at: string | null;
  created_at: string;
};

export type Thread = {
  id: string;
  messages: Invitation[];
  lastAt: string;
  unread: number;
};

/** Every message in my conversations, sent and received. */
export const receivedInvitationsQueryOptions = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["invitations", "received", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Invitation[]> => {
      const { data, error } = await supabase
        .from("invitations")
        .select("*")
        .or(`recipient_id.eq.${userId!},sender_id.eq.${userId!}`)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as Invitation[];
    },
  });

/** Group flat messages into conversations, newest conversation first. */
export function toThreads(messages: Invitation[], userId: string | undefined): Thread[] {
  const map = new Map<string, Invitation[]>();
  for (const m of messages) {
    const key = m.thread_id ?? m.id;
    const list = map.get(key);
    if (list) list.push(m);
    else map.set(key, [m]);
  }
  return [...map.entries()]
    .map(([id, list]) => ({
      id,
      messages: list,
      lastAt: list[list.length - 1].created_at,
      unread: list.filter((m) => m.recipient_id === userId && !m.read_at).length,
    }))
    .sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));
}

export async function sendReply(params: {
  thread: Thread;
  userId: string;
  senderName: string;
  senderSlug: string;
  message: string;
}) {
  const { thread, userId, senderName, senderSlug, message } = params;
  const last = thread.messages[thread.messages.length - 1];
  const other = last.sender_id === userId ? last.recipient_id : last.sender_id;
  const otherSlug = last.sender_id === userId ? last.recipient_slug : last.sender_slug;
  const { error } = await supabase.from("invitations").insert({
    thread_id: thread.id,
    kind: "reply",
    sender_id: userId,
    sender_name: senderName,
    sender_slug: senderSlug,
    recipient_id: other,
    recipient_slug: otherSlug,
    message,
  } as never);
  if (error) throw error;
}

export async function markInvitationsRead(ids: string[]) {
  if (!ids.length) return;
  await supabase
    .from("invitations")
    .update({ read_at: new Date().toISOString() } as never)
    .in("id", ids);
}
