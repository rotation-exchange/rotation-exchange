import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ViewSwitcher } from "@/components/ViewSwitcher";
import { siteContent } from "@/data/siteContent";
import nightLogo from "@/assets/rotation-mark.png.asset.json";

export const Route = createFileRoute("/v2")({
  head: () => ({
    meta: [
      { title: siteContent.metadata.nightTitle },
      { name: "description", content: siteContent.metadata.description },
      { property: "og:title", content: siteContent.metadata.nightTitle },
      { property: "og:description", content: siteContent.metadata.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NightView,
});

function NightView() {
  const [open, setOpen] = useState<"create" | "explore" | null>(null);

  return (
    <div className="night-view min-h-screen bg-background text-foreground">
      <SiteHeader variant="night" />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-4">
          <section className="night-tile p-6 md:col-span-8 md:p-10">
            <span className="label-mono inline-block bg-primary px-3 py-1 font-bold text-primary-foreground">
              {siteContent.brand.domain}
            </span>
            <h1 className="relative z-10 mt-6 text-4xl leading-[0.95] uppercase text-primary sm:text-5xl md:text-6xl lg:text-7xl">
              {siteContent.hero.nightTitleLines.map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </h1>
            <p className="relative z-10 mt-6 max-w-lg text-lg text-foreground/90">
              {siteContent.hero.lineOne}
              <br />
              {siteContent.hero.lineTwo}
            </p>
          </section>

          <section className="night-tile md:col-span-4">
            <span className="night-tape right-2 top-2 z-10 rotate-[-12deg]" aria-hidden />
            <div className="relative flex aspect-square w-full items-center justify-center p-4 md:h-full md:aspect-auto md:p-6">
              <img
                src={nightLogo.url}
                alt={siteContent.images.nightLogoAlt}
                width={816}
                height={816}
                className="h-full w-full object-contain"
              />
            </div>
          </section>

          <NightMenu
            kind="create"
            open={open === "create"}
            onToggle={() => setOpen(open === "create" ? null : "create")}
          />
          <NightMenu
            kind="explore"
            open={open === "explore"}
            onToggle={() => setOpen(open === "explore" ? null : "explore")}
          />

          <section className="night-tile p-6 md:col-span-12 md:p-10">
            <span className="pointer-events-none absolute -left-6 bottom-0 select-none font-display text-[8rem] font-bold text-primary/[0.06] md:text-[11rem]" aria-hidden>
              {siteContent.about.nightBackdrop}
            </span>
            <div className="relative z-10 grid gap-8 md:grid-cols-3">
              <h2 className="inline-block self-start border-b-2 border-primary pb-2 text-xl uppercase md:text-2xl">
                {siteContent.about.heading}
              </h2>
              <div className="grid gap-6 md:col-span-2">
                <ul className="grid gap-6 md:grid-cols-3">
                  {siteContent.about.audience.map((item, i) => (
                    <li key={item} className="text-foreground/90">
                      <span className="label-mono block font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
                      <span className="mt-3 block">{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="grid gap-6 text-muted-foreground md:grid-cols-2">
                  {siteContent.about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </div>
            </div>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-primary/40 py-5 md:col-span-12">
            <span className="label-mono text-muted-foreground">{siteContent.footer.tagline}</span>
            <span className="label-mono text-muted-foreground">{siteContent.footer.themes}</span>
          </footer>
        </div>
      </main>
      <ViewSwitcher view="night" />
    </div>
  );
}

function NightMenu({
  kind,
  open,
  onToggle,
}: {
  kind: "create" | "explore";
  open: boolean;
  onToggle: () => void;
}) {
  const isCreate = kind === "create";
  const menu = isCreate ? siteContent.createMenu : siteContent.exploreMenu;

  return (
    <section className="night-tile relative z-10 p-1 md:col-span-6">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className={isCreate
          ? "w-full cursor-pointer bg-primary py-5 font-display text-xl font-bold uppercase text-primary-foreground transition-colors hover:bg-accent md:text-2xl"
          : "w-full cursor-pointer border border-primary bg-transparent py-5 font-display text-xl font-bold uppercase text-primary transition-colors hover:bg-primary hover:text-primary-foreground md:text-2xl"}
      >
        {isCreate ? siteContent.hero.createButton : siteContent.hero.exploreButton}
      </button>
      {open && (
        <ul className="relative z-10 mt-1 animate-in border-t border-primary/50 duration-300 slide-in-from-top-4 fade-in">
          {menu.map((item) => (
            <li key={item.to}>
              <Link to={item.to} className="label-mono flex items-center justify-between border-b border-border px-5 py-3.5 transition-colors hover:text-primary">
                {item.label}<span aria-hidden>→</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}