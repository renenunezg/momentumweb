import { teamColor } from "@/lib/team-colors";
import { GameForecast, GameViews, TablePrediction, type Forecast } from "./matchup";
import { SITE_TIME_ZONE } from "@/lib/site-time";
import { Fragment } from "react";
import { TeamLogo } from "@/components/team-logo";
import { TableCell, TableRow } from "@/components/ui/table";
import { GamesTableLayout, GameMatchupHeader } from "@/components/games-table-layout";
import { LiveProbabilityDialog } from "@/components/live-probability-dialog";
import { cn, formatNumber, formatOdds, formatPct, formatSigned, impliedProbability } from "@/lib/utils";
import { PROVIDER_NAMES } from "@/lib/nhl-format";
import type { NhlDecision } from "@/lib/nhl-picks";
import { nhlPickResult, type NhlLiveGame } from "@/lib/nhl-live";
import type { NhlGameProjection, NhlTeamIdentity } from "@/lib/types";

export type NhlBookPrice = { price: number; provider: string } | null;

export type NhlMatchup = {
  projection: NhlGameProjection;
  home: NhlTeamIdentity | undefined;
  away: NhlTeamIdentity | undefined;
  // League rank in the latest model ratings; null when the team is unrated.
  homeRank: number | null;
  awayRank: number | null;
  homeBook: NhlBookPrice;
  awayBook: NhlBookPrice;
  bookTotal: number | null;
  moneyline: NhlDecision | null;
  total: NhlDecision | null;
  decisionsUnavailable: boolean;
  live: NhlLiveGame | null;
};

function startLabel(start: string): string {
  return (
    new Date(start).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: SITE_TIME_ZONE,
    }) + " PT"
  );
}

function providerName(key: string): string {
  return PROVIDER_NAMES[key] ?? key;
}

function pregameQuote(matchup: NhlMatchup, side: "home" | "away") {
  const { projection, moneyline } = matchup;
  const win = projection[`${side}_win_prob`];
  const book = side === "home" ? matchup.homeBook : matchup.awayBook;
  const picked = moneyline?.status === "recommended" && moneyline.side === side;
  // The displayed pick must use its recorded price and edge, even if a newer
  // quote exists or the latest feed cannot pass freshness verification.
  const price = picked ? moneyline.price : book?.price;
  const edge = picked
    ? moneyline.probability_edge
    : book ? win - impliedProbability(book.price) : null;
  const provider = picked
    ? moneyline.provider ?? providerName(moneyline.provider_key ?? "")
    : book ? providerName(book.provider) : null;
  return { price, provider, picked, edge };
}

