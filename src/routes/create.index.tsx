import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { ProfileRow } from "@/components/ProfileCard";
import { PROFILES } from "@/lib/rotation-data";
import { profilesQueryOptions } from "@/lib/profiles";
import { getInviteCounts } from "@/lib/invite-stats.functions";
import { byInvitesSent } from "@/lib/invite-sort";

export const Route = createFileRoute("/create/")({
  head: () => ({
    meta: [
      { title: "Create a Rotation — choose a profile" },
      {
        name: "description",
        content: "Choose a selector from the Rotation directory and send them an invite.",
      },
      { property: "og:title", content: "Create a Rotation" },
      { property: "og:description", content: "Choose a profile and send an invite." },
    ],
  }),
  component: CreatePage,
});

function CreatePage() {
  const { data: profiles = PROFILES } = useQuery(profilesQueryOptions());
  const { data: counts = {} } = useQuery({
    queryKey: ["invite-counts"],
    queryFn: () => getInviteCounts(),
  });
  const sorted = byInvitesSent(profiles, counts);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="label-mono text-primary">Create a Rotation</p>
        <h1 className="mt-4 font-display text-4xl">Choose a profile</h1>
        <p className="mt-4 text-muted-foreground">
          Open a profile to read their bio and send an invite.
        </p>
        <div className="mt-10 border-t border-border">
          {sorted.map((p) => (
            <ProfileRow key={p.slug} profile={p} />
          ))}
        </div>
      </main>
    </div>
  );
}