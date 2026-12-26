"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PredictionDialog, PredictionPricing, QualificationBadge } from "./prediction-dialog";
import { formatSiteTimestamp } from "@/lib/site-time";
import { MARKET_LABELS, pickLabel, pickPricing, pickReason, pickQualification, pickResearchContext, type WeeklyGame, type WeeklyPick } from "@/lib/football-picks";
import type { FootballLeague } from "@/lib/football-slates";
import { teamColor } from "@/lib/team-colors";
import { formatNumber, formatOdds, formatSigned } from "@/lib/utils";
import { MatchupBanner } from "./matchup";
import { HowGraded } from "./how-graded";

type DetailsProps = {
  pick: WeeklyPick;
  league: FootballLeague;
  game: WeeklyGame & { gamePickCount: number };
  label: string;
};

export function FootballPickDetails({ children, resultLabel, ...props }: DetailsProps & {
  children: ReactNode;
  resultLabel: string | null;
}) {
  const { pick } = props;
  return (
    <PredictionDialog league={props.league}
      description={[pickLabel(pick), `${pick.away_team} at ${pick.home_team}`, resultLabel].filter(Boolean).join(" · ")}
      title={props.league === "cfb" ? "Research prediction" : "Recorded prediction"}
      trigger={children}
      className="@container gap-1 bg-card px-4 py-3 sm:px-5 transition-colors hover:bg-muted/60 focus-visible:z-10 focus-visible:-outline-offset-2"
    >
      <PickDetailsContent {...props} />
    </PredictionDialog>
  );
}

