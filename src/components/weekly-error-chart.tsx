"use client";

import { useState } from "react";
import { WeekTarget } from "./week-target";
import { ReportTools } from "./report-tools";
import { ToggleGroup } from "./toggle-group";
import {
  ReferenceLine,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { chartAxisProps, chartTooltipStyle, useChartTheme } from "@/lib/chart-theme";
import { formatNumber, formatSigned } from "@/lib/utils";
import type { WeeklyErrorPoint } from "@/lib/football-performance";

function weightedErrors(data: WeeklyErrorPoint[]) {
  let games = 0;
  let model = 0;
  let market = 0;
  for (const week of data) {
    games += week.games;
    model += week.model * week.games;
    market += week.market * week.games;
  }
  return { games, model: model / games, market: market / games };
}

// The published line's average miss against the closing line's, week by week,
// on the same games. Model solid with circles, market dashed with squares.
export function WeeklyErrorChart({ data, season }: { data: WeeklyErrorPoint[]; season: number | null }) {
  const theme = useChartTheme();
  const axis = chartAxisProps(theme);
  const first = data[0]?.label;
  const last = data[data.length - 1]?.label;
  const [mode, setMode] = useState<"error" | "gap">("error");
  const [week, setWeek] = useState("");
  const selected = data.find((point) => point.label === week);
  const gap = mode === "gap";
  const { games: count, model, market } = selected ?? weightedErrors(data);
  const fmt = (n: number) => formatNumber(n, 2);
  const delta = (n: number) => formatSigned(n, 2);
  const context = [
    season,
    selected?.label ?? `${first} to ${last}`,
    `${count} matched ${count === 1 ? "game" : "games"}`,
    selected?.smallSample && "Small sample",
  ]
    .filter(Boolean)
    .join(" · ");
  const note = gap
    ? "Model error minus closing line error, in points. Below zero favors the model."
    : "Mean absolute error on the final margin, in points. Lower is better.";
  return (
    <section data-report className="weekly-report forward-panel space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="type-subsection">Model vs. closing line</h3>
        <ReportTools
          title={gap ? "Weekly error difference" : "Model vs. closing line"}
          data={{
            kind: "chart",
            context,
            note,
            metrics: [
              ["● Model", fmt(model)],
              ["□ Closing line", fmt(market)],
              ["Difference", delta(model - market)],
            ],
          }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Week shown in summary"
            value={selected?.label ?? ""}
            onChange={(event) => setWeek(event.target.value)}
            className="cursor-pointer rounded-full border bg-card px-3 py-2 text-sm font-semibold print:hidden"
          >
            <option value="">All weeks</option>
            {data.map((point) => (
              <option key={point.label} value={point.label}>
                {point.label}
              </option>
            ))}
          </select>
          <span className="type-meta text-muted-foreground" aria-live="polite">
            {context}
          </span>
        </div>
        <ToggleGroup
          className="print:hidden"
          label="Error view"
          variant="pill"
          value={mode}
          onChange={setMode}
          options={[
            { key: "error", label: "Weekly error" },
            { key: "gap", label: "Difference" },
          ]}
        />
      </div>
      <dl className="grid grid-cols-3 divide-x text-center text-xs tabular-nums">
        <div>
          <dt>● Model</dt>
          <dd className="text-xl font-semibold text-primary">{fmt(model)}</dd>
        </div>
        <div>
          <dt>□ Closing line</dt>
          <dd className="text-xl font-semibold">{fmt(market)}</dd>
        </div>
        <div>
          <dt>Difference</dt>
          <dd className="text-xl font-semibold">{delta(model - market)}</dd>
        </div>
      </dl>
      <p className="type-meta text-muted-foreground">
        {note}{" "}
        {selected
          ? "Choose All weeks to see the weighted averages."
          : "Each game counts equally. Select a week on the chart for its results."}
      </p>
      <div role="img" aria-label={`${note} ${context}`}>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart key={mode} data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={theme.grid} strokeWidth={1} />
            <XAxis dataKey="label" minTickGap={16} {...axis} />
            <YAxis
              domain={
                gap
                  ? [
                      (min: number) => Math.min(0, Math.floor(min)),
                      (max: number) => Math.max(0, Math.ceil(max)),
                    ]
                  : [(min: number) => Math.max(0, Math.floor(min - 1)), (max: number) => Math.ceil(max + 1)]
              }
              allowDecimals={gap}
              width={32}
              {...axis}
            />
            <Tooltip
              formatter={(value, name) =>
                gap
                  ? [delta(Number(value)), "Difference"]
                  : [fmt(Number(value)), name === "model" ? "Model" : "Closing line"]
              }
              labelFormatter={(label, payload) => {
                const point = payload?.[0]?.payload as WeeklyErrorPoint | undefined;
                if (!point) return String(label);
                const unit = point.games === 1 ? "game" : "games";
                return `${label}, ${point.games} ${unit}${point.smallSample ? " · Small sample" : ""}`;
              }}
              cursor={{ stroke: theme.border, strokeWidth: 1 }}
              contentStyle={chartTooltipStyle(theme)}
            />
            {selected && <ReferenceLine x={selected.label} stroke={theme.primary} strokeDasharray="3 3" />}
            {gap && <ReferenceLine y={0} stroke={theme["rule-strong"]} strokeDasharray="4 3" />}
            {!gap && (
              <Line
                type="monotoneX"
                dataKey="market"
                stroke={theme["chart-comparison"]}
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={({ cx, cy, index }: { cx?: number; cy?: number; index?: number }) => (
                  <rect
                    key={index}
                    x={(cx ?? 0) - 3}
                    y={(cy ?? 0) - 3}
                    width={6}
                    height={6}
                    fill={theme.popover}
                    stroke={theme["chart-comparison"]}
                    strokeWidth={1.5}
                  />
                )}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            )}
            <Line
              type="monotoneX"
              dataKey={gap ? "gap" : "model"}
              stroke={theme["chart-primary"]}
              strokeWidth={3}
              strokeLinecap="round"
              dot={{ r: 3.5, fill: theme.primary, stroke: theme.popover, strokeWidth: 1.5 }}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
            <WeekTarget onSelect={(label) => setWeek((current) => (current === label ? "" : String(label)))} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
