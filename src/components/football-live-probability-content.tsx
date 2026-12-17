"use client";

import { liveProbabilitySettled, liveProbabilityStale, parseFootballLiveProbability } from "@/lib/football-live-probability";
import type { FootballLeague } from "@/lib/football-slates";
import { LiveProbabilityCard } from "./live-probability-card";
import type { ProbabilityMatchup } from "./live-probability-dialog";
import { useLiveProbability } from "./use-live-probability";

export default function FootballLiveProbabilityContent({ league, gameId, ...matchup }: ProbabilityMatchup & {
  league: FootballLeague; gameId: string;
}) {
  const { data, error, now } = useLiveProbability(
    `/${league}/api/live-probability/${gameId}`, gameId, parseFootballLiveProbability, liveProbabilitySettled,
  );
  const status = !data ? (error ? "Unavailable" : "Loading…")
    : data.abstract_state === "Final" ? "Final"
    : data.abstract_state === "Pre" ? "Pregame"
    : data.abstract_state === "Off" ? data.status
    : data.period == null ? "In progress"
    : data.period > 4 ? "Overtime" : `Q${data.period} ${data.clock ?? ""}`.trim();

  return (
    <LiveProbabilityCard matchup={matchup} data={data} status={status} error={error}
      stale={!!data && liveProbabilityStale(data, now)} timeline="quarters">
      {league === "nfl"
        ? "The model uses the score, time remaining, possession, down and distance, field position, and timeouts. It excludes live sportsbook odds and injuries."
        : "The model uses the score, time remaining, and possession. It excludes live sportsbook odds, injuries, and field position."}{" "}
      The starting point is the published pregame line, which blends the model and sportsbook lines.
    </LiveProbabilityCard>
  );
}
