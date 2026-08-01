import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { myProfileQueryOptions } from "@/lib/profiles";
import {
  markInvitationsRead,
  receivedInvitationsQueryOptions,
  sendReply,
  toThreads,
  type Thread,
} from "@/lib/invitations";

export const Route = createFileRoute("/_authenticated/invitations")({
  head: () => ({
    meta: [
      { title: "Invitations — Rotation" },
      {
        name: "description",
        content: "Invitations you received from other selectors and hosts in the Rotation.",
      },
      { property: "og:title", content: "Invitations — Rotation" },
      { property: "og:description", content: "Invitations you received in the Rotation." },
    ],
  }),
  component: InvitationsPage,
});

function InvitationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: invitations = [], isLoading } = useQuery(receivedInvitationsQueryOptions(user?.id));
  const threads = toThreads(invitations, user?.id);

  const unreadIds = invitations
    .filter((i) => i.recipient_id === user?.id && !i.read_at)
    .map((i) => i.id);

  useEffect(() => {
    if (!unreadIds.length) return;
    void markInvitationsRead(unreadIds).then(() =>
      queryClient.invalidateQueries({ queryKey: ["invitations"] }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unreadIds.join(",")]);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="label-mono text-primary">Invitations</p>
        <h1 className="mt-4 font-display text-4xl">Who wants you in their rotation</h1>

        {isLoading && <p className="label-mono mt-8 text-muted-foreground">loading invitations…</p>}

        {!isLoading && threads.length === 0 && (
          <p className="mt-8 text-lg text-muted-foreground">
            No invitations yet. Once someone sends you one from your profile, it lands here.
          </p>
        )}

        <ul className="mt-10 border-t border-border">
          {threads.map((thread) => (
            <ThreadItem key={thread.id} thread={thread} />
          ))}
        </ul>
      </main>
    </div>
  );
}

function ThreadItem({ thread }: { thread: Thread }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: myProfile } = useQuery(myProfileQueryOptions(user?.id));
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async () => {
    const text = reply.trim();
    if (!text || !user) return;
    setSending(true);
    try {
      await sendReply({
        thread,
        userId: user.id,
        senderName: myProfile?.name ?? user.email ?? "A selector",
        senderSlug: myProfile?.slug ?? "",
        message: text,
      });
      setReply("");
      await queryClient.invalidateQueries({ queryKey: ["invitations"] });
      toast.success("Reply sent");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send the reply");
    } finally {
      setSending(false);
    }
  };

  return (
    <li className="border-b border-border py-8">
      <ul className="space-y-5">
        {thread.messages.map((m) => {
          const mine = m.sender_id === user?.id;
          return (
            <li key={m.id} className={mine ? "border-l-2 border-primary pl-4" : "pl-0"}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                {mine ? (
                  <span className="font-display text-lg">You</span>
                ) : m.sender_slug ? (
                  <Link
                    to="/create/$slug"
                    params={{ slug: m.sender_slug }}
                    className="font-display text-lg hover:text-primary"
                  >
                    {m.sender_name || "A selector"}
                  </Link>
                ) : (
                  <span className="font-display text-lg">{m.sender_name || "A selector"}</span>
                )}
                <span className="label-mono text-muted-foreground">
                  {m.kind === "reply" ? "reply · " : "invite · "}
                  {new Date(m.created_at).toLocaleDateString()}
                  {!mine && !m.read_at && <span className="ml-3 text-primary">new</span>}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-muted-foreground">
                {m.message}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="mt-6">
        <Textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write your reply…"
          rows={4}
          className="rounded-none"
        />
        <Button
          variant="hero"
          className="mt-3"
          disabled={sending || !reply.trim()}
          onClick={submit}
        >
          {sending ? "Sending…" : "Reply"}
        </Button>
      </div>
    </li>
  );
}
