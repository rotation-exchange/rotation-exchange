import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { ViewSwitcher } from "@/components/ViewSwitcher";

type ViewMode = "day" | "night";

type ViewModeContextValue = {
  view: ViewMode;
  setView: (view: ViewMode) => void;
};

const ViewModeContext = createContext<ViewModeContextValue>({
  view: "day",
  setView: () => undefined,
});

const STORAGE_KEY = "rotation-view";

export function useViewMode() {
  return useContext(ViewModeContext);
}

export function ViewModeProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const routeView: ViewMode | null = pathname === "/v2" ? "night" : pathname === "/" ? "day" : null;
  const [savedView, setSavedView] = useState<ViewMode>(routeView ?? "day");
  const view = routeView ?? savedView;

  useEffect(() => {
    if (routeView) {
      setSavedView(routeView);
      window.localStorage.setItem(STORAGE_KEY, routeView);
      return;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "day" || stored === "night") setSavedView(stored);
  }, [routeView]);

  const setView = (nextView: ViewMode) => {
    setSavedView(nextView);
    window.localStorage.setItem(STORAGE_KEY, nextView);
  };

  return (
    <ViewModeContext.Provider value={{ view, setView }}>
      <div className={`${view === "night" ? "night-view bg-background" : ""} min-h-screen text-foreground`}>
        {children}
        <ViewSwitcher />
      </div>
    </ViewModeContext.Provider>
  );
}