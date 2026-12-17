"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { FootballLeague } from "@/lib/football-slates";
import type { TeamLogoSource } from "./team-logo";

function loading() {
  return <p role="status" className="p-5 text-sm text-muted-foreground">Loading win probability…</p>;
}

const FootballContent = dynamic(() => import("./football-live-probability-content"), { loading });
const HockeyContent = dynamic(() => import("./nhl-live-probability-content"), { loading });
const BaseballContent = dynamic(() => import("./mlb-live-probability-content"), { loading });

export interface ProbabilityMatchup {
  away: string;
  home: string;
  awayLogo?: TeamLogoSource;
  homeLogo?: TeamLogoSource;
}

type Game = ProbabilityMatchup & (
  | { league: FootballLeague | "nhl"; gameId: string }
  | { league: "mlb"; gameId: number }
);

// The football schedule opens this same panel from a delegated click on a live score.
export function LiveProbabilityPanel(game: Game) {
  return (
    <DialogContent className="max-w-xl bg-card p-0 sm:p-0">
      <DialogTitle className="flex min-h-15 items-center gap-3 border-b px-4 pr-14 text-lg font-semibold tracking-tight sm:px-6">
        <span className="study-label type-eyebrow text-primary">{game.league.toUpperCase()}</span>
        Win probability
      </DialogTitle>
      <DialogDescription className="sr-only">{game.away} at {game.home}</DialogDescription>
      {game.league === "mlb" ? <BaseballContent key={game.gameId} {...game} />
        : game.league === "nhl" ? <HockeyContent key={game.gameId} {...game} />
        : <FootballContent key={game.gameId} {...game} league={game.league} />}
    </DialogContent>
  );
}

export function LiveProbabilityDialog(game: Game) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger aria-label={`Win probability for ${game.away} at ${game.home}`}
        className="inline-flex items-center gap-1.5 rounded-sm px-1 py-1 text-xs font-normal text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
        <ChartNoAxesCombined className="size-3.5" aria-hidden="true" />Win probability
      </DialogTrigger>
      {open && <LiveProbabilityPanel {...game} />}
    </Dialog>
  );
}
