"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { TeamLogo, type TeamLogoSource } from "./team-logo";
import type { PickResult } from "@/lib/pick-result";
import { PickResultBadge, pickResultLabel, PredictionDialog, PredictionPricing, QualificationBadge, type PredictionPrice } from "./prediction-dialog";
import { ToggleGroup } from "./toggle-group";
import { formatSiteTimestamp } from "@/lib/site-time";
import { cn, formatNumber, formatPct, formatOdds } from "@/lib/utils";
import { ReportTools } from "./report-tools";

type Side = { name: string; short?: string | null; logo?: TeamLogoSource; color?: string | null;
  pricing?: { label: string; value: string };
};
type GamePrediction = {
  text: string;
  result?: PickResult | null;
  tone: "primary" | "accent-amber" | "muted-foreground";
  details?: PredictionPrice & {
    league: "MLB" | "NHL";
    market: "Moneyline" | "Run line" | "Total runs" | "Total goals";
    team?: string;
    selection: string;
    provider?: string | null;
    timestamp: string | null;
    explanation: string;
    probabilityLabel?: string;
    badge?: string;
    context: [string, string][];
    forecastOnly?: boolean;
  };
};

export type Forecast = {
  id: number | string;
  away: Side;
  home: Side;
  time: string;
  start: string | null;
  scores: [number, number];
  chances: [number, number];
  result?: string;
  predictions?: GamePrediction[];
};

export function MatchupBanner({ away, home, children }: { away: Side; home: Side; children: ReactNode }) {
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
      <div className="col-start-2 row-start-1">{children}</div>
    </div>
  );
}

export function ForecastScore({ away, home, values, label, summary, digits = 1 }: {
  away: Side; home: Side; values: [number, number]; label: string; summary?: string; digits?: number;
}) {
  return (
    <MatchupBanner away={away} home={home}>
      <p className="type-meta text-muted-foreground">{label}</p>
      <div className="forecast-points">
        {formatNumber(values[0], digits)} <span className="text-muted-foreground">–</span> {formatNumber(values[1], digits)}
      </div>
      {summary && <p className="mt-1 text-xs text-muted-foreground">{summary}</p>}
    </MatchupBanner>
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

export function GameForecast({ game, label, status, footer }: {
  game: Forecast;
  label: string;
  status?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section data-report aria-label={`${game.away.name} at ${game.home.name}`} className="forward-panel overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2 [&>button]:shrink-0">
        {status ?? <span className="type-meta">{game.time}</span>}
        <ReportTools title={`${game.away.name} at ${game.home.name}`} data={{ kind: "forecast", game, label }} />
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
                <div className="type-meta text-muted-foreground">{team.pricing?.label}</div>
                <strong>{team.pricing?.value}</strong>
              </div>
            ))}
          </div>
        )}
        {game.predictions && <div className="border-t pt-3"><GamePredictions game={game} /></div>}
        {footer && <div className="type-meta text-muted-foreground">{footer}</div>}
      </div>
    </section>
  );
}

function GamePredictions({ game }: { game: Forecast }) {
  if (!game.predictions?.length) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm font-semibold tabular-nums">
      <span className="type-eyebrow text-muted-foreground">{game.predictions.length > 1 ? "Predictions" : "Prediction"}</span>
      {game.predictions.map(prediction => (
        <GamePredictionButton key={prediction.text} game={game} prediction={prediction} />
      ))}
    </div>
  );
}

export function TablePrediction({ game, market, team, children }: {
  game: Forecast;
  market: NonNullable<GamePrediction["details"]>["market"];
  team?: string;
  children: ReactNode;
}) {
  const prediction = game.predictions?.find(p => p.details?.market === market && p.details.team === team);
  return prediction ? <GamePredictionButton game={game} prediction={prediction}>{children}</GamePredictionButton> : children;
}

function GamePredictionButton({ game, prediction, children }: {
  game: Forecast;
  prediction: GamePrediction;
  children?: ReactNode;
}) {
  const { text, tone, details, result } = prediction;
  if (!details) return <span className="font-normal text-muted-foreground">{text}</span>;
  const compact = children != null;
  return (
    <PredictionDialog league={details.league} compact={compact}
      trigger={<>
        {children ?? <span className={tone === "primary" ? "text-primary" : "text-accent-amber"}>{text}</span>}
        {result && <PickResultBadge result={result} compact={compact} />}
      </>}
      className={cn(
        compact && "mx-auto min-h-8 min-w-8 items-center justify-center text-center",
        compact && !result && "underline decoration-dotted decoration-current/50 underline-offset-2 hover:decoration-solid",
        compact && result && "[&>span:first-child]:underline [&>span:first-child]:decoration-dotted [&>span:first-child]:underline-offset-2",
        !compact && result && "w-full",
      )}
      title={details.league === "MLB" ? "Pregame prediction" : "Recorded prediction"}
      description={[`${text} · ${game.away.name} at ${game.home.name}`, result && pickResultLabel(result, true)].filter(Boolean).join(" · ")}>
      <MatchupBanner away={game.away} home={game.home}>
        <p className="type-meta text-muted-foreground">{details.market}</p>
        <div className="mt-1 -skew-x-6 text-xl leading-tight font-semibold tabular-nums sm:text-2xl">{details.selection}</div>
        <p className="mt-1 text-sm font-semibold text-primary">{formatOdds(details.price)}</p>
        {details.provider && <p className="type-meta text-muted-foreground">{details.provider}</p>}
      </MatchupBanner>
      <section className="space-y-4 px-4 py-4 text-sm sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="type-subsection">Why this prediction</h3>
          {details.badge && <QualificationBadge>{details.badge}</QualificationBadge>}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{details.explanation}</p>
        <PredictionPricing pick={details} probabilityLabel={details.probabilityLabel} forecastOnly={details.forecastOnly} />
        <dl className="space-y-2 border-t pt-3 tabular-nums">
          {details.context.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {details.timestamp && <p className="type-meta text-muted-foreground">
          {details.league === "NHL" ? "Recorded" : "Updated"} {formatSiteTimestamp(details.timestamp)}
        </p>}
      </section>
    </PredictionDialog>
  );
}

export function GameViews({ cards, table }: { cards: ReactNode; table: ReactNode }) {
  const [layout, setLayout] = useState<"cards" | "table">("cards");
  return (
    <div className="space-y-3">
      <ToggleGroup label="Games layout" variant="pill"
        options={[{ key: "cards", label: "Game cards" }, { key: "table", label: "Full table" }]}
        value={layout} onChange={setLayout} />
      {layout === "cards" ? <div className="grid gap-4 md:grid-cols-2">{cards}</div> : table}
    </div>
  );
}
