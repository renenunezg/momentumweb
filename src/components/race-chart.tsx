"use client";

import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { WeekTarget } from "./week-target";
import { ReportTools } from "./report-tools";
import { PlayerHeadshot } from "./player-headshot";
import { ToggleGroup } from "./toggle-group";
import { chartAxisProps, chartTooltipStyle, useChartTheme } from "@/lib/chart-theme";
import { formatNumber, formatPct } from "@/lib/utils";

type Contender = {
  id: string;
  name: string;
  portrait: string | null;
  team: string;
  rank?: number | null;
  share?: number | null;
};
type Point = Record<string, number>;

function Sparkline({ data, id }: { data: Point[]; id: string }) {
  const ranks = data.map((d) => d[id]).filter((v) => v != null);
  const best = Math.min(...ranks);
  const span = Math.max(...ranks) - best;
  const step = 56 / (data.length - 1);
  const position = (rank: number) => (span ? 3 + (20 * (rank - best)) / span : 13);
  return (
    <svg viewBox="0 0 62 26" className="hidden w-14 shrink-0 md:block" aria-hidden="true">
      {data.map((d, i) => {
        if (d[id] == null) return null;
        const x = i * step + 3;
        const y = position(d[id]);
        const prev = data[i - 1]?.[id];
        return (
          <g key={d.week}>
            {prev != null && (
              <line x1={x - step} y1={position(prev)} x2={x} y2={y} stroke="currentColor" strokeWidth="1.6" />
            )}
            {i === data.length - 1 && <circle cx={x} cy={y} r="2.6" fill="currentColor" />}
          </g>
        );
      })}
    </svg>
  );
}

