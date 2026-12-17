"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { TeamLogo, type TeamLogoSource } from "./team-logo";
import { formatNumber, formatOdds, formatPct } from "@/lib/utils";
import { ReportTools } from "./report-tools";

type Side = { name: string; short?: string | null; logo?: TeamLogoSource; color?: string | null;
  pricing?: { fair: number | null; price?: number | null; provider: string | null };
};
type Match = { id: number | string; away: Side; home: Side; time: string };

export function MatchupList<T extends Match>({ games, render }: { games: T[]; render: (game: T) => ReactNode }) {
  const [selected, select] = useState<Match["id"]>();
  const active = games.find(game => game.id === selected) ?? games[0];
  if (!active) return null;
  return (
    <div className="grid items-start gap-3 md:grid-cols-[minmax(13rem,26%)_minmax(0,1fr)]">
      <div className="forward-panel min-w-0 overflow-hidden">
        <div className="hidden items-baseline justify-between border-b px-4 py-3 md:flex">
          <h3 className="font-semibold">Game slate</h3>
          <span className="type-meta text-muted-foreground">{games.length} {games.length === 1 ? "game" : "games"}</span>
        </div>
        <div role="group" aria-label="Game slate" className="flex snap-x gap-1 overflow-x-auto p-1.5 md:max-h-[29rem] md:flex-col md:overflow-y-auto">
          {games.map(game => (
            <button key={game.id} type="button" aria-pressed={active.id === game.id} onClick={() => select(game.id)}
              aria-label={`${game.away.name} at ${game.home.name}, ${game.time}`}
              className="relative grid w-44 shrink-0 snap-start cursor-pointer gap-1 rounded-[14px_7px] px-3 py-2.5 text-left hover:bg-muted aria-pressed:bg-muted aria-pressed:text-primary md:w-full md:after:absolute md:after:right-2 md:after:top-1/2 md:after:content-['›']">
              <span className="type-meta text-muted-foreground">{game.time}</span>
              <span className={game.away.short && game.home.short ? "flex items-center gap-1.5" : "grid gap-1 pr-2"}>
                <SlateTeam team={game.away} />
                {game.away.short && game.home.short && <span className="text-xs text-muted-foreground">at</span>}
                <SlateTeam team={game.home} />
              </span>
            </button>
          ))}
        </div>
      </div>
      <div key={active.id} className="min-w-0">{render(active)}</div>
    </div>
  );
}

function SlateTeam({ team }: { team: Side }) {
  return <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold">
    <TeamLogo team={team.logo} name={team.name} /><span className="truncate">{team.short ?? team.name}</span>
  </span>;
}

export function ForecastScore({ away, home, values, label, summary, digits = 1 }: {
  away: Side; home: Side; values: [number, number]; label: string; summary?: string; digits?: number;
}) {
  return (
    <div className="forecast-score" style={{ "--away": away.color, "--home": home.color } as CSSProperties}>
      {[away, home].map((side, i) => (
        <div key={side.name} className={i ? "col-start-3" : "col-start-1"}>
          <span className="team-orbit" style={{ "--club": side.color } as CSSProperties}>
            <TeamLogo team={side.logo} name={side.name} className="forecast-logo" />
          </span>
          <div className="forecast-team">{side.name}</div>
          <div className="mt-1 text-xs text-muted-foreground">{i ? "Home" : "Away"}</div>
        </div>
      ))}
      <div className="col-start-2 row-start-1">
        <p className="type-meta text-muted-foreground">{label}</p>
        <div className="forecast-points">
          {formatNumber(values[0], digits)} <span className="text-muted-foreground">–</span> {formatNumber(values[1], digits)}
        </div>
        {summary && <p className="mt-1 text-xs text-muted-foreground">{summary}</p>}
      </div>
    </div>
  );
}

export function OutcomeTrack({ win, push = 0, loss = 1 - win - push }: { win: number; push?: number; loss?: number }) {
  return (
    <span className="outcome-track" aria-hidden="true">
      <span className="bg-chart-primary" style={{ width: win * 100 + "%" }} />
      <span className="bg-muted" style={{ width: push * 100 + "%" }} />
      <span className="bg-chart-comparison" style={{ width: Math.max(0, loss) * 100 + "%" }} />
    </span>
  );
}

type Forecast = Match & { scores: [number, number]; chances: [number, number] };

export function GameForecasts({ games, label }: { games: Forecast[]; label: string }) {
  return <MatchupList games={games} render={game => (
    <div className="mb-4"><GameForecast game={game} label={label} /></div>
  )} />;
}

export function GameForecast({ game, label, status, children }: {
  game: Forecast;
  label: string;
  status?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section data-report aria-label={`${game.away.name} at ${game.home.name}`} className="forward-panel overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2 [&>button]:shrink-0">
        {status ?? <span className="type-meta">{game.time}</span>}
        <ReportTools title={`${game.away.name} at ${game.home.name}`} data={{
          kind: "game", context: game.time, note: "Pregame win probabilities. Team order follows the matchup.",
          score: {
            label, away: game.away.name, home: game.home.name,
            values: game.scores.map(n => formatNumber(n, 2)).join(" – "),
          },
          lines: [{ label: "Win probability", detail: `${game.away.name}   ${formatPct(game.chances[0])}     /     ${game.home.name}   ${formatPct(game.chances[1])}`, win: game.chances[0], push: 0 }],
        }} />
      </div>
      <ForecastScore {...game} values={game.scores} label={label} digits={2} />
      <div className="space-y-3 p-5">
        <h3 className="type-subsection">Pregame win probability</h3>
        <div className="flex justify-between gap-4 text-sm tabular-nums">
          <span>{game.away.short ?? game.away.name} <strong>{formatPct(game.chances[0])}</strong></span>
          <span className="text-right">{game.home.short ?? game.home.name} <strong>{formatPct(game.chances[1])}</strong></span>
        </div>
        <OutcomeTrack win={game.chances[0]} loss={game.chances[1]} />
        {game.away.pricing && game.home.pricing && (
          <div className="grid grid-cols-2 gap-3 border-t pt-3 text-sm tabular-nums">
            {[game.away, game.home].map(team => (
              <div key={team.name} className="last:text-right">
                <div className="type-meta text-muted-foreground">Model / {team.pricing?.provider || "Book"}</div>
                <strong>{formatOdds(team.pricing?.fair)} / {formatOdds(team.pricing?.price)}</strong>
              </div>
            ))}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
