import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getProfile, DRAFT_INVITE, sortTags, statusList, type Profile } from "@/lib/rotation-data";
import { myProfileQueryOptions, profileBySlugQueryOptions } from "@/lib/profiles";
import { MixWidget } from "@/components/MixWidget";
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
    const recipientId = profile.userId;
    if (!recipientId) {
      toast.error("This is an example profile — invites can only go to registered members");
      return;
    }
    if (recipientId === user.id) {
      toast.error("That is your own profile");
      return;
    }
    const text = message.trim() || DRAFT_INVITE;
    const invitationId = crypto.randomUUID();
    setSending(true);
    try {
      const { error } = await supabase.from("invitations").insert({
        id: invitationId,
        thread_id: invitationId,
        kind: "invite",
        sender_id: user.id,
        sender_name: myProfile?.name?.trim() || user.email || "A selector",
        sender_slug: myProfile?.slug || "",
        recipient_id: recipientId,
        recipient_slug: profile.slug,
        message: text,
      });
      if (error) throw error;
      setMessage("");
      toast.success(`Invite sent to ${profile.name}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send the invite");
    } finally {
      setSending(false);
    }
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
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-16 md:grid-cols-[minmax(0,1fr)_340px] md:gap-12">
        <article className="min-w-0">
          <Link to="/create" className="label-mono text-muted-foreground hover:text-primary">
            ← all profiles
          </Link>
          {profile.photoUrl && (
            <img
              src={profile.photoUrl}
              alt={`${profile.name}, selector in ${profile.city}`}
              className="mt-8 aspect-square w-full max-w-[20rem] rounded-lg object-cover opacity-95"
            />
          )}
          <p className="label-mono mt-8 text-primary">
            {profile.city}, {profile.country}
          </p>
          <h1 className="mt-3 break-words font-display text-3xl sm:text-4xl">{profile.name}</h1>
          <p className="label-mono mt-3 font-bold text-primary">{statusList(profile).join(" · ")}</p>

          <p className="mt-8 text-lg leading-relaxed text-muted-foreground">{profile.about}</p>

          {profile.mixes.length > 0 && (
            <section className="mt-10">
              <h2 className="label-mono text-foreground">Mixes</h2>
              <ul className="mt-3 max-w-xl space-y-3">
                {profile.mixes.map((m: { label: string; url: string }) => (
                  <li key={m.url} className="min-w-0">
                    <MixWidget url={m.url} />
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

          {profile.tags.length > 0 && (
            <section className="mt-10">
              <h2 className="label-mono text-foreground">identification tags and interests</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {sortTags(profile.tags).map((t: string) => (
                  <span
                    key={t}
                    className="label-mono rounded-lg border border-border px-3 py-1.5 font-bold text-primary"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </section>
          )}
        </article>

        <aside className="h-fit min-w-0 rounded-lg border border-border bg-card/90 p-5 sm:p-6 md:sticky md:top-10">
          <h2 className="font-display text-2xl">Send invite</h2>
          <p className="label-mono mt-2 text-muted-foreground">to {profile.name}</p>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={DRAFT_INVITE}
            rows={9}
            className="mt-5 rounded-lg bg-card/60 placeholder:text-muted-foreground/50"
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