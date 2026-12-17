"use client";

import { ForecastScore, MatchupList, OutcomeTrack } from "./matchup";
import { ReportTools } from "./report-tools";
import { PageSection } from "@/components/page-layout";

import { useMemo, useState } from "react";
import { TeamLogo } from "@/components/team-logo";
import { RatingsSearch } from "@/components/ratings-search";
import { Notice } from "@/components/notice";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { teamColor } from "@/lib/team-colors";
import { ToggleGroup } from "@/components/toggle-group";
import { useVisitorClock } from "@/components/use-visitor-timezone";
import {
  footballSlateClock,
  groupFootballSlates,
  type FootballLeague,
} from "@/lib/football-slates";
import {
  MARKET_LABELS,
  pickLabel,
  pickPricing,
  pickQualification,
  type PickMarket,
  type WeeklyGame,
  type WeeklyPick,
} from "@/lib/football-picks";
import { cn, formatNumber, formatOdds, formatSigned, formatPct } from "@/lib/utils";
import {
  FOOTBALL_SVG,
  fieldSvg,
  liveKey,
  type LiveGame,
} from "@/lib/football-live";
import { useFootballLiveScores } from "@/components/use-football-live-scores";
import { FootballPickDetails, pickThreshold } from "@/components/football-pick-details";
import { LiveProbabilityDialog } from "@/components/live-probability-dialog";

const MARKETS = [
  { key: "all", label: "All" },
  { key: "spreads", label: "Spreads" },
  { key: "totals", label: "Totals" },
  { key: "h2h", label: "Moneylines" },
] as const;
const ORDER = { spreads: 0, totals: 1, h2h: 2 };

function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function marketNoun(market: PickMarket) {
  return market === "all"
    ? "prediction"
    : `${MARKET_LABELS[market].toLowerCase()} prediction`;
}

