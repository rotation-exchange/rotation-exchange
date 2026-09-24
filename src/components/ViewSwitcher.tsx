import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { siteContent } from "@/data/siteContent";

export function ViewSwitcher({ view }: { view: "day" | "night" }) {
  const isDay = view === "day";

  return (
    <Button
      asChild
      variant="outline"
      className="fixed bottom-5 right-5 z-50 h-11 rounded-full border-border/70 bg-background/75 px-4 shadow-lg backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-background/90 sm:bottom-6 sm:right-6"
    >
      <Link to={isDay ? "/v2" : "/"} aria-label={`Switch to ${isDay ? siteContent.viewSwitcher.night : siteContent.viewSwitcher.day}`}>
        <span aria-hidden>{isDay ? "🌙" : "☀️"}</span>
        {isDay ? siteContent.viewSwitcher.night : siteContent.viewSwitcher.day}
      </Link>
    </Button>
  );
}