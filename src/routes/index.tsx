import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import luggage from "@/assets/zine-luggage.jpg";
import departures from "@/assets/zine-departures.jpg";
import flowerLogo from "@/assets/zine-flower.jpg";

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
    src: flowerLogo,
    alt: "Flower of Life pattern formed from seven 7-inch vinyl records",
    hold: 10000,
  },
  {
    src: departures,
    alt: "Departure board listing times, cities and dates of upcoming Rotations",
    hold: 5000,
  },
  {
    src: luggage,
    alt: "An open DJ record bag with vinyl, headphones, a passport and travel tickets",
    hold: 5000,
  },
] as const;

function Index() {
  const [open, setOpen] = useState<"create" | "explore" | null>(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const id = setTimeout(
      () => setSlide((s) => (s + 1) % SLIDES.length),
      SLIDES[slide].hold,
    );
    return () => clearTimeout(id);
  }, [slide]);

  const menu = open === "create" ? CREATE_MENU : EXPLORE_MENU;

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-4">
          {/* Headline tile */}
          <section className="zine-tile p-6 md:col-span-8 md:p-10">
            <span className="label-mono inline-block bg-primary px-3 py-1 font-bold text-primary-foreground">
              Rotation.city
            </span>
            <h1 className="relative z-10 mt-6 text-4xl leading-[0.95] uppercase text-primary sm:text-5xl md:text-6xl lg:text-7xl">
              Rotation
              <br />
              connects
              <br />
              local scenes
            </h1>
            <p className="relative z-10 mt-6 max-w-lg text-lg text-foreground/90">
              Every Rotation begins in your own city.
              <br />
              Invite a guest. Share your scene. Discover another.
            </p>
          </section>

          {/* Graphic tile */}
          <section className="zine-tile md:col-span-4">
            <span className="tape right-2 top-2 z-10 rotate-[-12deg]" aria-hidden />
            <div className="relative aspect-[1408/1008] w-full md:h-full md:aspect-auto">
              {SLIDES.map((s, i) => (
                <img
                  key={s.src}
                  src={s.src}
                  alt={s.alt}
                  width={1408}
                  height={1008}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                    i === slide ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
          </section>

          {/* Create tile */}
          <section className="zine-tile relative z-10 p-1 md:col-span-6">
            <button
              onClick={() => setOpen(open === "create" ? null : "create")}
              aria-expanded={open === "create"}
              className="w-full cursor-pointer bg-primary py-5 font-display text-xl font-bold uppercase tracking-tight text-primary-foreground transition-colors hover:bg-accent md:text-2xl"
            >
              Create a Rotation
            </button>
            {open === "create" && (
              <ul className="relative z-10 mt-1 animate-in border-t border-primary/50 duration-300 slide-in-from-top-4 fade-in">
                {menu.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="label-mono flex items-center justify-between border-b border-border px-5 py-3.5 transition-colors hover:text-primary"
                    >
                      {item.label}
                      <span aria-hidden>→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Explore tile */}
          <section className="zine-tile relative z-10 p-1 md:col-span-6">
            <button
              onClick={() => setOpen(open === "explore" ? null : "explore")}
              aria-expanded={open === "explore"}
              className="w-full cursor-pointer border border-primary bg-transparent py-5 font-display text-xl font-bold uppercase tracking-tight text-primary transition-colors hover:bg-primary hover:text-primary-foreground md:text-2xl"
            >
              Explore the Scene
            </button>
            {open === "explore" && (
              <ul className="relative z-10 mt-1 animate-in border-t border-primary/50 duration-300 slide-in-from-top-4 fade-in">
                {menu.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="label-mono flex items-center justify-between border-b border-border px-5 py-3.5 transition-colors hover:text-primary"
                    >
                      {item.label}
                      <span aria-hidden>→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Who is Rotation for */}
          <section className="zine-tile p-6 md:col-span-12 md:p-10">
            <span
              className="pointer-events-none absolute -left-6 bottom-0 select-none font-display text-[8rem] font-bold text-primary/[0.06] md:text-[11rem]"
              aria-hidden
            >
              WHO?
            </span>
            <div className="relative z-10 grid gap-8 md:grid-cols-3">
              <h2 className="inline-block self-start border-b-2 border-primary pb-2 text-xl uppercase md:text-2xl">
                Who is Rotation for?
              </h2>
              <div className="grid gap-6 text-muted-foreground md:col-span-2 md:grid-cols-2">
                <p>
                  Rotation is for DJs who organise their own events and invite guest DJs to their city.
                </p>
                <p>
                  Create your own Rotation, invite another DJ and become part of the network. One day,
                  someone else may invite you. They might offer you a couch, breakfast or simply show you
                  the B-side of their city.
                </p>
                <p>
                  It is also for promoters and venue managers who curate music programmes and create
                  spaces where music, people and local culture come together.
                </p>
                <p>
                  Rotation is about music, hospitality and cultural exchange. It might mean offering a
                  guest DJ a place to stay, sharing breakfast, visiting a record shop, walking through the
                  city, or simply sharing some of your favourite places.
                </p>
              </div>
            </div>
          </section>

          {/* Footer line */}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-primary/40 py-5 md:col-span-12">
            <span className="label-mono text-muted-foreground">
              Rotation.city — the B-side of your city
            </span>
            <span className="label-mono text-muted-foreground">
              Music · Hospitality · Cultural exchange
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}