// `games` are the week's games with a recommended pick, each carrying only
// its recommended rows; a game with nothing in the chosen market drops out,
// and the slate menu offers only the slates the market and search still hit.
export function WeeklyFootballPredictions({
  league,
  games,
}: {
  league: FootballLeague;
  games: WeeklyGame[];
}) {
  const [market, setMarket] = useState<PickMarket>("all");
  const [layout, setLayout] = useState<"matchup" | "all">("matchup");
  const [slateId, setSlateId] = useState("all");
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const clock = useVisitorClock();
  const liveRefs = useMemo(
    () =>
      games.map((game) => {
        const start = game.start_date ? Date.parse(game.start_date) : NaN;
        return {
          key: liveKey(league, game.game_id),
          start: Number.isFinite(start) ? start : null,
        };
      }),
    [games, league],
  );
  const live = useFootballLiveScores(league, liveRefs);
  const found = games
    .filter(
      (game) =>
        !needle ||
        game.home_team.toLowerCase().includes(needle) ||
        game.away_team.toLowerCase().includes(needle),
    )
    .map((game) => ({
      ...game,
      gamePickCount: game.rows.filter((pick) => pick.status === "recommended").length,
      rows: game.rows.filter(
        (pick) => market === "all" || pick.market === market,
      ),
    }))
    .filter((game) => game.rows.length);
  const slates = groupFootballSlates(found, league);
  // A slate the filters have emptied falls back to every slate rather than
  // an empty page.
  const chosen = slates.filter((slate) => slate.id === slateId);
  const visible = chosen.length ? chosen : slates;
  const predictions = visible.flatMap((slate) =>
    slate.games.flatMap((game) => game.rows),
  );
  const shownGames = visible.reduce(
    (total, slate) => total + slate.games.length,
    0,
  );
  const slateOptions = [
    { key: "all", label: "All slates" },
    ...slates.map((slate) => ({ key: slate.id, label: clock.title(slate) })),
  ];

  if (games.length === 0)
    return (
      <Notice role="status">
        No qualifying predictions this week. Every decision was a No Play.
      </Notice>
    );

  return (
    <div className="space-y-3">
      <div className="grid items-center gap-2 border-b pb-3 md:grid-cols-[1fr_auto]">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <ToggleGroup
            label="Prediction market"
            options={MARKETS}
            value={market}
            onChange={setMarket}
          />
          <p role="status" className="font-mono text-xs text-muted-foreground">
            {plural(predictions.length, "prediction")} across{" "}
            {plural(shownGames, "game")}
          </p>
        </div>
        <RatingsSearch
          query={query}
          onChange={setQuery}
          shown={found.length}
          total={games.length}
          noun="games"
        />
        <p className="text-xs text-muted-foreground md:col-span-2">
          Times shown in {clock.zone()}.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
      {slates.length === 0 ? (
        <Notice role="status" className="text-muted-foreground">
          No {marketNoun(market)}
          {needle ? ` for a team matching "${query.trim()}"` : " this week"}.
        </Notice>
      ) : (
        <label className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          Kickoff slate
          <select
            value={chosen.length ? slateId : "all"}
            onChange={(event) => setSlateId(event.target.value)}
            className="min-w-0 rounded-full border border-input bg-card px-3 py-1.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-xs"
          >
            {slateOptions.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {shownGames > 0 && <ToggleGroup label="Game layout" variant="pill"
        options={[{ key: "matchup", label: "Matchup" }, { key: "all", label: "All games" }]}
        value={layout} onChange={setLayout} />}
      </div>
      {layout === "matchup" ? (
        <MatchupList games={visible.flatMap(slate => slate.games.map(game => ({
          id: game.game_id, time: clock.kickoff(game.start_date),
          away: { name: game.away_team, short: game.away?.team_abbr, logo: game.away ?? undefined },
          home: { name: game.home_team, short: game.home?.team_abbr, logo: game.home ?? undefined },
          game,
        })))} render={({ game }) => (
          <GamePredictions game={game} league={league} clock={clock} live={live.get(liveKey(league, game.game_id))} />
        )} />
      ) : visible.map((slate) => (
        <PageSection
          key={slate.id}
          aria-labelledby={`${slate.id}-heading`}
        >
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-rule-strong pb-3 pt-2">
            <div>
              <h2
                id={`${slate.id}-heading`}
                className="type-section"
              >
                {clock.title(slate)}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {clock.kickoff(slate.start)}
              </p>
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              {plural(slate.games.length, "game")} ·{" "}
              {plural(
                slate.games.reduce(
                  (total, game) => total + game.rows.length,
                  0,
                ),
                "prediction",
              )}
            </p>
          </div>
          <div className="space-y-4">
            {slate.games.map((game) => (
              <GamePredictions
                key={game.game_id}
                game={game}
                league={league}
                clock={clock}
                live={live.get(liveKey(league, game.game_id))}
              />
            ))}
          </div>
        </PageSection>
      ))}
    </div>
  );
}

function presentPick(pick: WeeklyPick, game: WeeklyGame) {
  const team =
    pick.selection === game.home_team ? game.home : pick.selection === game.away_team ? game.away : null;
  const selection = team?.team_abbr ?? pick.selection;
  const pricing = pickPricing(pick);
  const qualification = pickQualification(pick);
  const odds = formatOdds(pick.price);
  const win = pick.win_probability;
  const push = pick.push_probability;
  const metrics = outcomeMetrics(pick);
  const report = {
    label: [pickLabel(pick), odds, qualification].filter(Boolean).join("   "),
    detail: [
      pick.provider,
      `${pricing?.probabilityLabel ?? "Model probability"} ${formatPct(win)}`,
      push ? `Push ${formatPct(push)}` : null,
    ]
      .filter(Boolean)
      .join("   /   "),
    win,
    push,
    metrics,
  };
  return { pick, label: pickLabel({ ...pick, selection }), odds, pricing, qualification, report };
}

function GamePredictions({
  game,
  league,
  clock,
  live,
}: {
  game: WeeklyGame & { gamePickCount: number };
  league: FootballLeague;
  clock: ReturnType<typeof footballSlateClock>;
  live: LiveGame | undefined;
}) {
  const rows = game.rows;
  const started = live != null && live.state !== "pre";
  const field = live ? fieldSvg(live) : null;
  const ordered = [...rows]
    .sort((a, b) => ORDER[a.market as keyof typeof ORDER] - ORDER[b.market as keyof typeof ORDER])
    .map((pick) => presentPick(pick, game));
  const margin = rows[0]?.model_home_margin;
  const total = rows[0]?.model_total;
  // Some markets carry their own pricing forecast. Only show a shared
  // score if every displayed pick actually has that same projection.
  const common = ordered.every(
    ({ pick, pricing }) => pick.model_total === total && pick.model_home_margin === margin && !pricing,
  );
  const scores: [number, number] | null =
    !started && common && margin != null && total != null ? [(total - margin) / 2, (total + margin) / 2] : null;
  const teams = [
    { side: "away", name: game.away_team, team: game.away },
    { side: "home", name: game.home_team, team: game.home },
  ] as const;
  return (
    <Card
      data-report
      role="article"
      aria-label={`${game.away_team} at ${game.home_team}`}
      size="sm"
      className="data-[size=sm]:gap-0 data-[size=sm]:py-0"
    >
      <CardHeader className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 bg-muted/35 sm:gap-x-5 py-2">
        <h3
          className={cn(
            "type-subsection flex min-w-0 flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2",
            scores && "sr-only",
          )}
        >
          {teams.map(({ side, name, team }, index) => (
            <span key={index} className="flex min-w-0 items-center gap-3">
              {index === 1 && <span className="w-4 shrink-0 font-sans text-xs text-muted-foreground">at</span>}
              <span
                className="flex min-w-0 items-center gap-1.5 border-l-[3px] pl-1.5"
                style={{
                  borderColor: teamColor(team ?? undefined) ?? "var(--border)",
                }}
              >
                <TeamLogo team={team ?? undefined} name={name} className="h-6 w-6" />
                <span>{name}</span>
              </span>
              {started && (
                <span className="flex items-center gap-1.5 font-mono text-base font-bold tabular-nums">
                  {live.state === "in" && live.possession === side && (
                    <span
                      className="inline-block h-[18px] w-[18px]"
                      // Our own SVG, no external content; see FOOTBALL_SVG.
                      dangerouslySetInnerHTML={{ __html: FOOTBALL_SVG }}
                    />
                  )}
                  {live[`${side}_score`] ?? 0}
                </span>
              )}
            </span>
          ))}
        </h3>
        {started && (
          <LiveProbabilityDialog
            awayLogo={game.away ?? undefined}
            homeLogo={game.home ?? undefined}
            league={league}
            gameId={String(game.game_id)}
            away={game.away_team}
            home={game.home_team}
          />
        )}
        {started ? (
          <p
            aria-live="polite"
            className="flex shrink-0 flex-col items-end gap-0.5 text-xs text-muted-foreground"
          >
            {live.detail && (
              <span className={cn("type-eyebrow", live.state === "in" && "text-primary")}>{live.detail}</span>
            )}
            {live.state === "in" && live.situation && <span className="text-[11px]">{live.situation}</span>}
            {field && (
              <span
                className="mt-0.5 h-2 w-24 text-muted-foreground"
                // Our own SVG built from numbers only; see fieldSvg.
                dangerouslySetInnerHTML={{ __html: field }}
              />
            )}
          </p>
        ) : (
          <p className="shrink-0 font-mono text-xs text-muted-foreground">{clock.kickoff(game.start_date)}</p>
        )}
        <ReportTools
          title={`${game.away_team} at ${game.home_team}`}
          data={{
            kind: "game",
            context: `${league.toUpperCase()}   /   ${clock.kickoff(game.start_date)}`,
            score: scores
              ? {
                  label: "Projected points",
                  away: game.away_team,
                  home: game.home_team,
                  values: scores.map((n) => formatNumber(n)).join(" – "),
                }
              : undefined,
            note: "Probabilities use the recorded selection and price. A push appears between a win and a loss.",
            lines: ordered.map(({ report }) => report),
          }}
        />
      </CardHeader>
      {scores && (
        <ForecastScore
          away={{
            name: game.away_team,
            short: game.away?.team_abbr,
            logo: game.away ?? undefined,
            color: teamColor(game.away ?? undefined),
          }}
          home={{
            name: game.home_team,
            short: game.home?.team_abbr,
            logo: game.home ?? undefined,
            color: teamColor(game.home ?? undefined),
          }}
          label="Projected points"
          values={scores}
          summary={
            margin
              ? `${margin > 0 ? (game.home?.team_abbr ?? game.home_team) : (game.away?.team_abbr ?? game.away_team)} by ${formatNumber(Math.abs(margin))}`
              : "Even matchup"
          }
        />
      )}
      {league === "cfb" && game.gamePickCount > 1 && (
        <p className="border-t border-border bg-muted/15 px-3 py-1.5 text-[11px] text-muted-foreground">
          {game.gamePickCount} predictions · {game.gamePickCount}u · Shared-game exposure
        </p>
      )}
      <CardContent
        className={cn(
          "grid gap-px bg-border group-data-[size=sm]/card:px-0",
          rows.length === 3 ? "xl:grid-cols-3" : rows.length === 2 ? "lg:grid-cols-2" : "sm:grid-cols-1",
        )}
      >
        {ordered.map(({ pick, label, odds, pricing, qualification, report }) => (
          <FootballPickDetails key={pick.market} pick={pick} league={league} gamePickCount={game.gamePickCount}>
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-lg leading-tight font-semibold tracking-tight sm:text-xl">
                {label} <span className="ml-1 text-primary">{odds}</span>
              </span>
              {qualification && (
                <span className="-skew-x-6 rounded-[10px_5px] bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
                  {qualification}
                </span>
              )}
              {pick.outcome !== "pending" && (
                <span
                  className={cn(
                    "type-eyebrow",
                    pick.outcome === "win" && "text-positive",
                    pick.outcome === "loss" && "text-negative",
                  )}
                >
                  {pick.outcome}
                  {pick.profit_units != null ? ` · ${formatSigned(pick.profit_units, 2)}u` : ""}
                </span>
              )}
            </span>
            <span className="type-meta text-muted-foreground">
              {[MARKET_LABELS[pick.market as keyof typeof MARKET_LABELS], pick.provider, "American odds"]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <OutcomeSummary pricing={pricing} report={report} />
          </FootballPickDetails>
        ))}
      </CardContent>
    </Card>
  );
}

function OutcomeSummary({ pricing, report }: Pick<ReturnType<typeof presentPick>, "pricing" | "report">) {
  const { win, push, metrics } = report;
  const outcomes = [
    ["Pick wins", win],
    ["Push", push],
    ["Pick loses", win == null || push == null ? null : Math.max(0, 1 - win - push)],
  ] as const;
  return (
    <>
      {pricing && (
        <span className="text-xs text-muted-foreground">
          {pricing.probabilityLabel} · {pricing.summary}
        </span>
      )}
      <span className="mt-2 flex justify-between gap-1 text-xs text-muted-foreground">
        {outcomes.map(([label, prob], i) => (
          <span key={label} className={i === 0 ? "text-left" : i === 1 ? "text-center" : "text-right"}>
            {label}{" "}
            <strong
              className={`block text-lg font-semibold tabular-nums @min-[29rem]:ml-1 @min-[29rem]:inline ${i === 0 ? "text-primary" : "text-foreground"}`}
            >
              {formatPct(prob)}
            </strong>
          </span>
        ))}
      </span>
      {win != null && push != null && <OutcomeTrack win={win} push={push} />}
      <span className="grid grid-cols-3 divide-x border-t pt-3">
        {metrics.map(([label, value]) => (
          <span key={label} className="px-2 first:pl-0 @min-[29rem]:px-5">
            <span className="block type-meta text-muted-foreground">{label}</span>
            <strong className="mt-1 block font-semibold tabular-nums sm:text-lg">{value}</strong>
          </span>
        ))}
      </span>
      <span className="mt-1 type-meta text-muted-foreground">
        Edge is the difference between win probability and break-even after pushes.
      </span>
    </>
  );
}

function outcomeMetrics(pick: WeeklyPick): [string, string][] {
  const { breakEven, probabilityEdge } = pickThreshold(pick);
  const edge =
    probabilityEdge == null
      ? "–"
      : Math.abs(probabilityEdge) < 0.05 && probabilityEdge !== 0
        ? probabilityEdge > 0
          ? "<+0.1 pp"
          : ">-0.1 pp"
        : formatSigned(probabilityEdge) + " pp";
  return [
    ["Model total", formatNumber(pick.model_total)],
    ["Break-even", formatPct(breakEven)],
    ["Edge", edge],
  ];
}
