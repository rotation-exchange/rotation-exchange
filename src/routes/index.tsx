import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ViewSwitcher } from "@/components/ViewSwitcher";
import { Button } from "@/components/ui/button";
import { siteContent } from "@/data/siteContent";
import luggage from "@/assets/dj-luggage.jpg";
import wordmark from "@/assets/rotation-wordmark.jpg";
import routeMap from "@/assets/rotation-map.jpg";
import flowerLogo from "@/assets/rotation-flower.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: siteContent.metadata.title },
      {
        name: "description",
        content:
          siteContent.metadata.description,
      },
      { property: "og:title", content: siteContent.metadata.title },
      {
        property: "og:description",
        content: siteContent.metadata.description,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SLIDES = [
  {
    src: wordmark,
    alt: siteContent.images.wordmarkAlt,
  },
  {
    src: routeMap,
    alt: siteContent.images.departuresAlt,
  },
  {
    src: luggage,
    alt: siteContent.images.luggageAlt,
  },
  {
    src: flowerLogo,
    alt: siteContent.images.flowerAlt,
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
            <p className="label-mono text-primary">{siteContent.brand.domain}</p>
            <h1 className="mt-6 font-display text-3xl leading-[1.05] sm:text-4xl md:text-5xl">
              {siteContent.hero.dayTitle}
            </h1>
            <p className="mt-8 max-w-md text-lg text-muted-foreground">
              {siteContent.hero.lineOne}
              <br />
              {siteContent.hero.lineTwo}
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Button
                variant="hero"
                size="wide"
                onClick={() => setOpen(open === "create" ? null : "create")}
              >
                {siteContent.hero.createButton}
              </Button>
              <Button
                variant="ink"
                size="wide"
                onClick={() => setOpen(open === "explore" ? null : "explore")}
              >
                {siteContent.hero.exploreButton}
              </Button>
            </div>

            {open && (
              <ul
                key={open}
                className="mt-6 max-w-md origin-top animate-in border-t border-border duration-300 slide-in-from-top-4 fade-in"
              >
                {(open === "create" ? siteContent.createMenu : siteContent.exploreMenu).map((item) => (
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
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">{siteContent.about.heading}</h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {siteContent.about.audience.map((item, i) => (
              <li key={item} className="text-muted-foreground">
                <span className="label-mono block font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
                <span className="mt-3 block">{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {siteContent.about.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-muted-foreground">{paragraph}</p>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <p className="label-mono mx-auto max-w-6xl px-4 text-muted-foreground sm:px-6">
          {siteContent.footer.tagline}
        </p>
      </footer>
      <ViewSwitcher view="day" />
    </div>
  );
}
