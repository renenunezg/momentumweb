import { GameForecast, GameViews, type Forecast } from "./matchup";
import { mlbGameSelections } from "@/lib/daily-picks";
import { Fragment } from "react";
import { MlbBaseOutState } from "@/components/mlb-base-out-state";
import { LiveProbabilityDialog } from "@/components/live-probability-dialog";
import { cn, formatNumber, formatOdds, formatPct } from "@/lib/utils";
import type { GameMatchup, ModelOutput } from "@/lib/types";
import { gameStatus, type GameStatus } from "@/lib/game-status";
import { TableRow, TableCell } from "@/components/ui/table";
import { GamesTableLayout, GameMatchupHeader } from "@/components/games-table-layout";
import { EvBadge } from "@/components/ev-badge";
import { TeamLogo } from "@/components/team-logo";
import { mlbTeamIdentity, mlbTeamName } from "@/lib/mlb-teams";

/**
 * The whole slate as one table. Column labels are printed once in the header
 * rather than repeated under every value, and each game is a titled group of
 * two team rows.
 */
function TeamRow({
  prediction,
  game,
  score,
}: {
  prediction: ModelOutput;
  game: Forecast;
  score: number | null;
}) {
  const hasEvPlay = prediction.ev_flag !== "No Play";
  const confidence = prediction.ml_confidence;
  const isPositiveEdge = confidence != null && confidence > 0;

  return (
    <TableRow className="h-12 [&>td]:py-1.5 [&>td]:leading-4">
      <TableCell className="w-full min-w-40 whitespace-normal">
        <div className="flex items-center gap-2">
          <TeamLogo
            team={mlbTeamIdentity(prediction.team)}
            name={prediction.team}
            className="size-6 shrink-0"
          />
          <span className={cn("font-semibold tracking-wide", hasEvPlay && "text-primary")}>
            {prediction.team}
          </span>
          <span aria-live="polite" className="contents">
            {score != null && (
              <span className="font-semibold tabular-nums">{score}</span>
            )}
          </span>
        </div>
        <span className="mt-0.5 block font-sans text-xs leading-tight text-muted-foreground">
          {prediction.starter ?? "TBD"}
        </span>
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {formatNumber(prediction.expected_runs)}
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {formatPct(prediction.win_prob)}
      </TableCell>
      <TableCell
        className={cn(
          "text-right font-semibold tabular-nums",
          isPositiveEdge
            ? "text-positive"
            : confidence != null
              ? "text-negative"
              : "text-muted-foreground"
        )}
      >
        {formatPct(confidence)}
      </TableCell>
      <TableCell className="text-right tabular-nums">
        <span>{formatOdds(prediction.our_odds)}</span>
        <span className="mx-0.5 text-muted-foreground">/</span>
        <span className="text-muted-foreground">
          {formatOdds(prediction.moneyline)}
        </span>
      </TableCell>
      <TableCell className="text-right">
        <EvBadge game={game} prediction={prediction} />
      </TableCell>
    </TableRow>
  );
}

const stampTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Los_Angeles" });

// When the displayed prediction was last written, against first pitch. A
// stamp after the start is shown as such rather than hidden.
function PredictionStamp({ matchup, started }: { matchup: GameMatchup; started: boolean }) {
  const stamps = [matchup.away.prediction_updated_at, matchup.home.prediction_updated_at]
    .filter((s): s is string => s != null)
    .map((s) => Date.parse(s))
    .filter((t) => !Number.isNaN(t));
  if (stamps.length === 0) return null;
  const written = new Date(Math.max(...stamps)).toISOString();
  const start = matchup.start_time ? Date.parse(matchup.start_time) : NaN;
  const late = started && !Number.isNaN(start) && Date.parse(written) > start;
  return (
    <>
      {" "}&middot;{" "}
      {late
        ? <span className="text-amber-600 dark:text-amber-400">Prediction rewritten {stampTime(written)} PT, after first pitch</span>
        : <>Prediction {started ? "frozen" : "updated"} {stampTime(written)} PT</>}
    </>
  );
}

function MlbStatus({ matchup, status, score }: { matchup: GameMatchup; status: GameStatus; score?: string }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className={cn("type-eyebrow", status.isLive ? "text-primary" : "text-muted-foreground")}>
        {status.isFinal ? "Final" : status.isLive ? status.liveLabel : status.startTime}
      </span>
      {status.isLive && <MlbBaseOutState bases={matchup.bases} outs={matchup.outs} />}
      {score && <strong className="text-sm tabular-nums">{score}</strong>}
      {status.showScores && (
        <LiveProbabilityDialog league="mlb" gameId={matchup.game_pk} away={matchup.away_team} home={matchup.home_team} />
      )}
      {status.lineupsPending && <span className="type-meta text-muted-foreground">Lineups pending</span>}
    </span>
  );
}

// The probability used to price a prediction can differ from the game forecast.
// Only attribute a tier or profit to a matching recorded decision.
function recordedDecision(row: ModelOutput, market: string) {
  const context = row.prediction_context;
  if (!context || typeof context !== "object" || Array.isArray(context)) return;
  const pick = context.pick;
  if (!pick || typeof pick !== "object" || Array.isArray(pick)) return;
  if (pick.team != null && pick.team !== row.team) return;
  if (pick.price != null && pick.price !== (market === "h2h" ? row.moneyline : row.spread_odds)) return;
  if ((market === "h2h" && pick.market === "ml") || (market === "spreads" && pick.market === "rl")) return pick;
}

