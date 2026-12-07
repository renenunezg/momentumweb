"use client";
import type { ReactNode } from "react";
import { TeamLogo, type TeamLogoSource } from "@/components/team-logo";
import {
  CFB_ROUNDS,
  cfbBracketRounds,
  type CfbBracketGame,
  type CfbPlayoffPayload,
  type CfbPlayoffTeam,
} from "@/lib/cfb-playoffs";
import { playoffPercent } from "@/lib/football-playoff-format";

export type PlayoffIdentities = Record<number, TeamLogoSource>;
interface Props {
  payload: CfbPlayoffPayload;
  teams: Map<number, CfbPlayoffTeam>;
  identities: PlayoffIdentities;
  onTeam: (id: number) => void;
  action?: ReactNode;
}
const HEADINGS = ["First round", "Quarterfinals", "Semifinals", "Championship"];
export function CfbPlayoffBracket({
  payload,
  teams,
  identities,
  onTeam,
  action,
}: Props) {
  const selected = payload.stage === "selected";
  // A completed game shows each team's points; any other game its win chance.
  function line(
    id: number,
    seed: number,
    probability: number,
    points: number | null,
    winner: boolean,
  ) {
    const team = teams.get(id)!;
    const label =
      points === null
        ? `${playoffPercent(probability)} win chance${winner ? ", favored" : ""}`
        : `${points} points${winner ? ", won" : ", lost"}`;
    return (
      <button
        type="button"
        onClick={() => onTeam(id)}
        aria-label={`${team.team}, seed ${seed}, ${label}`}
        className={`grid min-h-11 w-full grid-cols-[1rem_1rem_minmax(0,1fr)] items-center gap-x-1 px-2 py-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring sm:grid-cols-[1.25rem_1.25rem_minmax(0,1fr)] sm:gap-x-2 sm:px-3 ${winner ? "bg-primary/5" : ""}`}
      >
        <span className="type-meta tabular-nums text-muted-foreground">
          {seed}
        </span>
        <TeamLogo team={identities[id]} name={team.team} className="size-4 sm:size-5" />
        <span className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <span className="type-meta font-semibold sm:type-label sm:font-semibold">
            {team.team}
          </span>
          <span
            className={`shrink-0 type-meta tabular-nums ${winner ? "font-semibold text-primary" : "text-muted-foreground"}`}
          >
            {points === null ? playoffPercent(probability) : points}
          </span>
        </span>
      </button>
    );
  }
  function game(g: CfbBracketGame) {
    return (
      <div
        key={`${g.home}-${g.away}`}
        className="w-full divide-y divide-border overflow-hidden rounded-lg border border-border bg-card"
      >
        {line(
          g.home,
          g.home_seed,
          g.home_win_probability,
          g.score?.home ?? null,
          g.winner === g.home,
        )}
        {line(
          g.away,
          g.away_seed,
          1 - g.home_win_probability,
          g.score?.away ?? null,
          g.winner === g.away,
        )}
        {g.score && (
          <p className="type-meta px-2 py-1 text-muted-foreground sm:px-3">
            Final
          </p>
        )}
      </div>
    );
  }
  const rounds = cfbBracketRounds(payload.path);
  return (
    <section
      aria-label={selected ? "Playoff bracket" : "Projected playoff bracket"}
      className="space-y-4"
    >
      <div>
        <div className="flex items-center justify-between gap-x-3">
          <h2 className="type-section">
            {selected ? "The bracket" : "The projected bracket"}
          </h2>
          {action}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {!selected
            ? "One possible field, filled out with the model favorite in every game."
            : payload.path.some((g) => g.score)
              ? "The committee's field and seeds. Finished games show the final score; every other game is filled out with the model favorite."
              : "The committee's field and seeds, filled out with the model favorite in every game."}{" "}
          Percentages are each team&apos;s chance to win that game; highlighted
          teams advance.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-4 lg:gap-5">
        {rounds.map((games, r) => (
          <div key={CFB_ROUNDS[r]} className="min-w-0">
            <h3 className="type-eyebrow mb-3 text-muted-foreground">
              {HEADINGS[r]}
            </h3>
            <div className="grid grid-cols-2 gap-3 lg:flex lg:h-[520px] lg:flex-col lg:justify-around">
              {games.map(game)}
            </div>
          </div>
        ))}
      </div>
      <p className="type-meta text-muted-foreground">
        Seeds 1 to 4 have byes and meet the first-round winners in the
        quarterfinals. First-round games are at the higher seed; later rounds
        are at neutral sites.
      </p>
    </section>
  );
}
