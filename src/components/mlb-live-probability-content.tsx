"use client";

import { liveProbabilitySettled, liveProbabilityStale, parseLiveProbability } from "@/lib/mlb-live-probability";
import { baseOccupancyLabel } from "@/lib/mlb-bases";
import { mlbTeamIdentity, mlbTeamName } from "@/lib/mlb-teams";
import { LiveProbabilityCard } from "./live-probability-card";
import { useLiveProbability } from "./use-live-probability";

export default function MlbLiveProbabilityContent({ gameId, away, home }: { gameId: number; away: string; home: string }) {
  const { data, error, now } = useLiveProbability(
    `/mlb/api/live-probability/${gameId}`, gameId, parseLiveProbability, liveProbabilitySettled,
  );
  const state = data?.state;
  const matchup = {
    away: mlbTeamName(away), home: mlbTeamName(home),
    awayLogo: mlbTeamIdentity(away), homeLogo: mlbTeamIdentity(home),
  };
  return (
    <LiveProbabilityCard matchup={matchup} data={data} status={data?.status ?? (error ? "Unavailable" : "Loading…")}
      error={error} stale={!!data && liveProbabilityStale(data, now)} timeline="innings"
      situation={state && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>{state.top ? "Top" : "Bottom"} {state.inning} &middot; {state.outs} out{state.outs === 1 ? "" : "s"} &middot; {state.balls}-{state.strikes}</span>
          <span className="text-xs text-muted-foreground">{baseOccupancyLabel(state.bases)}</span>
        </div>
      )}
    >
      Live probabilities assume league-average teams and ignore sportsbook odds.
      The model uses the score, inning, runners, outs, and count.
    </LiveProbabilityCard>
  );
}