function mlbForecast(m: GameMatchup, status: GameStatus): Forecast {
  const predictions: NonNullable<Forecast["predictions"]> = [];
  for (const { market, label, row, price, probability } of mlbGameSelections([m.home, m.away])) {
    const decision = recordedDecision(row, market);
    const total = market === "totals";
    const moneyline = market === "h2h";
    const priced = typeof decision?.probability === "number" ? decision.probability : null;
    const tier = decision?.tier;
    const badge = tier === "value" ? "Value" : tier === "lean" ? "Lean" : tier === "minimum" ? "Daily minimum" : undefined;
    const explanation = tier === "minimum"
      ? "This game made the daily minimum as one of the best available prices, even though it fell below the usual threshold."
      : tier === "lean"
        ? "This was the best available side for the game, with slightly negative expected value at the published price."
        : tier === "value"
          ? "This side had the highest expected value at the best available price and met the model’s value threshold."
          : total
            ? "The forecast compares the simulated run total with the posted line. A tie on the line returns the stake."
            : "The model compares moneylines and run lines at the best available prices. The game forecast can differ from the probability used for pricing.";
    const line = total ? row.total : row.spread;
    const push = moneyline || (line != null && !Number.isInteger(line)) ? 0
      : total && row.p_over != null && row.p_under != null ? Math.max(0, 1 - row.p_over - row.p_under) : null;
    predictions.push({
      text: [label, price == null ? null : formatOdds(price)].filter(Boolean).join(" "),
      tone: total ? "accent-amber" : "primary",
      details: {
        league: "MLB", market: moneyline ? "Moneyline" : total ? "Total runs" : "Run line",
        team: total ? undefined : row.team, selection: label, badge, explanation, price, timestamp: row.prediction_updated_at,
        win_probability: priced ?? probability, push_probability: push,
        forecastOnly: priced == null,
        probabilityLabel: priced != null ? "Pricing probability" : moneyline ? "Forecast win probability" : total ? "Forecast probability" : "Forecast cover probability",
        expected_value_per_unit: typeof decision?.expected_value === "number" ? decision.expected_value : null,
        context: [
          ["Expected runs", `${m.away.team} ${formatNumber(m.away.expected_runs, 2)} – ${formatNumber(m.home.expected_runs, 2)} ${m.home.team}`],
          [`${m.away.team} starter`, m.away.starter ?? "TBD"],
          [`${m.home.team} starter`, m.home.starter ?? "TBD"],
        ],
      },
    });
  }
  if (!predictions.length && !status.lineupsPending) predictions.push({ text: "No play", tone: "muted-foreground" });
  function side(row: ModelOutput) {
    const logo = mlbTeamIdentity(row.team);
    return {
      name: mlbTeamName(row.team), short: row.team, logo, color: logo?.color,
      pricing: { label: "Model / Book", value: `${formatOdds(row.our_odds)} / ${formatOdds(row.moneyline)}` },
    };
  }
  return {
    id: m.game_pk, time: status.startTime ?? "Time TBD", start: m.start_time,
    result: status.showScores && m.away_score != null && m.home_score != null ? `${m.away.team} ${m.away_score} – ${m.home_score} ${m.home.team}` : undefined,
    away: side(m.away), home: side(m.home),
    scores: [m.away.expected_runs, m.home.expected_runs], chances: [m.away.win_prob, m.home.win_prob],
    predictions: predictions.length ? predictions : undefined,
  };
}

export function GamesTable({ matchups }: { matchups: GameMatchup[] }) {
  const games = matchups.map(matchup => {
    const status = gameStatus(matchup);
    return { matchup, status, game: mlbForecast(matchup, status) };
  });
  return (
    <GameViews cards={games.map(({ matchup, game, status }) => (
      <GameForecast key={game.id} label="Expected runs" game={game}
        status={<MlbStatus matchup={matchup} status={status} score={game.result} />}
        footer={<>{matchup.away.starter ?? "TBD"} vs {matchup.home.starter ?? "TBD"}
          <PredictionStamp matchup={matchup} started={status.showScores} /></>} />
    ))} table={
      <GamesTableLayout caption="Today's games with model predictions and live scores" projectionLabel="xR">
        {games.map(({ matchup, game, status }) => (
          <Fragment key={matchup.game_pk}>
            <GameMatchupHeader away={matchup.away_team} home={matchup.home_team}
              hasPlay={status.hasEvPlay} status={<MlbStatus matchup={matchup} status={status} />}
              detail={<>{matchup.venue ?? game.time}<PredictionStamp matchup={matchup} started={status.showScores} /></>} />
            <TeamRow game={game} prediction={matchup.away} score={status.showScores ? matchup.away_score : null} />
            <TeamRow game={game} prediction={matchup.home} score={status.showScores ? matchup.home_score : null} />
          </Fragment>
        ))}
      </GamesTableLayout>
    } />
  );
}
