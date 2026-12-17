"use client";

import { useState, type ReactNode } from "react";
import { ToggleGroup } from "./toggle-group";

export function BallotView({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const [view, setView] = useState<"win" | "vote">("win");
  const boards = <div className="grid gap-4 lg:grid-cols-2">{children}</div>;
  if (!enabled) return boards;
  return (
    <div data-ballot={view} className="space-y-3">
      <ToggleGroup label="Forecast measure" variant="pill" value={view} onChange={setView}
        options={[{ key: "win", label: "Win probability" }, { key: "vote", label: "Ballot share" }]} />
      {boards}
    </div>
  );
}
