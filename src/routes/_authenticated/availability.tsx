import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { AVAILABILITY_OPTIONS, type Availability } from "@/lib/rotation-data";
import { myProfileQueryOptions } from "@/lib/profiles";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/availability")({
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
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: existing } = useQuery(myProfileQueryOptions(user?.id));
  const [status, setStatus] = useState<Availability[]>(["ready to spin"]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setStatus(
      (existing.availabilities?.length
        ? existing.availabilities
        : [existing.availability ?? "ready to spin"]) as Availability[],
    );
  }, [existing]);

  const toggle = (option: Availability) =>
    setStatus((prev) => {
      if (option === "currently unavailable") return ["currently unavailable"];
      const next = prev.filter((v) => v !== "currently unavailable");
      const toggled = next.includes(option) ? next.filter((v) => v !== option) : [...next, option];
      return toggled.length ? toggled : [option];
    });

  const save = async () => {
    if (!user) return;
    if (!existing) {
      toast.error("Create your bio first, then set your status");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ availability: status[0] ?? "ready to spin", availabilities: status } as never)
      .eq("user_id", user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    await queryClient.invalidateQueries({ queryKey: ["my-profile"] });
    await queryClient.invalidateQueries({ queryKey: ["profiles"] });
    toast.success(`Status set: ${status.join(", ")}`);
  };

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
                onClick={() => toggle(option)}
                className={`label-mono flex w-full items-center justify-between border-b border-border py-5 text-left transition-colors ${
                  status.includes(option)
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option}
                <span aria-hidden>{status.includes(option) ? "●" : "○"}</span>
              </button>
            </li>
          ))}
        </ul>
        <Button variant="hero" size="wide" className="mt-8" disabled={saving} onClick={save}>
          {saving ? "Saving…" : "Save status"}
        </Button>
      </main>
    </div>
  );
}