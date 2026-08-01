import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowUpRight, Play } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getProfile, DRAFT_INVITE, statusList, type Profile } from "@/lib/rotation-data";
import { myProfileQueryOptions, profileBySlugQueryOptions } from "@/lib/profiles";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/create/$slug")({
  loader: ({ params }): { profile: Profile | null } => ({
    profile: getProfile(params.slug) ?? null,
  }),
  head: ({ loaderData }) => {
    if (!loaderData?.profile) {
      return {
        meta: [
          { title: "Selector profile — Rotation" },
          { name: "description", content: "A selector in the Rotation directory." },
          { property: "og:title", content: "Selector profile — Rotation" },
          { property: "og:description", content: "A selector in the Rotation directory." },
        ],
      };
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
  const { slug } = Route.useParams();
  const { profile: staticProfile } = Route.useLoaderData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: dbProfile, isLoading } = useQuery({
    ...profileBySlugQueryOptions(slug),
    enabled: !staticProfile,
  });
  const { data: myProfile } = useQuery(myProfileQueryOptions(user?.id));
  const profile = staticProfile ?? dbProfile ?? null;
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const sendInvite = async () => {
    if (!profile) return;
    if (!user) {
      toast.error("Sign in to send an invite");
      navigate({ to: "/auth" });
      return;
    }
    if (!profile.userId) {
      toast.error("This is an example profile — invites can only go to registered members");
      return;
    }
    if (profile.userId === user.id) {
      toast.error("That is your own profile");
      return;
    }
    const text = message.trim() || DRAFT_INVITE;
    setSending(true);
    const { error } = await supabase.from("invitations").insert({
      sender_id: user.id,
      sender_name: myProfile?.name ?? user.email ?? "A selector",
      sender_slug: myProfile?.slug ?? "",
      recipient_id: profile.userId,
      recipient_slug: profile.slug,
      message: text,
    } as never);
    setSending(false);
    if (error) return toast.error(error.message);
    setMessage("");
    toast.success(`Invite sent to ${profile.name}`);
  };

  if (!profile) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-6 py-16">
          <p className="label-mono text-muted-foreground">
            {isLoading ? "loading profile…" : "this profile is not in the Rotation"}
          </p>
          <Link to="/create" className="label-mono mt-6 block hover:text-primary">
            ← all profiles
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.2fr_1fr]">
        <article>
          <Link to="/create" className="label-mono text-muted-foreground hover:text-primary">
            ← all profiles
          </Link>
          {profile.photoUrl && (
            <img
              src={profile.photoUrl}
              alt={`${profile.name}, selector in ${profile.city}`}
              className="mt-8 h-80 w-80 object-cover"
            />
          )}
          <p className="label-mono mt-8 text-primary">
            {profile.city}, {profile.country}
          </p>
          <h1 className="mt-3 font-display text-4xl">{profile.name}</h1>
          <p className="label-mono mt-3 text-muted-foreground">
            {statusList(profile).join(" · ")}
          </p>

          <p className="mt-8 text-lg leading-relaxed text-muted-foreground">{profile.about}</p>

          {profile.mixes.length > 0 && (
            <section className="mt-10">
              <h2 className="label-mono text-foreground">Mixes</h2>
              <ul className="mt-3 space-y-3">
                {profile.mixes.map((m: { label: string; url: string }) => (
                  <li
                    key={m.url}
                    className="flex items-center gap-4 border border-border bg-card p-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-border text-primary">
                      <Play className="h-4 w-4" fill="currentColor" />
                    </span>
                    <span className="label-mono min-w-0 flex-1 truncate text-muted-foreground">
                      {m.label}
                    </span>
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noreferrer"
                      className="label-mono flex shrink-0 items-center gap-1 border border-border px-3 py-2 transition-colors hover:border-primary hover:text-primary"
                    >
                      open <ArrowUpRight className="h-3.5 w-3.5" />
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
            disabled={sending}
            onClick={sendInvite}
          >
            {sending ? "Sending…" : "Send invite"}
          </Button>
        </aside>
      </main>
    </div>
  );
}