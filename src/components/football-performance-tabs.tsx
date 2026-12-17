import type { ReactNode } from "react";
import { RouteTabs } from "./route-tabs";
import type { PickSport } from "@/lib/football-picks";

export function FootballPerformanceTabs({
  active,
  query,
  children,
  sport = "cfb",
}: {
  active: "picks" | "accuracy" | "players";
  query: string;
  children: ReactNode;
  sport?: PickSport;
}) {
  const base = `/${sport}/performance?${query}`;
  const hrefs = { players: `${base}&view=players`, accuracy: base, picks: `${base}&view=picks` };
  return (
    <>
      <RouteTabs
        label="Performance view"
        current={hrefs[active]}
        sections={[
          ...(sport === "nhl" ? [] : [{ label: "Player models", href: hrefs.players }]),
          { label: "Forecast accuracy", href: hrefs.accuracy },
          { label: "Predictions", href: hrefs.picks },
        ]}
      />
      {children}
    </>
  );
}
