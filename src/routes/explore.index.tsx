import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/explore/")({
  head: () => ({
    meta: [
      { title: "Explore the Scene — Rotation" },
      {
        name: "description",
        content: "Browse profiles ready to spin, or Rotation residents by city ready to host.",
      },
      { property: "og:title", content: "Explore the Scene — Rotation" },
      { property: "og:description", content: "Selectors ready to spin, cities ready to host." },
    ],
  }),
  component: ExploreIndex,
});

function ExploreIndex() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="label-mono text-primary">Explore the Scene</p>
        <h1 className="mt-4 font-display text-4xl">Where do you want to go?</h1>
        <ul className="mt-10 border-t border-border">
          {[
            { label: "profiles", to: "/explore/djs" as const },
            { label: "rotation residents by city", to: "/explore/cities" as const },
          ].map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="label-mono flex items-center justify-between border-b border-border py-5 hover:text-primary"
              >
                {item.label}
                <span aria-hidden>→</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}