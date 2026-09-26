import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { ProfileRow } from "@/components/ProfileCard";
import { CityIcon } from "@/components/CityIcon";
import { PROFILES, isOpen, type Profile } from "@/lib/rotation-data";
import { profilesQueryOptions } from "@/lib/profiles";

export const Route = createFileRoute("/explore/cities")({
  head: () => ({
    meta: [
      { title: "Rotation Residents by City — Rotation" },
      { name: "description", content: "Cities ready to host a guest selector, listed A to Z." },
      { property: "og:title", content: "Rotation Residents by City — Rotation" },
      { property: "og:description", content: "Cities ready to host, listed A to Z." },
    ],
  }),
  component: CitiesPage,
});

function CitiesPage() {
  const { data: profiles = PROFILES } = useQuery(profilesQueryOptions());
  const hosts = profiles.filter(isOpen).sort((a, b) => a.city.localeCompare(b.city));

  const byCity = hosts.reduce<Record<string, Profile[]>>((acc, p) => {
    (acc[p.city] ||= []).push(p);
    return acc;
  }, {});

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="label-mono text-primary">Explore the Scene</p>
        <h1 className="mt-4 font-display text-4xl">Rotation Residents by City</h1>
        <div className="mt-10 space-y-10">
          {Object.entries(byCity).map(([city, profiles]) => (
            <section key={city}>
              <h2 className="label-mono flex items-center gap-2 border-b border-foreground pb-2 text-foreground">
                <CityIcon className="h-4 w-4 shrink-0 text-primary" />
                {city}
              </h2>
              {profiles.map((p) => (
                <ProfileRow key={p.slug} profile={p} />
              ))}
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}