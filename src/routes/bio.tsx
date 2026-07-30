import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TAGS } from "@/lib/rotation-data";

export const Route = createFileRoute("/bio")({
  head: () => ({
    meta: [
      { title: "My bio — Rotation" },
      {
        name: "description",
        content: "Build your Rotation profile: city, about, photo, mixes, links and tags.",
      },
      { property: "og:title", content: "My bio — Rotation" },
      { property: "og:description", content: "Build your Rotation profile." },
    ],
  }),
  component: BioPage,
});

type Mix = { url: string };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border py-8">
      <h2 className="label-mono text-primary">{label}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function BioPage() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [about, setAbout] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [mixes, setMixes] = useState<Mix[]>([]);
  const [links, setLinks] = useState<Mix[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleTag = (tag: string) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const update = (
    setter: React.Dispatch<React.SetStateAction<Mix[]>>,
    index: number,
    value: string,
  ) => setter((prev) => prev.map((item, i) => (i === index ? { url: value } : item)));

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="label-mono text-primary">My bio</p>
        <h1 className="mt-4 font-display text-4xl">Your page in the Rotation</h1>

        <Field label="name">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="rounded-none"
          />
        </Field>

        <Field label="my city">
          <Input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Warsaw, Poland"
            className="rounded-none"
          />
        </Field>

        <Field label="about me">
          <Textarea
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={6}
            placeholder="What you play, where you play it, and what a night with you sounds like."
            className="rounded-none"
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
              if (file) setPhoto(URL.createObjectURL(file));
            }}
          />
          <div className="flex items-center gap-4">
            <Button variant="ink" onClick={() => fileRef.current?.click()}>
              Upload a photo
            </Button>
            {photo && (
              <img src={photo} alt="Your uploaded profile" className="h-20 w-20 object-cover" />
            )}
          </div>
        </Field>

        <Field label="mixes">
          <div className="space-y-3">
            {mixes.map((mix, i) => (
              <div key={i}>
                <Input
                  value={mix.url}
                  onChange={(e) => update(setMixes, i, e.target.value)}
                  placeholder="Mixcloud, SoundCloud or any mix URL"
                  className="rounded-none"
                />
                {/(mixcloud|soundcloud)\.com/.test(mix.url) && (
                  <p className="label-mono mt-2 text-muted-foreground">
                    widget detected — player will embed on your profile
                  </p>
                )}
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
                className="rounded-none"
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

        <Field label="my tags">
          <div className="flex flex-wrap gap-2">
            {TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`label-mono border px-3 py-2 transition-colors ${
                  tags.includes(tag)
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-foreground"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </Field>

        <Button
          variant="hero"
          size="wide"
          className="mt-8"
          onClick={() => toast.success("Bio saved")}
        >
          Save bio
        </Button>
      </main>
    </div>
  );
}