"use client";

import { useState } from "react";
import { RatingFocus, RatingView, revealTeam, standingPercent } from "./rating-focus";
import { RatingsSearch, useRatingsSearch } from "./ratings-search";
import { TeamLogo } from "@/components/team-logo";
import { RatingsHeatmapLegend } from "@/components/ratings-heatmap-legend";
import { NHL_RATING_COLUMNS } from "@/lib/nhl-rating-columns";
import { ratingHeatmap } from "@/lib/rating-heatmap";
import { EVEN_COLUMN_HEAD, HeatValue, evenColumns } from "@/components/heat-value";
import { LimitedDataBadge } from "@/components/power-ratings-table";
import { byRating, RatingSortHead, useRatingSort } from "./rating-sort";
import { HeaderTip } from "@/components/info-tip";
import { RatingMovement } from "./rating-movement";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatDate, formatNumber, formatSigned } from "@/lib/utils";
import type { NhlTeamIdentity, NhlTeamRating } from "@/lib/types";

const num = "text-right font-mono tabular-nums";
const WINDOW_NOTE =
  "Fewer than ten games in the window. This team's games are projected but not priced.";

// Rows arrive sorted by rating, so the index is the league rank.
export function NhlRatingsTable({
  ratings,
  teams,
  previous,
}: {
  ratings: NhlTeamRating[];
  teams: Map<string, NhlTeamIdentity>;
  // Each team's rating in the snapshot from a week earlier, and its date.
  previous: { asOf: string | null; ratings: Map<string, number> };
}) {
  const { query, setQuery, matches } = useRatingsSearch(ratings);
  const [full, setFull] = useState(false);
  const [selected, select] = useState<string>();
  const sort = useRatingSort<typeof NHL_RATING_COLUMNS[number]["key"] | "change">("rating");
  const change = (row: NhlTeamRating) => {
    const before = previous.ratings.get(row.team_abbr);
    return before == null ? null : row.rating - before;
  };
  const ordered = [...matches].sort(byRating(({ row }) =>
    sort.key === "change" ? change(row) : row[sort.key], sort.direction));
  const focus = full ? undefined : ordered.find(({ row }) => row.team_abbr === selected) ?? ordered[0];
  const showChange = previous.asOf != null;
  const columns = NHL_RATING_COLUMNS.map((column) => ({
    ...column,
    digits: full ? column.digits : 2,
    heatmap: ratingHeatmap(ratings.map((row) => row[column.key]), { lowerIsBetter: column.lowerIsBetter }),
  }));
  return (
    <div className="space-y-2">
      <RatingsSearch query={query} onChange={setQuery} shown={matches.length} total={ratings.length} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <RatingsHeatmapLegend />
        <RatingView full={full} onChange={setFull} />
      </div>
      <div className="rating-grid hockey-grid" data-full={full}>
      <div className="forward-panel overflow-hidden">
      <Table
        density="compact"
        className="max-sm:[--table-cell-x:0.125rem] max-sm:[&_td]:text-xs"
        style={evenColumns(NHL_RATING_COLUMNS.length)}
      >
        <TableCaption className="sr-only">NHL model ratings</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10 text-right max-sm:w-auto">Rk</TableHead>
            <TableHead className="hockey-team">Team</TableHead>
            {columns.map((column) => (
              <RatingSortHead key={column.key} stat={column.key} className={cn("text-right max-sm:whitespace-normal max-sm:align-bottom", EVEN_COLUMN_HEAD)}
                label={column.label} short={column.short} tip={column.tip}
                direction={sort.key === column.key ? sort.direction : undefined}
                onSort={() => sort.select(column.key, column.lowerIsBetter)} />
            ))}
            {showChange && (
              <RatingSortHead className="text-right" short="Chg" label={`Since ${formatDate(previous.asOf).replace(/, [0-9]{4}$/, "")}`}
                tip={`Change in rating since the ${formatDate(previous.asOf)} ratings, a week earlier.`}
                direction={sort.key === "change" ? sort.direction : undefined} onSort={() => sort.select("change")} />
            )}
            <TableHead className="text-right">
              <HeaderTip full="Window" tip="Home and road games behind the numbers, from each team's last 50." />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ordered.map(({ row: r, rank }) => (
            <TableRow key={r.team_abbr} data-selected={focus?.row === r} className="cursor-pointer" onClick={event => { select(r.team_abbr); setFull(false); revealTeam(event.currentTarget); }}>
              <TableCell className={`${num} text-muted-foreground`}>{rank}</TableCell>
              <TableCell className="hockey-team whitespace-nowrap">
                <span className="flex items-center gap-1.5 sm:gap-2">
                  <TeamLogo team={teams.get(r.team_abbr)} name={r.team} className="hockey-logo" />
                  <span className="font-medium">
                    <button type="button" aria-pressed={full ? undefined : focus?.row === r}>
                    <span className="hockey-abbr sm:hidden">{r.team_abbr}</span>
                    <span className="hockey-name max-sm:hidden">{r.team}</span>
                    </button>
                    {r.insufficient_window && (
                      <LimitedDataBadge
                        note={WINDOW_NOTE}
                        className="max-sm:ml-0 max-sm:block max-sm:text-[0.625rem] max-sm:tracking-normal max-sm:normal-case"
                      />
                    )}
                  </span>
                </span>
              </TableCell>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  data-stat={column.key}
                  className={column.key === "rating" ? `${num} font-semibold` : num}
                >
                  <HeatValue compact style={column.heatmap(r[column.key])}>
                    {column.key === "rating"
                      ? formatSigned(r[column.key], column.digits)
                      : formatNumber(r[column.key], column.digits)}
                  </HeatValue>
                </TableCell>
              ))}
              {showChange && (
                <TableCell className="text-right">
                  <RatingMovement value={change(r)} digits={2} />
                </TableCell>
              )}
              <TableCell className={`${num} text-muted-foreground`}>
                {r.window_games_home}/{r.window_games_away}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
      {focus && <RatingFocus key={focus.row.team_abbr} team={focus.row.team} rank={focus.rank}
        logo={teams.get(focus.row.team_abbr)}
        extras={[{ label: "Home / road games", text: `${focus.row.window_games_home} / ${focus.row.window_games_away}` }]}
        metrics={[{ label:"Rating", value:focus.row.rating, digits:2 },
          ...(showChange ? [{label:"Change", value:change(focus.row), digits:2, movement:true}] : []),
          ...columns.filter(col=>col.key!=="rating").map(col => ({ label: col.label, digits: col.digits, value: focus.row[col.key],
            percentile: standingPercent(ratings, r => r[col.key], focus.row, col.lowerIsBetter) }))]}
        note="Bars show league percentiles. Lower defense and goals against values are stronger." />}
      </div>
    </div>
  );
}
