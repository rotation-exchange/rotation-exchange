import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Invitation = {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_slug: string;
  recipient_id: string;
  recipient_slug: string;
  message: string;
  read_at: string | null;
  created_at: string;
};

export const receivedInvitationsQueryOptions = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["invitations", "received", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Invitation[]> => {
      const { data, error } = await supabase
        .from("invitations")
        .select("*")
        .eq("recipient_id", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Invitation[];
    },
  });

export async function markInvitationsRead(ids: string[]) {
  if (!ids.length) return;
  await supabase
    .from("invitations")
    .update({ read_at: new Date().toISOString() } as never)
    .in("id", ids);
}
