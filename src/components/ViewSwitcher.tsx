import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { siteContent } from "@/data/siteContent";
import { DjSetsPlayer } from "@/components/DjSetsPlayer";
import { useViewMode } from "@/components/ViewMode";

export function ViewSwitcher() {
  const { view, setView } = useViewMode();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isDay = view === "day";

  const switchView = () => {
    const nextView = isDay ? "night" : "day";
    setView(nextView);
    if (pathname === "/") void navigate({ to: "/v2" });
    else if (pathname === "/v2") void navigate({ to: "/" });
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <Button
        type="button"
        variant="outline"
        className="h-11 rounded-full border-border/70 bg-background/75 px-4 shadow-lg backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-background/90"
        onClick={switchView}
        aria-label={`Switch to ${isDay ? siteContent.viewSwitcher.night : siteContent.viewSwitcher.day}`}
      >
        <span aria-hidden>{isDay ? "🌙" : "☀️"}</span>
        {isDay ? siteContent.viewSwitcher.night : siteContent.viewSwitcher.day}
      </Button>
      <DjSetsPlayer />
    </div>
  );
}