function TeamRow({
  matchup,
  game,
  side,
}: {
  matchup: NhlMatchup;
  game: Forecast;
  side: "home" | "away";
}) {
  const { projection, moneyline, total, live } = matchup;
  const team = side === "home" ? matchup.home : matchup.away;
  const name = side === "home" ? projection.home_team : projection.away_team;
  const rank = side === "home" ? matchup.homeRank : matchup.awayRank;
  const lambda = side === "home" ? projection.home_lambda : projection.away_lambda;
  const win = side === "home" ? projection.home_win_prob : projection.away_win_prob;
  const fair = side === "home" ? projection.home_fair_price : projection.away_fair_price;
  const minimum =
    side === "home" ? projection.home_minimum_price : projection.away_minimum_price;
  const { price, provider, picked, edge } = pregameQuote(matchup, side);
  const totalPicked = total?.status === "recommended";
  const score =
    live && live.state !== "pre"
      ? side === "home"
        ? live.home_score
        : live.away_score
      : null;

  return (
    <TableRow className="h-12 [&>td]:py-1.5 [&>td]:leading-4">
      <TableCell className="whitespace-normal">
        <div className="flex items-center gap-1.5">
          <TeamLogo team={team} name={name} className="-mx-1 h-7 w-9" />
          <span className={cn("font-semibold", picked && "text-primary")}>
            {name}
            {rank != null && (
              <span className="ml-1 text-[10px] font-normal tabular-nums text-muted-foreground" title="Rank in the NHL model ratings">
                {rank}
              </span>
            )}
          </span>
          <span aria-live="polite" className="contents">
            {score != null && (
              <span className="font-semibold tabular-nums">{score}</span>
            )}
          </span>
        </div>
      </TableCell>
      <TableCell className="text-center tabular-nums">{formatNumber(lambda, 2)}</TableCell>
      <TableCell className="text-center tabular-nums">{formatPct(win)}</TableCell>
      <TableCell
        className={cn(
          "text-center font-semibold tabular-nums",
          edge == null
            ? "text-muted-foreground"
            : edge >= 0.13
              ? "text-positive"
              : edge < 0
                ? "text-negative"
                : "",
        )}
        title={edge == null ? "No verified book quote" : picked ? "Recorded edge at publication, in percentage points" : "Edge against the recorded pregame quote, in percentage points"}
      >
        {edge == null
          ? <span className="text-xs font-normal">No quote</span>
          : `${formatSigned(edge * 100, 1)}%`}
      </TableCell>
      <TableCell className="text-center tabular-nums">
        <span>{formatOdds(fair)}</span>
        <span className="mx-0.5 text-muted-foreground">/</span>
        <span className="text-muted-foreground">{formatOdds(price)}</span>
        {provider && (
          <span className="block text-[10px] leading-3 text-muted-foreground">
            {provider}
          </span>
        )}
        <span className="block text-[10px] leading-3 text-muted-foreground">
          play at {formatOdds(picked && moneyline ? moneyline.minimum_price : minimum)}
        </span>
      </TableCell>
      <TableCell className="text-center">
        {picked && moneyline ? (
          <TablePrediction game={game} market="Moneyline">
            <span className="font-semibold text-primary">ML {formatOdds(moneyline.price)}</span>
            <span className="block text-[10px] leading-3 text-muted-foreground">
              Kelly {formatPct(moneyline.kelly_fraction)}
            </span>
          </TablePrediction>
        ) : <span className="text-muted-foreground">{matchup.decisionsUnavailable ? "Unavailable" : "–"}</span>}
      </TableCell>
      {side === "away" && (
        <>
          <TableCell rowSpan={2} className="border-l border-border align-middle text-center">
            <div className="grid grid-rows-[1.25rem_1rem_0.875rem]">
              <span className="font-semibold">{formatNumber(projection.model_total, 2)}</span>
              <span className="text-xs text-muted-foreground">
                {(totalPicked || matchup.bookTotal != null) && (
                  <>line {formatNumber(totalPicked ? total.point : matchup.bookTotal, 1)}</>
                )}
              </span>
            </div>
          </TableCell>
          <TableCell rowSpan={2} className="align-middle text-center">
            <div className="grid min-h-[3.125rem] content-center">
              {totalPicked && total ? (
                <TablePrediction game={game} market="Total goals">
                  <span className="font-semibold text-accent-amber">
                    {total.side === "over" ? "O" : "U"} {formatNumber(total.point, 1)}
                  </span>
                  <span className="text-xs">{formatOdds(total.price)}</span>
                  <span className="text-[10px] leading-3 text-muted-foreground">
                    {total.provider ?? providerName(total.provider_key ?? "")}
                  </span>
                </TablePrediction>
              ) : <span className="text-xs text-muted-foreground">{matchup.decisionsUnavailable ? "Unavailable" : total ? "No play" : "Pending"}</span>}
            </div>
          </TableCell>
        </>
      )}
    </TableRow>
  );
}

function scoreLine({ projection, live }: NhlMatchup) {
  if (!live || live.state === "pre" || live.away_score == null || live.home_score == null) return null;
  return `${projection.away_team_abbr} ${live.away_score} – ${live.home_score} ${projection.home_team_abbr}`;
}

function GameStatus({ matchup, score }: { matchup: NhlMatchup; score?: string | null }) {
  const { projection, live } = matchup;
  if (!live || live.state === "pre") return null;
  return (
    <>
      <span aria-live={score ? "polite" : undefined} className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className={cn("type-eyebrow", live.state === "in" ? "text-primary" : "text-muted-foreground")}>
          {live.detail}
        </span>
        {score && <strong className="whitespace-nowrap text-sm tabular-nums">{score}</strong>}
      </span>
      <LiveProbabilityDialog
        league="nhl"
        awayLogo={matchup.away}
        homeLogo={matchup.home}
        gameId={projection.game_id}
        away={projection.away_team}
        home={projection.home_team}
      />
    </>
  );
}

