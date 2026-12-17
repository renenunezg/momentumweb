"use client";

import type { ReactNode } from "react";
import { CartesianGrid, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAxisProps, chartTooltipStyle, useChartTheme } from "@/lib/chart-theme";
import type { FootballLiveProbability } from "@/lib/football-live-probability";
import type { LiveProbability } from "@/lib/mlb-live-probability";
import type { NhlLiveProbability } from "@/lib/nhl-live-probability";
import { SITE_TIME_ZONE } from "@/lib/site-time";
import { cn, formatFairOdds, formatPct } from "@/lib/utils";
import { HowGraded } from "./how-graded";
import type { ProbabilityMatchup } from "./live-probability-dialog";
import { TeamLogo } from "./team-logo";
import { TrendLine } from "./trend-line";

type Snapshot = FootballLiveProbability | NhlLiveProbability | LiveProbability;
type Timeline = "innings" | "quarters" | "periods";
const TICKS = { quarters: [0, 900, 1800, 2700, 3600], periods: [0, 1200, 2400, 3600] };

function ProbabilityChart({ data, timeline, away, home }: ProbabilityMatchup & { data: Snapshot; timeline: Timeline }) {
  const theme = useChartTheme();
  const baseball = "game_pk" in data;
  // MLB history ends at the last recorded play. A live count can move the estimate between plays.
  const points = baseball && data.abstract_state === "Live"
    ? [...data.history, { label: "Now", description: "Current game state", home_win_probability: data.home_win_probability }]
    : data.history;
  if (!points.length) return null;

  return (
    <div className="min-w-0 px-4 pt-4 sm:px-6">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <span className="size-2 shrink-0 rounded-full bg-chart-primary" />{home}
        </h3>
        <span className="type-eyebrow text-muted-foreground">Win probability</span>
      </div>
      <div className="h-44 min-w-0 sm:h-56" role="img" aria-label={`${home} win probability chart, ${formatPct(data.home_win_probability)} at the latest state`}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 176 }}>
          <LineChart<(typeof points)[number]> data={points} margin={{ top: 10, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke={theme.grid} />
            {timeline === "innings" ? (
              <XAxis dataKey="label" {...chartAxisProps(theme)} minTickGap={32} />
            ) : (
              <XAxis dataKey="s" type="number" domain={[0, 3600]} ticks={TICKS[timeline]}
                tickFormatter={(s: number) => s >= 3600 ? "End" : timeline === "quarters"
                  ? `Q${1 + Math.floor(s / 900)}` : `P${1 + Math.floor(s / 1200)}`}
                {...chartAxisProps(theme)} />
            )}
            <YAxis domain={[0, 1]} ticks={[0, .5, 1]} tickFormatter={(v: number) => formatPct(v, 0)} {...chartAxisProps(theme)} width={38} />
            <ReferenceLine y={.5} stroke={theme["rule-strong"]} strokeDasharray="4 4" />
            <Tooltip cursor={{ stroke: theme["rule-strong"] }} contentStyle={{ ...chartTooltipStyle(theme), maxWidth: "min(15rem, 64vw)", whiteSpace: "normal" }}
              formatter={(v) => [formatPct(Number(v)), home]}
              labelFormatter={(_, values) => {
                const point = values[0]?.payload;
                if (!point) return "";
                return baseball ? point.description : `${away} ${point.a}, ${home} ${point.h}`;
              }} />
            <TrendLine theme={theme} dataKey={baseball ? "home_win_probability" : "p"} dot={points.length === 1} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function LiveProbabilityCard({ matchup, data, status, error, stale, timeline, situation, children }: {
  matchup: ProbabilityMatchup;
  data: Snapshot | null;
  status: string;
  error: string | null;
  stale: boolean;
  timeline: Timeline;
  situation?: ReactNode;
  children: ReactNode;
}) {
  const { away, home, awayLogo, homeLogo } = matchup;
  const final = data?.abstract_state === "Final";
  const live = data?.abstract_state === "Live";
  const issue = error ?? (stale ? "Update delayed. Showing the last available game state." : data?.unavailable_reason);
  const available = data?.home_win_probability != null;
  const sides = [
    { team: away, logo: awayLogo, chance: data?.away_win_probability },
    { team: home, logo: homeLogo, chance: data?.home_win_probability },
  ];
  return (
    <>
      {issue && <p role="status" className="bg-accent-amber/10 px-4 py-2 text-sm text-accent-amber sm:px-6">{issue}</p>}
      <div className="bg-gradient-to-r from-accent-blue/10 via-transparent to-primary/10 px-4 py-4 sm:px-6">
        <div className="grid grid-cols-2 items-center gap-x-4 text-center">
          {sides.map(({ team, logo }, i) => (
            <div key={i} className={cn("row-start-1 flex justify-center", i ? "col-start-2" : "col-start-1")}>
              <TeamLogo team={logo} name={team} className="size-12 min-[375px]:size-16 sm:size-20" />
            </div>
          ))}
          <div className="col-span-full row-start-1 flex flex-col items-center gap-1">
            <span role="status" className={cn("inline-flex max-w-24 items-center gap-1.5 rounded-full border bg-card px-2 py-1 text-xs font-semibold tabular-nums sm:max-w-40", live && !issue && "text-primary")}>
              {live && !issue && <span className="size-1.5 rounded-full bg-primary" />}{status}
            </span>
            {available && (live || final) && (
              <div className="flex items-center gap-2 text-2xl font-bold tracking-tight tabular-nums min-[375px]:text-3xl sm:gap-4 sm:text-4xl">
                <span className="sr-only">{away} </span>{data.away_score}
                <span className="text-lg font-normal text-muted-foreground">–</span>
                <span className="sr-only">{home} </span>{data.home_score}
              </div>
            )}
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-center">
          {sides.map(({ team, chance }, i) => (
            <div key={i} className="row-span-2 grid grid-rows-subgrid">
              <h3 className="text-sm font-semibold text-balance sm:text-base">{team}</h3>
              {available && <div className="tabular-nums">
                <div className={cn("text-2xl font-semibold tracking-tight sm:text-3xl", i ? "text-primary" : "text-accent-blue")}>
                  {formatPct(chance, final && (chance === 0 || chance === 1) ? 0 : 1)}
                </div>
                {!final && <div className="type-meta text-muted-foreground">Fair odds <strong className="text-foreground">{formatFairOdds(chance)}</strong></div>}
              </div>}
            </div>
          ))}
        </div>
        {available && <div aria-hidden className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-primary">
          <div className="bg-accent-blue" style={{ width: `${100 * (data.away_win_probability ?? 0)}%` }} />
        </div>}
        {available && situation}
      </div>
      {available && <>
        <ProbabilityChart {...matchup} data={data} timeline={timeline} />
        {"history_omitted" in data && !!data.history_omitted && <p className="px-4 text-xs text-muted-foreground sm:px-6">Some plays are missing from the chart.</p>}
        {!final && <p className="px-4 pb-3 text-xs text-muted-foreground sm:px-6">
          Updated {new Date("source_timestamp" in data ? data.source_timestamp : data.fetched_at).toLocaleTimeString([], {
            timeZone: SITE_TIME_ZONE, timeZoneName: "short", hour: "numeric", minute: "2-digit", second: "2-digit",
          })}
          {live && !issue && " · Refreshes while open"}
        </p>}
      </>}
      <div className="border-t px-4 py-3 sm:px-6">
        <HowGraded label="How this works">
          <p>{children}</p>
          <p>Pregame predictions stay fixed. Fair odds are derived from these probabilities without bookmaker margin.</p>
        </HowGraded>
      </div>
    </>
  );
}