function PickDetailsContent({ pick, league, game, label }: DetailsProps) {
  const { gamePickCount } = game;
  const research = pickResearchContext(pick);
  const pricing = pickPricing(pick);
  const listedOnly = pick.reason === "volume_floor" || pick.reason === "ranked_lean";
  const timestamp = (value: string | null) =>
    value ? formatSiteTimestamp(value) : "Not recorded";
  const margin = pick.model_home_margin;
  const marginLabel =
    margin == null
      ? "Not recorded"
      : margin === 0
        ? "Even matchup"
        : `${margin > 0 ? game.home?.team_abbr ?? pick.home_team : game.away?.team_abbr ?? pick.away_team} by ${formatNumber(Math.abs(margin))}`;

  return (
    <>
      <MatchupBanner
        away={{ name: pick.away_team, logo: game.away ?? undefined, color: teamColor(game.away ?? undefined) }}
        home={{ name: pick.home_team, logo: game.home ?? undefined, color: teamColor(game.home ?? undefined) }}
      >
        <p className="type-meta text-muted-foreground">{MARKET_LABELS[pick.market as keyof typeof MARKET_LABELS]}</p>
        <div className="mt-1 -skew-x-6 text-lg leading-tight font-semibold text-balance tabular-nums min-[375px]:text-xl sm:text-2xl">{label}</div>
        <p className="mt-1 text-sm font-semibold text-primary">{formatOdds(pick.price)}</p>
        <p className="type-meta text-muted-foreground">{pick.provider ?? "Bookmaker not recorded"}</p>
      </MatchupBanner>
      <div className="divide-y px-4 text-sm sm:px-6">
        <section className="py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="type-subsection">{listedOnly ? "Why it is listed" : "Why it qualified"}</h3>
            <QualificationBadge>{pickQualification(pick) ?? pickReason(pick.reason)}</QualificationBadge>
          </div>
          {pick.reason === "volume_floor" && (
            <p className="mt-3 text-xs text-muted-foreground">{research?.softCap ? "Included under the weekly research target and market cap, with no replacement predictions." : "Included for exploration under the earlier weekly prediction minimum."} It has positive estimated EV but does not clear the standard two-point selection threshold, which is measured in forecast points. Its results are tracked separately.</p>
          )}
          {pick.reason === "rivalry_road_favorite" && (
            <p className="mt-3 text-xs text-muted-foreground">In a listed rivalry where the home team is the underdog on its own field, the road favorite is priced 1.37 points better than the market line and taken at any positive edge, without the standard two-point threshold. In past seasons these home underdogs finished about three points short of the closing line. Its results are tracked separately.</p>
          )}
          {pick.reason === "ranked_lean" && (
            <p className="mt-3 text-xs text-muted-foreground">Fewer than five games had a positive expected value offer, so this side filled the five-game weekly slate as a ranked lean. A lean&rsquo;s win probability is close to a coin flip and its expected value at this price is near zero or negative. It is staked and counted in the record like any other prediction.</p>
          )}
          <PredictionPricing pick={pick} probabilityLabel={pricing?.probabilityLabel.replace("probability", "win probability")} />
        </section>
        {(research?.postseason || research?.quoteDifference) && (
          <div className="flex flex-wrap gap-x-2 gap-y-1 py-3 text-xs font-semibold text-muted-foreground">
            {research.postseason && <span>Postseason research</span>}
            {research.quoteDifference && <span className="text-accent-amber">Offer differs from frozen market</span>}
          </div>
        )}
        {research?.spread && (
          <section className="py-4">
            <h3 className="font-semibold">Spread edge breakdown</h3>
            <p className="mt-1 text-xs text-muted-foreground">Points in favor of the selected side.</p>
            <dl className="mt-3 space-y-2 text-xs">
              {[
                ["Model contribution", research.spread.model_contribution_points],
                ["Offered line vs frozen market", research.spread.quote_difference_points],
                ["Price and distribution adjustment", research.spread.price_distribution_adjustment_points],
                ["Selection edge", research.spread.edge_points],
              ].map(([label, value]) => <div key={label} className="flex items-baseline justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="shrink-0 font-mono tabular-nums">{formatSigned(Number(value), 2)} pts</dd></div>)}
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">A quote difference can come from different books or capture times, so it does not prove the line moved.</p>
            {research.postseason && <p className="mt-2 text-xs text-muted-foreground">Postseason results are a separate research context. This flag does not establish player availability or change the prediction.</p>}
          </section>
        )}
        <section className="space-y-3 py-4">
          <h3 className="type-eyebrow text-muted-foreground">{pricing ? "Published forecast context" : "Forecast at publication"}</h3>
          <dl className="grid grid-cols-2 divide-x tabular-nums">
            <div>
              <dt className="text-xs text-muted-foreground">Total points</dt>
              <dd className="mt-1 font-mono text-xl font-semibold">{pick.model_total == null ? "Not recorded" : formatNumber(pick.model_total)}</dd>
            </div>
            <div className="pl-3 sm:pl-5">
              <dt className="text-xs text-muted-foreground">{pricing?.kind === "key_number_spread" ? "Spread pricing margin" : "Winning margin"}</dt>
              <dd className="mt-1 text-xl font-semibold">{marginLabel}</dd>
            </div>
          </dl>
          <p className="text-xs text-muted-foreground">{pricing?.explanation ?? "Expected profit is a model estimate."}</p>
          {league === "cfb" && gamePickCount > 1 && (
            <p className="text-xs text-muted-foreground">This game has {gamePickCount} research units, one per prediction. Their outcomes are correlated.</p>
          )}
        </section>
      </div>
      <div className="border-t px-4 py-3 sm:px-6">
        <HowGraded label="Forecast details &amp; decision record">
          <p>
            The price and forecast stay fixed after publication. Forecasts may include market adjustments.
            A game-specific breakdown of ratings, availability, and pace is not published.
            Pushes return the stake.
            The probability comparison uses percentage points (pp). The spread selection edge uses forecast points.
          </p>
          <Link href={`/${league}/methodology`} className="mt-2 inline-flex items-center gap-1 underline underline-offset-4">
            How the {league === "nfl" ? "NFL" : "college football"} model works <ArrowUpRight className="size-3" aria-hidden="true" />
          </Link>
          <dl className="mt-3 space-y-2 break-words">
            {[
              ["Forecast", timestamp(pick.forecast_as_of)],
              ["Odds captured", timestamp(pick.market_fetched_at)],
              ["Decision", timestamp(pick.decision_at)],
              ["Model", pick.model_version],
              ["Selection policy", pick.policy_version],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </HowGraded>
      </div>
    </>
  );
}