function nhlForecast(matchup: NhlMatchup): Forecast {
  const { projection: p, live, moneyline, total } = matchup;
  const score = scoreLine(matchup);
  const predictions: NonNullable<Forecast["predictions"]> = [];
  for (const decision of [moneyline, total]) {
    if (decision?.status !== "recommended") continue;
    const isTotal = decision.market === "totals";
    const team = decision.side === "home" ? p.home_team_abbr : p.away_team_abbr;
    const selection = isTotal
      ? `${decision.side === "over" ? "Over" : "Under"} ${formatNumber(decision.point, 1)}`
      : `${team} ML`;
    const currentRule = decision.policy_version === "nhl-picks-v3.2";
    const explanation = isTotal
      ? `The model projected ${formatNumber(decision.model_total, 2)} goals against a line of ${formatNumber(decision.point, 1)}.${currentRule ? " Totals require a gap of at least half a goal and positive expected value." : ""}`
      : currentRule && decision.expected_value_per_unit != null
        ? `At ${formatOdds(decision.price)}, the model estimated a ${formatPct(decision.expected_value_per_unit)} return on ${team}. The moneyline threshold was 2%.`
        : "The model compared its win probability with the price available when the prediction was published.";
    predictions.push({
      text: `${selection} ${formatOdds(decision.price)}`,
      tone: isTotal ? "accent-amber" : "primary",
      result: nhlPickResult(decision, p, live),
      details: {
        probabilityLabel: "Pregame win probability",
        league: "NHL", market: isTotal ? "Total goals" : "Moneyline", selection, explanation,
        provider: decision.provider ?? providerName(decision.provider_key ?? ""),
        price: decision.price, win_probability: decision.win_probability,
        push_probability: decision.push_probability, expected_value_per_unit: decision.expected_value_per_unit,
        timestamp: decision.decision_at,
        context: [
          [`${p.away_team_abbr} expected goals`, formatNumber(decision.away_lambda, 2)],
          [`${p.home_team_abbr} expected goals`, formatNumber(decision.home_lambda, 2)],
        ],
      },
    });
  }
  if (!predictions.length) {
    const text = matchup.decisionsUnavailable ? "Unavailable" : moneyline && total ? "No play" : "Pending";
    predictions.push({ text, tone: "muted-foreground" });
  }
  function side(key: "home" | "away") {
    const { price, provider } = pregameQuote(matchup, key);
    return {
      name: p[`${key}_team`], short: p[`${key}_team_abbr`], logo: matchup[key], color: teamColor(matchup[key]),
      pricing: { label: `Model / ${provider || "Book"}`, value: `${formatOdds(p[`${key}_fair_price`])} / ${formatOdds(price)}` },
    };
  }
  return {
    id: p.game_id, start: p.start_date, time: startLabel(p.start_date), predictions,
    result: score ? [live?.detail, score].filter(Boolean).join("   ") : undefined,
    away: side("away"), home: side("home"),
    scores: [p.away_lambda, p.home_lambda], chances: [p.away_win_prob, p.home_win_prob],
  };
}

export function NhlGamesTable({ matchups }: { matchups: NhlMatchup[] }) {
  const games = matchups.map(matchup => ({ matchup, game: nhlForecast(matchup) }));
  return (
    <GameViews cards={games.map(({ matchup, game }) => (
      <GameForecast key={game.id} label="Expected goals" game={game}
        status={matchup.live && matchup.live.state !== "pre" ? <GameStatus matchup={matchup} score={scoreLine(matchup)} /> : null} />
    ))} table={
      <GamesTableLayout
        caption="Today's NHL games with model prices, partner-book prices, and live scores"
        projectionLabel="xG"
        showTotals
      >
        {games.map(({ matchup, game }) => {
          const { projection } = matchup;
          return (
            <Fragment key={projection.game_id}>
              <GameMatchupHeader
                banded
                away={projection.away_team}
                home={projection.home_team}
                columnCount={8}
                status={<GameStatus matchup={matchup} />}
                detail={game.time}
              />
              <TeamRow matchup={matchup} game={game} side="away" />
              <TeamRow matchup={matchup} game={game} side="home" />
            </Fragment>
          );
        })}
      </GamesTableLayout>
    } />
  );
}
