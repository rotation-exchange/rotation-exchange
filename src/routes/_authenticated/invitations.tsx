import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { useAuth } from "@/hooks/useAuth";
import { markInvitationsRead, receivedInvitationsQueryOptions } from "@/lib/invitations";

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

  const unreadIds = invitations.filter((i) => !i.read_at).map((i) => i.id);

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

        {!isLoading && invitations.length === 0 && (
          <p className="mt-8 text-lg text-muted-foreground">
            No invitations yet. Once someone sends you one from your profile, it lands here.
          </p>
        )}

        <ul className="mt-10 border-t border-border">
          {invitations.map((invite) => (
            <li key={invite.id} className="border-b border-border py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                {invite.sender_slug ? (
                  <Link
                    to="/create/$slug"
                    params={{ slug: invite.sender_slug }}
                    className="font-display text-lg hover:text-primary"
                  >
                    {invite.sender_name || "A selector"}
                  </Link>
                ) : (
                  <span className="font-display text-lg">{invite.sender_name || "A selector"}</span>
                )}
                <span className="label-mono text-muted-foreground">
                  {new Date(invite.created_at).toLocaleDateString()}
                  {!invite.read_at && <span className="ml-3 text-primary">new</span>}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed text-muted-foreground">
                {invite.message}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
