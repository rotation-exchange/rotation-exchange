import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { ProfileRow } from "@/components/ProfileCard";
import { PROFILES, isOpen, type Profile } from "@/lib/rotation-data";
import { profilesQueryOptions } from "@/lib/profiles";
import { getInviteCounts } from "@/lib/invite-stats.functions";

/** Most active inviters first — by how many different profiles they invited. */
export function byInvitesSent(profiles: Profile[], counts: Record<string, number>) {
  return [...profiles].sort(
    (a, b) => (counts[b.userId ?? ""] ?? 0) - (counts[a.userId ?? ""] ?? 0),
  );
}

export const Route = createFileRoute("/explore/djs")({
  head: () => ({
    meta: [
      { title: "Profiles — Rotation" },
      { name: "description", content: "Selectors currently ready to spin in your city." },
      { property: "og:title", content: "Profiles — Rotation" },
      { property: "og:description", content: "Selectors currently ready to spin." },
    ],
  }),
  component: DjsPage,
});

function DjsPage() {
  const { data: profiles = PROFILES } = useQuery(profilesQueryOptions());
  const { data: counts = {} } = useQuery({
    queryKey: ["invite-counts"],
    queryFn: () => getInviteCounts(),
  });
  const djs = byInvitesSent(profiles.filter(isOpen), counts);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="label-mono text-primary">Explore the Scene</p>
        <h1 className="mt-4 font-display text-4xl">Profiles</h1>
        <div className="mt-10 border-t border-border">
          {djs.map((p) => (
            <ProfileRow key={p.slug} profile={p} />
          ))}
        </div>
      </main>
    </div>
  );
}