import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getProfile, DRAFT_INVITE, type Profile } from "@/lib/rotation-data";

export const Route = createFileRoute("/create/$slug")({
  loader: ({ params }): { profile: Profile } => {
    const profile = getProfile(params.slug);
    if (!profile) throw notFound();
    return { profile };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Profile unavailable — Rotation" }, { name: "robots", content: "noindex" }] };
    }
    const { profile } = loaderData;
    const title = `${profile.name}, ${profile.city} — Rotation`;
    const description = profile.about;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: ProfilePage,
});

function ProfilePage() {
  const { profile } = Route.useLoaderData();
  const [message, setMessage] = useState("");

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.2fr_1fr]">
        <article>
          <Link to="/create" className="label-mono text-muted-foreground hover:text-primary">
            ← all profiles
          </Link>
          <p className="label-mono mt-8 text-primary">
            {profile.city}, {profile.country}
          </p>
          <h1 className="mt-3 font-display text-4xl">{profile.name}</h1>
          <p className="label-mono mt-3 text-muted-foreground">{profile.availability}</p>

          <p className="mt-8 text-lg leading-relaxed text-muted-foreground">{profile.about}</p>

          {profile.mixes.length > 0 && (
            <section className="mt-10">
              <h2 className="label-mono text-foreground">Mixes</h2>
              <ul className="mt-3">
                {profile.mixes.map((m: { label: string; url: string }) => (
                  <li key={m.url} className="border-b border-border py-3">
                    <a href={m.url} target="_blank" rel="noreferrer" className="hover:text-primary">
                      {m.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {profile.links.length > 0 && (
            <section className="mt-10">
              <h2 className="label-mono text-foreground">Links</h2>
              <ul className="mt-3">
                {profile.links.map((l: { label: string; url: string }) => (
                  <li key={l.url} className="border-b border-border py-3">
                    <a href={l.url} target="_blank" rel="noreferrer" className="hover:text-primary">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10 flex flex-wrap gap-2">
            {profile.tags.map((t: string) => (
              <span key={t} className="label-mono border border-border px-3 py-1.5">
                {t}
              </span>
            ))}
          </section>
        </article>

        <aside className="h-fit border border-border bg-card p-6 md:sticky md:top-10">
          <h2 className="font-display text-2xl">Send invite</h2>
          <p className="label-mono mt-2 text-muted-foreground">to {profile.name}</p>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={DRAFT_INVITE}
            rows={9}
            className="mt-5 rounded-none"
          />
          <Button
            variant="hero"
            size="wide"
            className="mt-4 w-full"
            onClick={() => toast.success(`Invite sent to ${profile.name}`)}
          >
            Send invite
          </Button>
        </aside>
      </main>
    </div>
  );
}