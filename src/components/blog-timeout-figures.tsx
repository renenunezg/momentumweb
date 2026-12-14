"use client";

import type { ReactNode } from "react";
import {
  CartesianGrid,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { Axis, Gridlines } from "@/components/home-figures";
import {
  chartAxisProps,
  chartTooltipStyle,
  useChartTheme,
} from "@/lib/chart-theme";
import { cn } from "@/lib/utils";

function BlogFigure({
  n,
  caption,
  children,
}: {
  n: number;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="my-8 min-w-0">
      {children}
      <figcaption className="mt-3 type-meta text-muted-foreground leading-relaxed">
        <span className="font-semibold text-foreground">Figure {n}.</span>{" "}
        {caption}
      </figcaption>
    </figure>
  );
}

// Figure 1: Timeout regret by category across dev, holdout, and 2026 Wks 1-13.
const COST_ROWS = [
  {
    label: "Operational burns",
    sub: "Play clock, non-clock, ice FG",
    values: [0.54, 0.47, 0.41],
  },
  {
    label: "Suboptimal clock-stops",
    sub: "Too early or 2MW dead zone",
    values: [0.40, 0.45, 0.53],
  },
  {
    label: "Omission / hoarding",
    sub: "Skipping +EV stops (<5:00)",
    values: [0.39, 0.42, 0.39],
  },
] as const;

const COST_SERIES = [
  { label: "2015–21 Dev (1,889g)", barClass: "bg-chart-comparison" },
  { label: "2022–25 Holdout (1,134g)", barClass: "bg-chart-primary" },
  { label: "2026 Wks 1–13 (193g)", barClass: "bg-foreground/75" },
] as const;

export function TimeoutCostBreakdownFigure() {
  const max = 0.65;
  const ticks = [0, 0.2, 0.4, 0.6];
  const at = (v: number) => (v / max) * 100;

  return (
    <BlogFigure
      n={1}
      caption="Win probability lost per team-game across operational burns, suboptimal clock-stops, and hoarding inside 5:00. Total average regret is -1.33% WP/game (-0.23 wins per 17 games) across 2015–25 and -1.33% WP/game in 2026 Weeks 1–13. Source: nflverse play-by-play."
    >
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 type-meta text-muted-foreground">
        {COST_SERIES.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={cn("inline-block size-2.5", s.barClass)} />
            {s.label}
          </span>
        ))}
      </div>
      <div
        role="img"
        aria-label="Timeout regret by category across 2015-21, 2022-25, and 2026 Weeks 1-13"
        className="space-y-4"
      >
        {COST_ROWS.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-1 gap-1.5 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:items-center sm:gap-x-4"
          >
            <div className="min-w-0">
              <p className="type-label font-semibold text-foreground leading-tight">
                {row.label}
              </p>
              <p className="type-meta text-muted-foreground">{row.sub}</p>
            </div>
            <div className="relative py-1">
              <Gridlines ticks={ticks} at={at} zero />
              <div className="relative space-y-1">
                {row.values.map((v, i) => (
                  <div key={COST_SERIES[i].label} className="flex items-center gap-2">
                    <span
                      className={cn("block h-2.5", COST_SERIES[i].barClass)}
                      style={{ width: `${at(v)}%` }}
                    />
                    <span className="type-meta font-semibold tabular-nums text-foreground">
                      -{v.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
        <div className="grid grid-cols-1 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:gap-x-4">
          <span className="hidden sm:block" />
          <Axis ticks={ticks} at={at} format={(v) => (v === 0 ? "0%" : `-${v.toFixed(1)}%`)} />
        </div>
      </div>
    </BlogFigure>
  );
}

// Figure 2: Delay of Game penalties vs. timeout clock values on the exact same >5:00 snaps.
const DOG_ROWS = [
  { label: "Delay of Game: 3rd & 1–3", sub: "n = 66 (all clocks)", value: 2.00, tone: "worse" as const },
  { label: "Last timeout (1 to 0)", sub: "Same 302 H1 snaps (med -1.92%)", value: 1.70, tone: "carbon" as const },
  { label: "Delay of Game: Half 1 (>5:00)", sub: "n = 302 (Downs 1–3)", value: 1.40, tone: "worse" as const },
  { label: "Delay of Game: Half 2 (>5:00)", sub: "n = 354 (Downs 1–3)", value: 1.18, tone: "worse" as const },
  { label: "Timeout #2 (2 to 1)", sub: "Same 302 H1 snaps", value: 0.49, tone: "better" as const },
  { label: "Timeout #1 (3 to 2)", sub: "Same 302 H1 snaps", value: 0.35, tone: "better" as const },
];

export function DelayOfGameCurveFigure() {
  const max = 2.2;
  const ticks = [0, 0.5, 1.0, 1.5, 2.0];
  const at = (v: number) => (v / max) * 100;

  return (
    <BlogFigure
      n={2}
      caption="Win probability cost of 5-yard Delay of Game penalties against early timeouts priced on the exact same 302 Half-1 Downs 1–3 snaps (>5:00 remaining). Dashed rule marks the Half-1 penalty average (-1.40% WP). Operational insurance adds ~0.01% WP."
    >
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 type-meta text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-2.5 bg-worse" />
          5-yard Delay of Game
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-2.5 bg-better" />
          Timeout #1 or #2 (cheaper)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-2.5 bg-foreground/80" />
          Last timeout (1 to 0)
        </span>
      </div>
      <div
        role="img"
        aria-label="Delay of Game win probability cost compared with early timeout clock value"
        className="space-y-2.5"
      >
        {DOG_ROWS.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-1 gap-1 sm:grid-cols-[12rem_minmax(0,1fr)_3.75rem] sm:items-center sm:gap-x-3"
          >
            <div className="min-w-0">
              <p className="type-label font-semibold text-foreground leading-tight">
                {row.label}
              </p>
              <p className="type-meta text-muted-foreground">{row.sub}</p>
            </div>
            <div className="relative h-7">
              <Gridlines ticks={ticks} at={at} zero />
              <span
                aria-hidden="true"
                className="absolute inset-y-0 border-l border-dashed border-rule-strong"
                style={{ left: `${at(1.4)}%` }}
              />
              <span
                className={cn(
                  "absolute top-1/2 left-0 h-3.5 -translate-y-1/2",
                  row.tone === "worse"
                    ? "bg-worse"
                    : row.tone === "better"
                      ? "bg-better"
                      : "bg-foreground/80",
                )}
                style={{ width: `${at(row.value)}%` }}
              />
            </div>
            <span className="text-right type-label font-semibold tabular-nums text-foreground">
              -{row.value.toFixed(2)}%
            </span>
          </div>
        ))}
        <div className="grid grid-cols-1 sm:grid-cols-[12rem_minmax(0,1fr)_3.75rem] sm:gap-x-3">
          <span className="hidden sm:block" />
          <Axis ticks={ticks} at={at} format={(v) => (v === 0 ? "0%" : `-${v.toFixed(1)}%`)} />
          <span className="hidden sm:block" />
        </div>
      </div>
    </BlogFigure>
  );
}

// Figure 3: 2:01 to 2:40 defensive dead zone diverging bars + % suboptimal.
const DEAD_ZONE_ROWS = [
  { window: "2:01 to 2:15", n: 215, gain: 0.34, cost: 0.95, net: -0.62, pctBad: 91.6 },
  { window: "2:16 to 2:30", n: 398, gain: 0.73, cost: 1.07, net: -0.34, pctBad: 81.9 },
  { window: "2:31 to 2:40", n: 286, gain: 1.03, cost: 1.19, net: -0.16, pctBad: 69.9 },
] as const;

export function DefensiveDeadZoneFigure() {
  const min = -1.4;
  const max = 1.4;
  const ticks = [-1.2, -0.6, 0, 0.6, 1.2];
  const at = (v: number) => ((v - min) / (max - min)) * 100;
  const zero = at(0);

  return (
    <BlogFigure
      n={3}
      caption="Defensive clock-stop timeouts just before the Two-Minute Warning (2015–25, n = 899). Left bars show option cost spent, right bars show clock gain, and the carbon dot marks net advantage. In 2026 Weeks 1–13, all 13 calls in 2:01–2:15 were net-negative."
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 type-meta text-muted-foreground">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block size-2.5 bg-better" />
            Clock gain (+WP)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block size-2.5 bg-worse" />
            Option cost (-WP)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block size-2 rounded-full bg-foreground" />
            Net
          </span>
        </div>
        <span className="type-eyebrow hidden sm:inline">Net / % Suboptimal</span>
      </div>
      <div
        role="img"
        aria-label="Defensive timeouts between 2:01 and 2:40: clock gain versus option cost and suboptimal rate"
        className="space-y-3"
      >
        {DEAD_ZONE_ROWS.map((row) => (
          <div
            key={row.window}
            className="grid grid-cols-1 gap-1.5 sm:grid-cols-[6.25rem_minmax(0,1fr)_7.5rem] sm:items-center sm:gap-x-3"
          >
            <div>
              <p className="type-label font-semibold text-foreground leading-tight">
                {row.window}
              </p>
              <p className="type-meta tabular-nums text-muted-foreground">n = {row.n}</p>
            </div>
            <div className="relative h-9">
              <Gridlines ticks={ticks} at={at} zero />
              {/* Option cost bar left of zero */}
              <span
                className="absolute top-1/2 h-3.5 -translate-y-1/2 bg-worse"
                style={{
                  left: `${at(-row.cost)}%`,
                  width: `${zero - at(-row.cost)}%`,
                }}
              />
              {/* Clock gain bar right of zero */}
              <span
                className="absolute top-1/2 h-3.5 -translate-y-1/2 bg-better"
                style={{
                  left: `${zero}%`,
                  width: `${at(row.gain) - zero}%`,
                }}
              />
              {/* Net marker dot */}
              <span
                className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-background bg-foreground"
                style={{ left: `${at(row.net)}%` }}
              />
            </div>
            <div className="flex items-baseline justify-between gap-2 sm:block sm:text-right">
              <span className="type-label font-semibold tabular-nums text-foreground">
                {row.net.toFixed(2)}%
              </span>
              <span className="type-meta tabular-nums text-muted-foreground sm:block">
                {row.pctBad.toFixed(1)}% bad
              </span>
            </div>
          </div>
        ))}
        <div className="grid grid-cols-1 sm:grid-cols-[6.25rem_minmax(0,1fr)_7.5rem] sm:gap-x-3">
          <span className="hidden sm:block" />
          <Axis
            ticks={ticks}
            at={at}
            format={(v) => (v === 0 ? "0%" : `${v > 0 ? "+" : ""}${v.toFixed(1)}%`)}
          />
          <span className="hidden sm:block" />
        </div>
      </div>
    </BlogFigure>
  );
}

// Figure 4: Interactive Recharts scatter of all 36 modern coaches (2022-25, >=32 games).
interface CoachPoint {
  rank: number;
  coach: string;
  short: string;
  games: number;
  wp: number;
  burn: number;
  hoard: number;
  opTo: number;
  tier: "top" | "bottom" | "bowles" | "mid";
}

const COACH_POINTS: CoachPoint[] = [
  { rank: 1, coach: "DeMeco Ryans", short: "Ryans", games: 57, wp: 0.2, burn: 0.32, hoard: 0.32, opTo: 1.3, tier: "top" },
  { rank: 2, coach: "Jonathan Gannon", short: "Gannon", games: 51, wp: 0.2, burn: 0.18, hoard: 0.46, opTo: 0.71, tier: "top" },
  { rank: 3, coach: "Dan Campbell", short: "Campbell", games: 72, wp: 0.2, burn: 0.32, hoard: 0.45, opTo: 1.15, tier: "top" },
  { rank: 4, coach: "Mike Vrabel", short: "Vrabel", games: 55, wp: 0.2, burn: 0.37, hoard: 0.27, opTo: 1.45, tier: "top" },
  { rank: 5, coach: "Mike McCarthy", short: "McCarthy", games: 54, wp: 0.2, burn: 0.28, hoard: 0.32, opTo: 1.43, tier: "top" },
  { rank: 6, coach: "Brian Daboll", short: "Daboll", games: 70, wp: 0.2, burn: 0.29, hoard: 0.35, opTo: 1.21, tier: "top" },
  { rank: 7, coach: "Shane Steichen", short: "Steichen", games: 51, wp: 0.2, burn: 0.17, hoard: 0.66, opTo: 0.8, tier: "top" },
  { rank: 8, coach: "John Harbaugh", short: "J. Harbaugh", games: 73, wp: 0.2, burn: 0.29, hoard: 0.5, opTo: 1.37, tier: "top" },
  { rank: 9, coach: "Dave Canales", short: "Canales", games: 35, wp: 0.1, burn: 0.34, hoard: 0.21, opTo: 1.31, tier: "top" },
  { rank: 10, coach: "Doug Pederson", short: "Pederson", games: 53, wp: 0.1, burn: 0.35, hoard: 0.36, opTo: 1.19, tier: "top" },
  { rank: 11, coach: "Arthur Smith", short: "Smith", games: 34, wp: 0.1, burn: 0.3, hoard: 0.46, opTo: 0.88, tier: "mid" },
  { rank: 12, coach: "Raheem Morris", short: "Morris", games: 34, wp: 0.1, burn: 0.24, hoard: 0.49, opTo: 1.15, tier: "mid" },
  { rank: 13, coach: "Kevin Stefanski", short: "Stefanski", games: 69, wp: 0.1, burn: 0.4, hoard: 0.23, opTo: 1.54, tier: "mid" },
  { rank: 14, coach: "Brian Callahan", short: "Callahan", games: 34, wp: 0.1, burn: 0.28, hoard: 0.27, opTo: 1.12, tier: "mid" },
  { rank: 15, coach: "Jim Harbaugh", short: "Harbaugh", games: 36, wp: 0.1, burn: 0.42, hoard: 0.31, opTo: 1.53, tier: "mid" },
  { rank: 16, coach: "Kyle Shanahan", short: "Shanahan", games: 76, wp: 0.1, burn: 0.55, hoard: 0.24, opTo: 1.72, tier: "mid" },
  { rank: 17, coach: "Matt Eberflus", short: "Eberflus", games: 51, wp: 0.1, burn: 0.4, hoard: 0.39, opTo: 0.94, tier: "mid" },
  { rank: 18, coach: "Sean McDermott", short: "McDermott", games: 76, wp: 0.1, burn: 0.53, hoard: 0.45, opTo: 2.0, tier: "mid" },
  { rank: 19, coach: "Nick Sirianni", short: "Sirianni", games: 77, wp: 0.1, burn: 0.48, hoard: 0.42, opTo: 1.69, tier: "mid" },
  { rank: 20, coach: "Brandon Staley", short: "Staley", games: 32, wp: 0.1, burn: 0.46, hoard: 0.65, opTo: 1.19, tier: "mid" },
  { rank: 21, coach: "Mike Macdonald", short: "Macdonald", games: 37, wp: 0.0, burn: 0.48, hoard: 0.71, opTo: 1.76, tier: "mid" },
  { rank: 22, coach: "Kevin O'Connell", short: "O'Connell", games: 70, wp: 0.0, burn: 0.48, hoard: 0.41, opTo: 1.64, tier: "mid" },
  { rank: 23, coach: "Bill Belichick", short: "Belichick", games: 34, wp: 0.0, burn: 0.56, hoard: 0.3, opTo: 1.97, tier: "mid" },
  { rank: 24, coach: "Robert Saleh", short: "Saleh", games: 51, wp: 0.0, burn: 0.49, hoard: 0.47, opTo: 1.51, tier: "mid" },
  { rank: 25, coach: "Dan Quinn", short: "Quinn", games: 37, wp: 0.0, burn: 0.54, hoard: 0.44, opTo: 1.81, tier: "mid" },
  { rank: 26, coach: "Todd Bowles", short: "Bowles", games: 72, wp: 0.0, burn: 0.36, hoard: 0.92, opTo: 0.88, tier: "bowles" },
  { rank: 27, coach: "Sean McVay", short: "McVay", games: 74, wp: -0.1, burn: 0.65, hoard: 0.35, opTo: 2.26, tier: "bottom" },
  { rank: 28, coach: "Ron Rivera", short: "Rivera", games: 34, wp: -0.1, burn: 0.43, hoard: 0.61, opTo: 1.12, tier: "bottom" },
  { rank: 29, coach: "Dennis Allen", short: "Allen", games: 51, wp: -0.1, burn: 0.62, hoard: 0.65, opTo: 1.51, tier: "bottom" },
  { rank: 30, coach: "Pete Carroll", short: "Carroll", games: 52, wp: -0.1, burn: 0.66, hoard: 0.21, opTo: 1.6, tier: "bottom" },
  { rank: 31, coach: "Zac Taylor", short: "Taylor", games: 70, wp: -0.2, burn: 0.57, hoard: 0.35, opTo: 1.99, tier: "bottom" },
  { rank: 32, coach: "Andy Reid", short: "Reid", games: 78, wp: -0.2, burn: 0.56, hoard: 0.38, opTo: 1.32, tier: "bottom" },
  { rank: 33, coach: "Mike Tomlin", short: "Tomlin", games: 71, wp: -0.2, burn: 0.77, hoard: 0.43, opTo: 1.92, tier: "bottom" },
  { rank: 34, coach: "Matt LaFleur", short: "LaFleur", games: 72, wp: -0.2, burn: 0.7, hoard: 0.44, opTo: 2.24, tier: "bottom" },
  { rank: 35, coach: "Mike McDaniel", short: "McDaniel", games: 70, wp: -0.2, burn: 0.82, hoard: 0.27, opTo: 1.86, tier: "bottom" },
  { rank: 36, coach: "Sean Payton", short: "Payton", games: 54, wp: -0.3, burn: 0.75, hoard: 0.4, opTo: 2.11, tier: "bottom" },
];

const LABEL_OFFSETS: Record<
  string,
  { dx: number; dy: number; anchor: "start" | "middle" | "end" }
> = {
  "Todd Bowles": { dx: 9, dy: 4, anchor: "start" },
  "Shane Steichen": { dx: 0, dy: -9, anchor: "middle" },
  "Jonathan Gannon": { dx: 0, dy: -9, anchor: "middle" },
  "DeMeco Ryans": { dx: 8, dy: 12, anchor: "start" },
  "Andy Reid": { dx: 8, dy: -4, anchor: "start" },
  "Sean McVay": { dx: 0, dy: -9, anchor: "middle" },
  "Matt LaFleur": { dx: -6, dy: -9, anchor: "end" },
  "Mike Tomlin": { dx: 6, dy: -9, anchor: "start" },
  "Sean Payton": { dx: 0, dy: 15, anchor: "middle" },
  "Mike McDaniel": { dx: 0, dy: -9, anchor: "middle" },
};

function makeCoachLabel(points: CoachPoint[], fill: string) {
  return function CoachLabel(props: {
    x?: number | string;
    y?: number | string;
    index?: number;
  }) {
    const idx = props.index;
    const pt = idx != null ? points[idx] : undefined;
    if (!pt || !(pt.coach in LABEL_OFFSETS)) return null;
    const x = Number(props.x);
    const y = Number(props.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const { dx, dy, anchor } = LABEL_OFFSETS[pt.coach];
    return (
      <text
        x={x + dx}
        y={y + dy}
        textAnchor={anchor}
        fontSize={11}
        fill={fill}
        style={{ fontFamily: "var(--font-sans)", pointerEvents: "none" }}
      >
        {pt.short}
      </text>
    );
  };
}

function RingDot({ cx, cy, stroke }: { cx?: number; cy?: number; stroke?: string }) {
  return cx == null || cy == null ? null : (
    <circle cx={cx} cy={cy} r={4} fill="none" stroke={stroke} strokeWidth={1.5} />
  );
}

interface CoachTooltipProps {
  active?: boolean;
  payload?: { payload?: CoachPoint }[];
}

function CoachTooltip({ active, payload }: CoachTooltipProps) {
  const theme = useChartTheme();
  const pt = active ? payload?.[0]?.payload : undefined;
  if (!pt) return null;
  const wpText = pt.wp > 0 ? `+${pt.wp.toFixed(1)}%` : `${pt.wp.toFixed(1)}%`;
  return (
    <div style={chartTooltipStyle(theme)} className="px-3 py-2 text-xs tabular-nums">
      <p className="font-semibold text-foreground">
        #{pt.rank} {pt.coach} ({pt.games}g)
      </p>
      <p className="mt-1 text-muted-foreground">
        EB WP/g: <span className="font-semibold text-foreground">{wpText}</span>
      </p>
      <p className="text-muted-foreground">
        Op burn: <span className="font-semibold text-foreground">-{pt.burn.toFixed(2)}%</span> ({pt.opTo.toFixed(2)} TO/g)
      </p>
      <p className="text-muted-foreground">
        Hoarding: <span className="font-semibold text-foreground">-{pt.hoard.toFixed(2)}%</span>
      </p>
    </div>
  );
}

export function CoachArchetypesFigure() {
  const theme = useChartTheme();
  const axis = chartAxisProps(theme);

  const mid = COACH_POINTS.filter((c) => c.tier === "mid");
  const top = COACH_POINTS.filter((c) => c.tier === "top");
  const bottom = COACH_POINTS.filter((c) => c.tier === "bottom");
  const bowles = COACH_POINTS.filter((c) => c.tier === "bowles");

  return (
    <BlogFigure
      n={4}
      caption="Operational burn cost against hoarding cost for all 36 coaches with 32+ games (2022–25). Dashed rules show 36-coach averages (0.46% operational burn; 0.42% hoarding inside 5:00). Hover any point for exact numbers."
    >
      <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 type-meta text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-2 rounded-full bg-chart-primary" />
          Top 10
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-2 rounded-full bg-worse" />
          Bottom 10
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-2 rounded-full bg-foreground" />
          Bowles (#26)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block size-2 rounded-full border-[1.5px] border-chart-comparison"
          />
          Middle 15
        </span>
      </div>
      <div
        role="img"
        aria-label="Scatter plot of operational burn cost versus hoarding cost across 36 NFL coaches from 2022 to 2025"
      >
        <ResponsiveContainer width="100%" height={340}>
          <ScatterChart margin={{ top: 18, right: 28, left: 18, bottom: 22 }}>
            <CartesianGrid stroke={theme.grid} />
            <XAxis
              type="number"
              dataKey="burn"
              domain={[0.1, 0.9]}
              ticks={[0.2, 0.4, 0.6, 0.8]}
              tickFormatter={(v: number) => `${v.toFixed(1)}%`}
              {...axis}
              label={{
                value: "Operational burn cost (% WP lost/game, lower is cleaner)",
                position: "insideBottom",
                offset: -12,
                fill: theme["muted-foreground"],
                fontSize: 11,
              }}
            />
            <YAxis
              type="number"
              dataKey="hoard"
              domain={[0.15, 1.0]}
              ticks={[0.2, 0.4, 0.6, 0.8, 1.0]}
              tickFormatter={(v: number) => `${v.toFixed(1)}%`}
              width={44}
              {...axis}
              label={{
                value: "Hoarding cost (% WP/g)",
                angle: -90,
                position: "insideLeft",
                dx: -12,
                style: { textAnchor: "middle" },
                fill: theme["muted-foreground"],
                fontSize: 11,
              }}
            />
            <ZAxis range={[36, 36]} />
            <ReferenceLine x={0.46} stroke={theme["rule-strong"]} strokeDasharray="3 3" />
            <ReferenceLine y={0.42} stroke={theme["rule-strong"]} strokeDasharray="3 3" />
            <Tooltip content={<CoachTooltip />} cursor={false} />
            <Scatter
              name="Middle 15"
              data={mid}
              fill={theme["chart-comparison"]}
              shape={<RingDot stroke={theme["chart-comparison"]} />}
              isAnimationActive={false}
            />
            <Scatter
              name="Top 10"
              data={top}
              fill={theme["chart-primary"]}
              isAnimationActive={false}
            >
              <LabelList content={makeCoachLabel(top, theme.foreground)} />
            </Scatter>
            <Scatter
              name="Bottom 10"
              data={bottom}
              fill={theme.worse}
              isAnimationActive={false}
            >
              <LabelList content={makeCoachLabel(bottom, theme.foreground)} />
            </Scatter>
            <Scatter
              name="Bowles"
              data={bowles}
              fill={theme.foreground}
              isAnimationActive={false}
            >
              <LabelList content={makeCoachLabel(bowles, theme.foreground)} />
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </BlogFigure>
  );
}