export function RaceChart({
  data,
  players,
  ranks,
  title,
  note,
}: {
  data: Point[];
  players: Contender[];
  ranks?: Point[];
  title: string;
  note: string;
}) {
  const theme = useChartTheme();
  const [week, setWeek] = useState<number>();
  const [selected, select] = useState<string>();
  const [windowSize, setWindowSize] = useState<"recent" | "full">("recent");
  const [measure, setMeasure] = useState<"points" | "rank">("points");
  const ranked = !ranks || measure === "rank";
  const series = ranks ? (ranked ? ranks : data) : windowSize === "recent" ? data.slice(-7) : data;
  const active = players.find((p) => p.id === selected) ?? players[0];
  if (!active || series.length < 2) return null;
  const latest = series[series.length - 1];
  const snapshot = series.find((point) => point.week === week) ?? latest;
  const value = snapshot[active.id];
  const axis = chartAxisProps(theme);
  const lowest = Math.max(...series.flatMap((r) => players.map((p) => r[p.id] ?? 1)));
  const floor = Math.max(2, Math.min(25, lowest));
  const format = (n: number) => (ranked ? `#${n}` : formatNumber(n, 1));
  const ticks =
    floor <= 7
      ? Array.from({ length: floor }, (_, i) => i + 1)
      : [1, ...[4, 8, 12, 16, 20, 25].filter((v) => v <= floor)];
  const metric = ranks ? (ranked ? "Player value rank" : "Points above replacement") : "Forecast rank";
  const context = `Week ${series[0].week} to Week ${latest.week}`;
  const throughWeek = series.filter((point) => point.week <= snapshot.week);
  const wins = throughWeek.filter((point) => point[active.id] === 1).length;
  const shareMax = Math.max(0.3, ...players.map((p) => p.share ?? 0));
  const displayedValue = value == null ? "–" : format(value);
  const plotOrder = [...players.filter((player) => player !== active), active];
  const explanation = ranked && lowest > 25 ? "Ranks below 25 fall outside the plot." : "";

  function renderPoint({ cx, cy, index }: { cx?: number; cy?: number; index: number }) {
    const point = series[index];
    if (cx == null || cy == null || (ranked && point[active.id] > floor)) {
      return <g key={index} />;
    }
    const showLabel = point === latest && snapshot === latest && value != null;
    return (
      <g key={index}>
        <circle
          cx={cx}
          cy={cy}
          r={point === snapshot ? 5 : 3.5}
          fill={theme.primary}
          stroke={theme.popover}
          strokeWidth={1.5}
        />
        {showLabel && (
          <g className="line-end">
            <rect x={cx + 4} y={cy - 11} width={47} height={22} rx={9} fill={theme.primary} />
            <text
              x={cx + 27.5}
              y={cy + 4}
              textAnchor="middle"
              fontWeight={600}
              fontSize={12}
              fill={theme.background}
            >
              {displayedValue}
            </text>
          </g>
        )}
      </g>
    );
  }

  return (
    <section data-report className="award-report forward-panel p-3 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="type-subsection">{title}</h2>
          <p className="type-meta text-muted-foreground">{note}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ranks ? (
            <ToggleGroup
              label="Player value measure"
              variant="pill"
              value={measure}
              onChange={setMeasure}
              options={[
                { key: "points", label: "Player value" },
                { key: "rank", label: "Value rank" },
              ]}
            />
          ) : (
            data.length > 7 && (
              <ToggleGroup
                label="Forecast window"
                variant="pill"
                value={windowSize}
                onChange={(size) => {
                  setWindowSize(size);
                  setWeek(undefined);
                }}
                options={[
                  { key: "recent", label: `Weeks ${data.at(-7)!.week}–${latest.week}` },
                  { key: "full", label: "Full season" },
                ]}
              />
            )
          )}
          <ReportTools
            title={title}
            data={{
              kind: "chart",
              context,
              note: `${metric}. ${note} ${explanation}`,
              metrics: [
                ["Selected player", active.name],
                [`Week ${snapshot.week}`, displayedValue],
              ],
            }}
          />
        </div>
      </div>
      <div className="grid items-start gap-4 md:grid-cols-[minmax(14rem,30%)_minmax(0,1fr)] md:gap-6">
        <div className="runners" role="group" aria-label="Highlight player">
          {players.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={active === p}
              aria-label={p.name}
              onClick={() => select(p.id)}
            >
              <span className="leader-face">
                <span className="leader-disc" />
                <PlayerHeadshot
                  name={p.name}
                  src={p.portrait}
                  className="leader-picture size-full border-none bg-transparent"
                />
                <span className="leader-medal">
                  {p.rank != null ? `#${p.rank}` : ranks ? "–" : `#${i + 1}`}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <strong className="hidden text-sm md:block">{p.name}</strong>
                <strong className="block truncate text-xs md:hidden">{p.name.split(" ").at(-1)}</strong>
                <span className="block truncate text-[10px] text-muted-foreground md:text-xs">
                  {p.team}
                  {p.share != null && " · " + formatPct(p.share)}
                </span>
                {p.share != null && (
                  <span className="mt-1 block h-1.5 rounded-full bg-muted">
                    <span
                      className="measure-fill block h-full rounded-full bg-current"
                      style={{ width: (p.share / shareMax) * 100 + "%" }}
                    />
                  </span>
                )}
              </span>
              {!ranks && <Sparkline data={series} id={p.id} />}
            </button>
          ))}
        </div>
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-2" aria-live="polite">
            <div>
              <h3 className="text-xl font-semibold tracking-tight">{active.name}</h3>
              <div className="type-meta text-muted-foreground">{metric}</div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <select
                aria-label="Week shown in award summary"
                value={snapshot.week}
                className="cursor-pointer rounded-full border bg-card px-2 py-2 text-sm font-semibold print:hidden"
                onChange={(event) => setWeek(Number(event.target.value))}
              >
                {series.map((point) => (
                  <option key={point.week} value={point.week}>
                    Week {point.week}
                  </option>
                ))}
              </select>
              <strong className="text-lg text-primary">{displayedValue}</strong>
            </div>
          </div>
          <div role="img" aria-label={`${active.name} · ${metric} · ${context}`}>
            <ResponsiveContainer width="100%" height={275}>
              <LineChart data={series} margin={{ top: 2, right: 54, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={theme.grid} />
                <XAxis
                  dataKey="week"
                  type="number"
                  domain={["dataMin", "dataMax"]}
                  ticks={series.map((s) => s.week)}
                  tickFormatter={(w) => `W${w}`}
                  {...axis}
                />
                <YAxis
                  width={34}
                  padding={{ top: 14, bottom: 14 }}
                  reversed={ranked}
                  allowDataOverflow={ranked}
                  domain={ranked ? [1, floor] : ["auto", "auto"]}
                  ticks={ranked ? ticks : undefined}
                  tickFormatter={(v) => (ranked ? `#${v}` : formatNumber(v, 0))}
                  {...axis}
                />
                <Tooltip
                  formatter={(v) => format(Number(v))}
                  labelFormatter={(w) => `Week ${w}`}
                  itemSorter={(item) => Number(item.value) * (ranked ? 1 : -1)}
                  cursor={{ stroke: theme.border }}
                  contentStyle={chartTooltipStyle(theme)}
                />
                {snapshot !== latest && (
                  <ReferenceLine x={snapshot.week} stroke={theme.primary} strokeDasharray="3 3" />
                )}
                {plotOrder.map((p) => {
                  const focus = active === p;
                  return (
                    <Line
                      key={focus ? "active-" + p.id + "-" + metric + series.length : p.id}
                      type="monotoneX"
                      dataKey={p.id}
                      name={p.name}
                      stroke={focus ? theme.primary : theme["chart-comparison"]}
                      strokeOpacity={focus ? 1 : 0.55}
                      strokeWidth={focus ? 3 : 1.3}
                      dot={focus ? renderPoint : false}
                      activeDot={focus ? { r: 5 } : false}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  );
                })}
                <WeekTarget
                  onSelect={(label) => setWeek((current) => (current === label ? undefined : Number(label)))}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="type-meta text-muted-foreground">
            {!ranks
              ? `${active.name} ranked first in ${wins} of ${throughWeek.length} ${throughWeek.length === 1 ? "snapshot" : "snapshots"} from Week ${series[0].week} through Week ${snapshot.week}.`
              : `${active.name} · ${metric} in Week ${snapshot.week} · ${value == null ? "unavailable" : format(value)}.`}{" "}
            {explanation}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-1 border-t pt-3 type-meta text-muted-foreground">
        <span>
          {ranks
            ? "Badges show ballot rank. Vote share differs from player value."
            : "Each point shows the forecast published that week."}
        </span>
        <span className="print:hidden">Select a player or a week on the chart.</span>
      </div>
    </section>
  );
}
