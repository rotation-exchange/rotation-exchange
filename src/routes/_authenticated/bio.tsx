import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AVAILABILITY_OPTIONS, TAGS, type Availability } from "@/lib/rotation-data";
import { myProfileQueryOptions, slugify } from "@/lib/profiles";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { MixWidget } from "@/components/MixWidget";

/** Add https:// when a pasted link has no protocol, so the link actually works. */
function withProtocol(url: string) {
  const value = url.trim();
  if (!value) return value;
  if (/^https?:\/\//i.test(value)) return value;
  if (/^\/\//.test(value)) return `https:${value}`;
  if (/^mailto:|^tel:/i.test(value)) return value;
  return `https://${value}`;
}

export const Route = createFileRoute("/_authenticated/bio")({
  head: () => ({
    meta: [
      { title: "My profile — Rotation" },
      {
        name: "description",
        content: "Build your Rotation profile: city, about, photo, mixes, links and tags.",
      },
      { property: "og:title", content: "My profile — Rotation" },
      { property: "og:description", content: "Build your Rotation profile." },
    ],
  }),
  component: BioPage,
});

type Item = { url: string };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border py-8">
      <h2 className="label-mono text-primary">{label}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function BioPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: existing, isLoading } = useQuery(myProfileQueryOptions(user?.id));

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [about, setAbout] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [mixes, setMixes] = useState<Item[]>([]);
  const [links, setLinks] = useState<Item[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [avail, setAvail] = useState<Availability[]>(["ready to spin"]);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!existing) return;
    setName(existing.name ?? "");
    setCity([existing.city, existing.country].filter(Boolean).join(", "));
    setAbout(existing.about ?? "");
    setPhoto(existing.photo_url ?? null);
    setMixes((existing.mixes ?? []).map((m) => ({ url: m.url })));
    setLinks((existing.links ?? []).map((l) => ({ url: l.url })));
    setTags(existing.tags ?? []);
    setAvail(
      (existing.availabilities?.length
        ? existing.availabilities
        : [existing.availability ?? "ready to spin"]) as Availability[],
    );
  }, [existing]);

  const toggleAvailability = (option: Availability) =>
    setAvail((prev) => {
      if (option === "currently unavailable") return ["currently unavailable"];
      const next = prev.filter((v) => v !== "currently unavailable");
      const toggled = next.includes(option)
        ? next.filter((v) => v !== option)
        : [...next, option];
      return toggled.length ? toggled : [option];
    });

  const toggleTag = (tag: string) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const addCustomTag = () => {
    const value = customTag.trim();
    if (!value) return;
    setTags((prev) => (prev.includes(value) ? prev : [...prev, value]));
    setCustomTag("");
  };

  const update = (
    setter: React.Dispatch<React.SetStateAction<Item[]>>,
    index: number,
    value: string,
  ) => setter((prev) => prev.map((item, i) => (i === index ? { url: value } : item)));

  const save = async () => {
    if (!user) return;
    if (!name.trim()) {
      toast.error("Add your name first");
      return;
    }
    setSaving(true);
    try {
      let photoUrl = existing?.photo_url ?? null;
      if (photoFile) {
        const ext = photoFile.name.split(".").pop() ?? "jpg";
        const path = `${user.id}/photo-${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("profile-photos")
          .upload(path, photoFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data: signed } = await supabase.storage
          .from("profile-photos")
          .createSignedUrl(path, 60 * 60 * 24 * 365);
        photoUrl = signed?.signedUrl ?? null;
      }

      const [cityName, ...rest] = city.split(",").map((s) => s.trim());
      const payload = {
        user_id: user.id,
        slug: existing?.slug ?? `${slugify(name)}-${user.id.slice(0, 6)}`,
        name: name.trim(),
        city: cityName ?? "",
        country: rest.join(", "),
        about: about.trim(),
        photo_url: photoUrl,
        mixes: mixes.filter((m) => m.url.trim()).map((m) => ({ label: m.url, url: m.url })),
        links: links
          .filter((l) => l.url.trim())
          .map((l) => ({ label: l.url.trim(), url: withProtocol(l.url) })),
        tags,
        availability: avail[0] ?? "ready to spin",
        availabilities: avail,
      };

      const { error } = await supabase
        .from("profiles")
        .upsert(payload as never, { onConflict: "user_id" });
      if (error) throw error;

      setPhotoFile(null);
      await queryClient.invalidateQueries({ queryKey: ["my-profile"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
      toast.success("Bio saved — it now shows up in the directory");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your bio");
    } finally {
      setSaving(false);
    }
  };

  const deleteProfile = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from("profiles").delete().eq("user_id", user.id);
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ["my-profile"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
      setConfirmDelete(false);
      setName("");
      setCity("");
      setAbout("");
      setPhoto(null);
      setMixes([]);
      setLinks([]);
      setTags([]);
      setAvail(["ready to spin"]);
      toast.success("Profile deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete your profile");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="label-mono text-primary">My profile</p>
        <h1 className="mt-4 font-display text-4xl">Your page in the Rotation</h1>
        {isLoading && <p className="label-mono mt-4 text-muted-foreground">loading your bio…</p>}

        <Field label="name">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="rounded-lg"
          />
        </Field>

        <Field label="my city">
          <Input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Warsaw, Poland"
            className="rounded-lg"
          />
        </Field>

        <Field label="about me">
          <Textarea
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={6}
            placeholder="What you play, where you play it, and what a night with you sounds like."
            className="rounded-lg"
          />
        </Field>

        <Field label="my photo">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setPhotoFile(file);
                setPhoto(URL.createObjectURL(file));
              }
            }}
          />
          <div className="flex items-center gap-4">
            <Button variant="ink" onClick={() => fileRef.current?.click()}>
              Upload a photo
            </Button>
            {photo && (
              <img src={photo} alt="Your profile" className="h-40 w-40 rounded-lg object-cover" />
            )}
          </div>
        </Field>

        <Field label="mixes">
          <div className="space-y-3">
            {mixes.map((mix, i) => (
              <div key={i} className="space-y-2">
                <Input
                  value={mix.url}
                  onChange={(e) => update(setMixes, i, e.target.value)}
                  placeholder="Mixcloud, SoundCloud or any mix URL"
                  className="rounded-lg"
                />
                {mix.url.trim() && <MixWidget url={mix.url.trim()} />}
              </div>
            ))}
          </div>
          <Button
            variant="ink"
            className="mt-4"
            onClick={() => setMixes((p) => [...p, { url: "" }])}
          >
            Add a mix
          </Button>
        </Field>

        <Field label="my links">
          <div className="space-y-3">
            {links.map((link, i) => (
              <Input
                key={i}
                value={link.url}
                onChange={(e) => update(setLinks, i, e.target.value)}
                placeholder="https://"
                className="rounded-lg"
              />
            ))}
          </div>
          <Button
            variant="ink"
            className="mt-4"
            onClick={() => setLinks((p) => [...p, { url: "" }])}
          >
            Add a link
          </Button>
        </Field>

        <Field label="identification tags and interests">
          <div className="flex flex-wrap gap-2">
            {[...TAGS, ...tags.filter((t) => !TAGS.includes(t as never))].map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`label-mono rounded-lg border px-3 py-2 transition-colors ${
                  tags.includes(tag)
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-foreground"
                }`}
              >
                {tag}
              </button>
            ))}
            <input
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomTag();
                }
              }}
              onBlur={addCustomTag}
              placeholder="OTHER"
              aria-label="Add your own tag"
              className="label-mono w-28 border border-border bg-transparent px-3 py-2 text-foreground placeholder:text-muted-foreground/60 focus:border-foreground focus:outline-none"
            />
          </div>
        </Field>

        <Field label="my availability">
          <div className="flex flex-wrap gap-2">
            {AVAILABILITY_OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => toggleAvailability(option)}
                className={`label-mono border px-3 py-2 transition-colors ${
                  avail.includes(option)
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-foreground"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </Field>

        <Button variant="hero" size="wide" className="mt-8" disabled={saving} onClick={save}>
          {saving ? "Saving…" : "Save bio"}
        </Button>

        <section className="mt-12 border-t border-border pt-8">
          {!confirmDelete ? (
            <Button variant="ink" onClick={() => setConfirmDelete(true)}>
              Delete profile
            </Button>
          ) : (
            <div>
              <p className="label-mono text-primary">are you sure?</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="hero" disabled={deleting} onClick={deleteProfile}>
                  {deleting ? "Deleting…" : "yes i am sure"}
                </Button>
                <Button variant="ink" onClick={() => setConfirmDelete(false)}>
                  no, go back
                </Button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}