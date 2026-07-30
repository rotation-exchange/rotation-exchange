import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { AVAILABILITY_OPTIONS, type Availability } from "@/lib/rotation-data";

export const Route = createFileRoute("/availability")({
  head: () => ({
    meta: [
      { title: "My availability — Rotation" },
      {
        name: "description",
        content: "Set your Rotation status: ready to spin, ready to host or currently unavailable.",
      },
      { property: "og:title", content: "My availability — Rotation" },
      { property: "og:description", content: "Ready to spin, ready to host or unavailable." },
    ],
  }),
  component: AvailabilityPage,
});

function AvailabilityPage() {
  const [status, setStatus] = useState<Availability>("ready to spin");

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="label-mono text-primary">My availability</p>
        <h1 className="mt-4 font-display text-4xl">How are you rotating?</h1>
        <ul className="mt-10 border-t border-border">
          {AVAILABILITY_OPTIONS.map((option) => (
            <li key={option}>
              <button
                onClick={() => setStatus(option)}
                className={`label-mono flex w-full items-center justify-between border-b border-border py-5 text-left transition-colors ${
                  status === option ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option}
                <span aria-hidden>{status === option ? "●" : "○"}</span>
              </button>
            </li>
          ))}
        </ul>
        <Button
          variant="hero"
          size="wide"
          className="mt-8"
          onClick={() => toast.success(`Status set: ${status}`)}
        >
          Save status
        </Button>
      </main>
    </div>
  );
}