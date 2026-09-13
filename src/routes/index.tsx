import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import luggage from "@/assets/dj-luggage.jpg";
import wordmark from "@/assets/rotation-wordmark.jpg";
import routeMap from "@/assets/rotation-map.jpg";
import flowerLogo from "@/assets/rotation-flower.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rotation — connecting local music scenes" },
      {
        name: "description",
        content:
          "Every Rotation begins in your own city. Invite a guest. Share your scene. Discover another.",
      },
      { property: "og:title", content: "Rotation — connecting local music scenes" },
      {
        property: "og:description",
        content: "Every Rotation begins in your own city. Invite a guest. Share your scene. Discover another.",
      },
    ],
  }),
  component: Index,
});

const CREATE_MENU = [
  { label: "create a Rotation", to: "/create" },
  { label: "my profile", to: "/bio" },
  { label: "my availability", to: "/availability" },
] as const;

const EXPLORE_MENU = [
  { label: "profiles", to: "/explore/djs" },
  { label: "rotation residents by city", to: "/explore/cities" },
] as const;

const SLIDES = [
  {
    src: wordmark,
    alt: "Rotation logo: a stack of vinyl records with a passport and travel ticket, with the word Rotation beneath",
  },
  {
    src: routeMap,
    alt: "Illustrated railway station departure board listing times, cities and dates of upcoming Rotations",
  },
  {
    src: luggage,
    alt: "Illustration of an unpacked DJ backpack with vinyl records, headphones, a passport and travel tickets",
  },
  {
    src: flowerLogo,
    alt: "Rotation is an exchange. It makes travelling easier for DJs and connects local music scenes across different cities — Flower of Life pattern formed from overlapping 7-inch vinyl records",
  },
] as const;

function Index() {
  const [open, setOpen] = useState<"create" | "explore" | null>(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const duration = slide === 3 ? 10000 : 5000;
    const id = setTimeout(() => setSlide((s) => (s + 1) % SLIDES.length), duration);
    return () => clearTimeout(id);
  }, [slide]);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid gap-10 py-12 md:grid-cols-2 md:items-center md:py-24">
          <div className="min-w-0">
            <p className="label-mono text-primary">Rotation.city</p>
            <h1 className="mt-6 font-display text-3xl leading-[1.05] sm:text-4xl md:text-5xl">
              Rotation connects people who create a local music scene.
            </h1>
            <p className="mt-8 max-w-md text-lg text-muted-foreground">
              Every Rotation begins in your own city.
              <br />
              Invite a guest. Share your scene. Discover another.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Button
                variant="hero"
                size="wide"
                onClick={() => setOpen(open === "create" ? null : "create")}
              >
                Create a Rotation
              </Button>
              <Button
                variant="ink"
                size="wide"
                onClick={() => setOpen(open === "explore" ? null : "explore")}
              >
                Explore the Scene
              </Button>
            </div>

            {open && (
              <ul
                key={open}
                className="mt-6 max-w-md origin-top animate-in border-t border-border duration-300 slide-in-from-top-4 fade-in"
              >
                {(open === "create" ? CREATE_MENU : EXPLORE_MENU).map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="label-mono flex items-center justify-between border-b border-border py-4 text-foreground transition-colors hover:text-primary"
                    >
                      {item.label}
                      <span aria-hidden>→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="relative aspect-[1408/1008] w-full overflow-hidden rounded-lg">
            {SLIDES.map((s, i) => (
              <img
                key={s.src}
                src={s.src}
                alt={s.alt}
                width={1408}
                height={1008}
                className={`absolute inset-0 h-full w-full rounded-lg object-contain transition-opacity duration-1000 ${
                  i === slide ? "opacity-95" : "opacity-0"
                }`}
              />
            ))}
          </div>
        </section>

        <section className="border-t border-border py-12 md:py-24">
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">Who is Rotation for?</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <p className="text-muted-foreground">
              Rotation is for DJs who organise their own events and invite guest DJs to their city.
            </p>
            <p className="text-muted-foreground">
              Create your own Rotation, invite another DJ and become part of the network. One day, someone
              else may invite you. They might offer you a couch, breakfast or simply show you the
              B-side of their city.
            </p>
            <p className="text-muted-foreground">
              It is also for promoters and venue managers who curate music programmes and create
              spaces where music, people and local culture come together.
            </p>
            <p className="text-muted-foreground">
              Rotation is about music, hospitality and cultural exchange. It might mean offering a
              guest DJ a place to stay, sharing breakfast, visiting a record shop, walking through
              the city, or simply sharing some of your favourite places.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <p className="label-mono mx-auto max-w-6xl px-4 text-muted-foreground sm:px-6">
          Rotation.city — the B-side of your city
        </p>
      </footer>
    </div>
  );
}
