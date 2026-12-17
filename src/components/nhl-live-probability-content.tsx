"use client";

import {
  nhlLiveProbabilityClock,
  nhlLiveProbabilitySettled,
  nhlLiveProbabilityStale,
  parseNhlLiveProbability,
} from "@/lib/nhl-live-probability";
import { LiveProbabilityCard } from "./live-probability-card";
import type { ProbabilityMatchup } from "./live-probability-dialog";
import { useLiveProbability } from "./use-live-probability";

export default function NhlLiveProbabilityContent({ gameId, ...matchup }: ProbabilityMatchup & { gameId: string }) {
  const { data, error, now } = useLiveProbability(
    `/nhl/api/live-probability/${gameId}`, gameId, parseNhlLiveProbability, nhlLiveProbabilitySettled,
  );
  const status = !data ? (error ? "Unavailable" : "Loading…")
    : data.abstract_state === "Final" ? "Final"
    : data.abstract_state === "Pre" ? "Pregame"
    : data.abstract_state === "Off" ? data.status
    : nhlLiveProbabilityClock(data);

  return (
    <LiveProbabilityCard matchup={matchup} data={data} status={status} error={error}
      stale={!!data && nhlLiveProbabilityStale(data, now)} timeline="periods">
      The model starts with pregame expected goals and updates for the score, time remaining,
      power plays, and empty nets. Overtime and the shootout are an even split.
      Live probabilities exclude live sportsbook odds, goalies, and injuries.
    </LiveProbabilityCard>
  );
}
