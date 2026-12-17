"use client";

import { byRating, useRatingSort } from "./rating-sort";

import { useMemo, type ReactNode } from "react";
import type { Quarterback } from "@/lib/football-units";
import { ratingHeatmap } from "@/lib/rating-heatmap";
import { RatingsHeatmapLegend } from "@/components/ratings-heatmap-legend";
import { EVEN_COLUMN_HEAD, HeatValue, evenColumns } from "@/components/heat-value";
import { cn, formatSigned } from "@/lib/utils";
import { RatingsSearch, useRatingsSearch } from "@/components/ratings-search";
import { TeamLogo, type TeamLogoSource } from "@/components/team-logo";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Opponent-adjusted unit ratings with a sortable column per unit. Generic
// over the column set because the NFL adds special teams.
export function UnitRatingsTable<
  K extends string,
  U extends { team: string } & Record<K, number | null>,
>({
  units,
  heatmapUnits = units,
  columns,
  defaultSort,
  rowKey,
  logo,
  shortName,
  powerRank,
  intro,
  controls,
  action,
  badge,
  caption,
}: {
  units: U[];
  heatmapUnits?: U[];
  columns: readonly { key: K; label: string }[];
  defaultSort: K;
  rowKey: (unit: U) => string | number;
  logo: (unit: U) => TeamLogoSource | undefined;
  shortName?: (unit: U) => string;
  powerRank: Map<string | number, number>;
  intro: ReactNode;
  controls?: ReactNode;
  // Actions for the unit the table is sorted by, beside the controls.
  action?: (sortKey: K) => ReactNode;
  badge?: (unit: U) => { label: string; note: string } | null;
  caption: string;
}) {
  const { key: sortKey, direction, select } = useRatingSort(defaultSort);
  const sorted = useMemo(
    () => [...units].sort(byRating(unit => unit[sortKey], "descending")),
    [units, sortKey]
  );
  const { query, setQuery, matches, total } = useRatingsSearch(sorted);
  // Reverse only the display order. Rank and the top-units export always use the strongest first.
  const ordered = direction === "descending" ? matches
    : [...matches].sort(byRating(({ row }) => row[sortKey], direction));
  const heatmap = useMemo(() => new Map(columns.map(({ key }) => [
    key, ratingHeatmap(heatmapUnits.map((unit) => unit[key]), { center: 0 }),
  ])), [columns, heatmapUnits]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 sm:items-end sm:gap-3">
        <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
          {intro}
        </p>
        {(controls || action) && (
          <div className="flex shrink-0 flex-col items-end gap-2 lg:flex-row lg:items-center lg:gap-4">
            {controls}
            {action && <div className="inline-flex items-center text-xs font-semibold">{action(sortKey)}</div>}
          </div>
        )}
      </div>

      <RatingsSearch
        query={query}
        onChange={setQuery}
        shown={matches.length}
        total={total}
      />
      <RatingsHeatmapLegend centered />
      <div className="overflow-x-auto">
        {/* Phones: tighter, even columns, wrapped headers and one-line teams so every
            unit fits. The header buttons share one minimum, close to the widest label
            word, so a narrow phone squeezes every unit column alike. */}
        <Table
          density="compact"
          className="unit-ratings max-sm:[--table-cell-x:0.125rem] max-sm:[&_td]:text-xs"
          style={evenColumns(columns.length)}
        >
          <TableCaption className="sr-only">{caption}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-right max-sm:w-auto">Rk</TableHead>
              <TableHead>Team</TableHead>
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={cn("text-right max-sm:whitespace-normal max-sm:align-bottom", EVEN_COLUMN_HEAD)}
                  aria-sort={sortKey === column.key ? direction : undefined}
                >
                  <button
                    type="button"
                    onClick={() => select(column.key)}
                    className={cn(
                      "type-eyebrow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:min-w-8",
                      sortKey === column.key
                        ? "text-foreground underline underline-offset-4"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {column.label}{sortKey === column.key && <span aria-hidden>{direction === "ascending" ? " ↑" : " ↓"}</span>}
                  </button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {ordered.map(({ row: unit, rank: unitRank }) => {
              const flag = badge?.(unit);
              const rank = powerRank.get(rowKey(unit));
              return (
                <TableRow key={rowKey(unit)}>
                  <TableCell className="text-right font-mono tabular-nums text-muted-foreground">
                    {unitRank}
                  </TableCell>
                  <TableCell className="max-sm:whitespace-normal">
                    <span className="inline-flex items-center gap-1.5 align-middle sm:gap-2">
                      <TeamLogo team={logo(unit)} name={unit.team} />
                      <span className="font-medium">
                        {shortName ? (
                          <>
                            <span className="sm:hidden">{shortName(unit)}</span>
                            <span className="max-sm:hidden">{unit.team}</span>
                          </>
                        ) : unit.team}
                      </span>
                      {rank != null && (
                        <span className="font-mono text-xs text-muted-foreground max-sm:hidden">
                          <span className="sr-only">power rating rank </span>
                          {rank}
                        </span>
                      )}
                    </span>
                    {flag && (
                      <span
                        className="type-eyebrow ml-2 text-accent-amber max-sm:ml-0 max-sm:block max-sm:text-[0.625rem] max-sm:tracking-normal max-sm:normal-case"
                        title={flag.note}
                      >
                        {flag.label}
                        <span className="sr-only">: {flag.note}</span>
                      </span>
                    )}
                  </TableCell>
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={cn("text-right", sortKey === column.key && "font-semibold")}
                    >
                      <HeatValue compact style={heatmap.get(column.key)?.(unit[column.key])}>
                        {formatSigned(unit[column.key])}
                      </HeatValue>
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export function UnitProfile<K extends string, U extends Record<K, number | null> & {
  season: number;
  week: number;
  qb?: Quarterback;
  classification?: string | null;
  unit_history_missing?: boolean;
  source_season?: number | null;
}>({ units, columns, selected }: {
  units: U[];
  columns: readonly { key: K; name: string }[];
  selected?: U;
}) {
  if (!selected || selected.unit_history_missing || columns.every(({ key }) => selected[key] == null)) {
    return <p className="text-muted-foreground">{selected?.unit_history_missing
      ? "No prior unit history. The model uses neutral values for this team."
      : "Unit ratings are unavailable for this snapshot."}</p>;
  }

  // Keep the same comparison group when searching or viewing a conference.
  const peers = units.filter(u => u.classification === selected.classification && !u.unit_history_missing);
  const extent = Math.ceil(Math.max(1, ...peers.flatMap(u => [
    Math.abs(u.qb?.spreadValue ?? 0), ...columns.map(({ key }) => Math.abs(u[key] ?? 0)),
  ])));
  const group = "classification" in selected ? selected.classification?.toUpperCase() ?? "CFB" : "NFL";
  const { qb } = selected;
  const rows = columns.flatMap(({ key, name }) => {
    const value = selected[key];
    if (value == null) return [];
    const rank = 1 + peers.filter(u => (u[key] ?? -Infinity) > value).length;
    return [{ key, name, value, rank }];
  });
  const ratings = qb
    ? [{ key: "qb", name: "QB", value: qb.spreadValue, rank: qb.rank }, ...rows]
    : rows;
  return (
    <>
      <div className="flex items-baseline justify-between">
        <h4 className="type-subsection">Unit ratings</h4>
        <span className="type-meta text-muted-foreground">{group} rank</span>
      </div>
      {ratings.map(({ key, name, value, rank }) => {
        const rounded = Number(value.toFixed(1));
        return (
          <div key={key}>
            <div className="flex items-center gap-2">
              <span className="mr-auto font-medium">
                {name}
                {key === "qb" && qb && (
                  <span className="ml-1 type-meta font-normal text-muted-foreground">
                    {" "}{[qb.name, qb.week !== selected.week && `Wk ${qb.week}`].filter(Boolean).join(" · ")}
                  </span>
                )}
              </span>
              <strong className={cn("min-w-12 rounded-[8px_4px] px-1.5 py-0.5 text-center",
                rounded === 0 ? "bg-muted" : rounded < 0 ? "bg-negative/10 text-negative" : "bg-primary/10 text-positive")}>
                {formatSigned(rounded)}
              </strong>
              <strong className="w-10 shrink-0 text-right">
                {rank == null ? <abbr title="Unranked" className="text-muted-foreground no-underline">NR</abbr> : `#${rank}`}
              </strong>
            </div>
            <div className="relative mt-1.5 h-2 rounded-full bg-muted" aria-hidden="true">
              <div className="absolute -inset-y-0.5 left-1/2 w-px bg-rule-strong" />
              <div className={cn("measure-fill absolute inset-y-0", value < 0
                ? "reverse-fill right-1/2 rounded-l-full bg-negative"
                : "left-1/2 rounded-r-full bg-primary")}
                style={{ width: (50 * Math.abs(value) / extent) + "%" }} />
            </div>
          </div>
        );
      })}
      <div className="flex justify-between type-meta text-muted-foreground"><span>−{extent}</span><span>0</span><span>+{extent}</span></div>
      <p className="type-meta text-muted-foreground">
        {qb && (qb.rank == null
          ? "QB shows point spread rating. The starter has no player grade yet. "
          : "QB shows point spread rating and rank by player grade. ")}
        {qb ? "Other units show opponent-adjusted" : "Opponent-adjusted"} {group === "NFL" ? "points per game above NFL average" : "PPA per game above FBS average"}. Higher is better.
        {selected.source_season != null && selected.source_season !== selected.season && <> Based on {selected.source_season} games.</>}
      </p>
    </>
  );
}
