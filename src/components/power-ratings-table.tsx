"use client";

import { RatingFocus, RatingView, revealTeam, useRatingMotion } from "./rating-focus";
import { ToggleGroup } from "./toggle-group";
import { Pager } from "./pager";
import { formatSiteTimestamp } from "@/lib/site-time";

import { useMemo, useState, type ReactNode } from "react";
import { ratingHeatmap, sharedExtent } from "@/lib/rating-heatmap";
import { RatingsHeatmapLegend } from "@/components/ratings-heatmap-legend";
import { EVEN_COLUMN_HEAD, HeatValue, evenColumns } from "@/components/heat-value";
import { byRating, RatingSortHead, useRatingSort } from "./rating-sort";
import { RatingMovement } from "./rating-movement";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { RatingsSearch, useRatingsSearch } from "@/components/ratings-search";
import { cn, formatNumber, formatSigned } from "@/lib/utils";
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

const pointMetrics = [
  { key: "offense_points", label: "Offense" },
  { key: "defense_points", label: "Defense" },
] as const;

export interface PowerRatingRow {
  team: string;
  power_rating: number;
  market_rating?: number | null;
  market_rating_games?: number | null;
  offense_points: number | null;
  defense_points: number | null;
  power_rating_sd: number | null;
  missing_input_count: number | null;
}

// Change in model rating against an earlier published snapshot.
export interface RatingChange<T> {
  label: string;
  short: string;
  value: (row: T) => number | null | undefined;
}

// A signed points gap against the market.
export interface RatingGap<T> {
  label: string;
  title: string;
  value: (row: T) => number | null | undefined;
}

export interface MarketStrength {
  rating: number | null | undefined;
  sd: number | null | undefined;
  games: number | null | undefined;
  asOf: string | null;
}

// How a sport flags a team whose rating inputs are incomplete. CFB counts
// several missing inputs before a rating is degraded; the NFL preseason
// rating leans on so few that one missing input already is.
export interface LimitedDataRule {
  isLimited: (row: PowerRatingRow) => boolean;
  rowNote: string;
  allNote: string;
}

export function LimitedDataBadge({ note, className }: { note: string; className?: string }) {
  return (
    <span
      className={cn("type-eyebrow ml-2 text-accent-amber", className)}
      title={note}
    >
      Limited data<span className="sr-only">: {note}</span>
    </span>
  );
}

// One table for every power-rating view across sports. Rows arrive sorted by
// power rating, so the index is the rank within the slice shown.
export function PowerRatingsTable<T extends PowerRatingRow>({
  rows,
  cardPageSize = Math.max(1, rows.length),
  heatmapRows,
  rowKey,
  logo,
  compareParam,
  shortName,
  ratingTip,
  caption,
  group,
  overallRank,
  market,
  gap,
  tag,
  limited,
  searchRows,
  searchScope,
  change,
  standing,
}: {
  rows: T[];
  cardPageSize?: number;
  heatmapRows: T[];
  rowKey: (row: T) => string | number;
  logo: (row: T) => TeamLogoSource | undefined;
  compareParam: "class" | "view";
  shortName?: (row: T) => string;
  // What the rating column means in this sport, shown when its header is tapped.
  ratingTip: string;
  caption: string;
  group?: { label: string; value: (row: T) => string | null };
  overallRank?: { label: string; value: (row: T) => number | undefined };
  market?: (row: T) => MarketStrength;
  gap?: RatingGap<T>;
  tag?: (row: T) => ReactNode;
  limited: LimitedDataRule;
  searchRows?: T[];
  searchScope?: string;
  change?: RatingChange<T>;
  // Record and poll context under the team name, shown on phones too.
  standing?: (row: T) => string | null;
}) {
  const [detail, setDetail] = useState<T | null>(null);
  const { query, setQuery, matches, total } = useRatingsSearch(rows, searchRows);
  type SortKey = "previous" | "power_rating_sd" | "marketSD" | "lines" | "power_rating" | "offense_points" | "defense_points" | "market" | "change" | "gap";
  const sort = useRatingSort<SortKey>("power_rating");
  function sortBy(key: SortKey) {
    sort.select(key);
    setPage(0);
  }
  function sortProps(key: SortKey) {
    return { direction: sort.key === key ? sort.direction : undefined, onSort: () => sortBy(key) };
  }
  const [page, setPage] = useState(0);
  const [full, setFull] = useState(false);
  const [selected, select] = useState<string | number>();
  const gapColumn = useMemo<RatingGap<T> | undefined>(
    () => gap ?? (market && {
      label: "Model − market",
      title: "Model rating minus market-implied strength, in points. It shows where the two disagree about a team and is not a game edge.",
      value: (row) => {
        const strength = market(row).rating;
        return strength == null ? null : row.power_rating - strength;
      },
    }),
    [gap, market],
  );
  const extraColumns = useMemo(() => {
    const columns: { key: SortKey; label: string; short: string; tip: string;
      value: (row: T) => number | null | undefined; digits?: number }[] = [];
    if (change) columns.push({
      key: "previous", label: "Previous", short: "Prev", tip: "Published rating before the change shown in this row.",
      value: row => {
        const delta = change.value(row);
        return delta == null ? null : row.power_rating - delta;
      },
    });
    if (!market) columns.push({
      key: "market", label: "Market", short: "Mkt", tip: "Team strength implied by earlier closing spreads, in points.",
      value: row => row.market_rating,
    });
    columns.push({
      key: "power_rating_sd", label: "Model SD", short: "Mdl SD",
      tip: "One standard deviation of estimated team strength in points. Lower values mean less uncertainty.",
      value: row => row.power_rating_sd,
    });
    if (market) columns.push({
      key: "marketSD", label: "Market SD", short: "Mkt SD",
      tip: "Uncertainty in market strength in points, conditional on the fitted model and its prior.",
      value: row => market(row).sd,
    });
    columns.push({
      key: "lines", label: "Closing lines", short: "Lines", digits: 0,
      tip: "Earlier games with a closing line used in the market rating.",
      value: row => market ? market(row).games : row.market_rating_games,
    });
    return columns.filter(column => heatmapRows.some(row => column.value(row) != null));
  }, [change, market, heatmapRows]);
  const ordered = useMemo(() => {
    const key = sort.key;
    if (key === "power_rating" && sort.direction === "descending") return matches;
    const extra = extraColumns.find(column => column.key === key);
    if (extra) return [...matches].sort(byRating(({ row }) => extra.value(row), sort.direction));
    return [...matches].sort(byRating(({ row }) => {
      if (key === "market") return market?.(row).rating;
      if (key === "change") return change?.value(row);
      if (key === "gap") return gapColumn?.value(row);
      return key === "power_rating" || key === "offense_points" || key === "defense_points" ? row[key] : null;
    }, sort.direction));
  }, [matches, sort.key, sort.direction, change, market, gapColumn, extraColumns]);
  const pages = Math.ceil(ordered.length / cardPageSize);
  const current = Math.max(0, Math.min(page, pages - 1));
  const table = useRatingMotion(ordered, current, full);
  const visible = full || pages <= 1 ? ordered : ordered.slice(current * cardPageSize, (current + 1) * cardPageSize);
  const focus = full ? undefined : visible.find(({ row }) => rowKey(row) === selected) ?? visible[0];
  const movement = focus && change?.value(focus.row);
  const scales = useMemo(() => {
    const model = heatmapRows.map((r) => r.power_rating);
    const marketValues = heatmapRows.map((r) => market?.(r).rating);
    // Model, market, offense and defense are all points on a neutral field, so
    // they share one scale: a 13-point offense reads lighter than a 28-point team.
    const extent = sharedExtent([model, marketValues], 0.85);
    const heat = (values: (number | null | undefined)[]) => ratingHeatmap(values, { center: 0, extent });
    return {
      points: Math.max(10, 5 * Math.ceil(Math.max(...heatmapRows.flatMap(r => pointMetrics.map(m => Math.abs(r[m.key] ?? 0)))) / 5)),
      model: heat(model),
      market: heat(marketValues),
      offense: heat(heatmapRows.map((r) => r.offense_points)),
      defense: heat(heatmapRows.map((r) => r.defense_points)),
    };
  }, [heatmapRows, market]);
  // A badge on every row singles out nobody: whole tiers (all of FCS today)
  // run on reduced inputs, so say it once above the table instead.
  const allLimited = rows.length > 0 && rows.every(limited.isLimited);
  const value = cn("text-center", EVEN_COLUMN_HEAD);
  const details = full ? extraColumns : [];
  const hiddenSort = !full && extraColumns.find(column => column.key === sort.key);
  const dataColumns = details.length + 3 + (market ? 1 : 0) + (change ? 1 : 0) + (gapColumn ? 1 : 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <RatingsSearch
          query={query}
          onChange={value => { setQuery(value); setPage(0); }}
          shown={matches.length}
          total={total}
          scope={searchScope}
        />
        <RatingsHeatmapLegend centered />
      </div>
      {allLimited && <p className="type-meta text-accent-amber">{limited.allNote}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ToggleGroup label="Sort ratings" variant="pill" value={sort.key} onChange={sortBy}
          options={[{ key: "power_rating", label: "Overall" }, { key: "offense_points", label: "Offense" }, { key: "defense_points", label: "Defense" }]} />
        <RatingView full={full} onChange={setFull} />
        {!full && <Pager page={current} totalPages={pages} onPage={setPage} />}
      </div>
      {hiddenSort && (
        <p className="type-meta text-muted-foreground">Sorted by {hiddenSort.label}, {sort.direction}.</p>
      )}
      {full && details.length > 0 && (
        <p className="type-meta text-muted-foreground">
          {details.some(column => column.key === "power_rating_sd") && "SD measures uncertainty in team strength, in points. "}
          <span className="md:hidden">Swipe across for more stats.</span>
        </p>
      )}
      <div className="rating-grid" data-full={full}>
      <div className="forward-panel overflow-hidden">
        <Table ref={table}
          density="compact"
          className="type-label max-sm:[--table-cell-x:0.125rem] max-sm:[&_td]:text-xs"
          style={evenColumns(dataColumns, shortName ? 70 : 62)}
        >
          <TableCaption className="sr-only">
            {query.trim() && searchRows ? "Team search power ratings" : caption}
          </TableCaption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="sticky left-0 z-10 bg-card pl-2 sm:pl-3">
                <span className="inline-block w-5 text-right sm:w-6">Rk</span>
                <span className="ml-1.5 sm:ml-3">Team</span>
              </TableHead>
              {overallRank && (
                <TableHead className={cn("text-right", !full && "hidden sm:table-cell")}>
                  {overallRank.label}
                </TableHead>
              )}
              <RatingSortHead {...sortProps("power_rating")} className={value}
                label={market ? "Model" : "Rating"} short={market ? "Mdl" : "Rtg"}
                tip={market ? `${ratingTip} Tap a rating for its uncertainty and source.` : ratingTip} />
              {market && <RatingSortHead {...sortProps("market")} className={value} label="Market" short="Mkt" tip={MARKET_TIP} />}
              <RatingSortHead {...sortProps("offense_points")} className={value} label="Offense" short="Off" tip={OFFENSE_TIP} />
              <RatingSortHead {...sortProps("defense_points")} className={value} label="Defense" short="Def" tip={DEFENSE_TIP} />
              {change && <RatingSortHead {...sortProps("change")} className={value} label={change.short} short="Chg" tip={change.label} />}
              {gapColumn && <RatingSortHead {...sortProps("gap")} className={cn("pr-2 text-center sm:pr-3", EVEN_COLUMN_HEAD)}
                label={gapColumn.label} short="Gap" tip={gapColumn.title} />}
              {details.map(column => (
                <RatingSortHead key={column.key} {...sortProps(column.key)} className="rating-extra text-center"
                  label={column.label} short={column.short} tip={column.tip} />
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map(({ row, rank }, index) => (
              <TableRow key={rowKey(row)} data-team={rowKey(row)} data-selected={focus?.row === row} onClick={event => {
                select(rowKey(row));
                if (full) {
                  setPage(Math.floor(index / cardPageSize));
                  setFull(false);
                }
                revealTeam(event.currentTarget);
              }} className="group/row cursor-pointer border-t border-border first:border-t-0">
                <TableCell className="sticky left-0 z-10 bg-card py-2 pl-2 whitespace-normal sm:pl-3">
                  <span className="rating-team flex items-center gap-1.5 sm:min-w-[9.5rem] sm:gap-3">
                    <span className="w-6 shrink-0 text-right type-meta tabular-nums text-muted-foreground max-sm:w-5">{rank}</span>
                    <TeamLogo team={logo(row)} name={row.team} className="h-5 w-5 sm:h-6 sm:w-6" />
                    <span className="min-w-0">
                      <span className="block font-semibold leading-tight max-sm:hyphens-auto">
                        <button type="button" aria-pressed={full ? undefined : focus?.row === row} className="text-left">
                        {shortName ? (
                          <>
                            <span className="sm:hidden">{shortName(row)}</span>
                            <span className="max-sm:hidden">{row.team}</span>
                          </>
                        ) : row.team}
                        </button>
                        {tag?.(row)}
                        {!allLimited && limited.isLimited(row) && (
                          <LimitedDataBadge
                            note={limited.rowNote}
                            // Uppercase "LIMITED" alone would hold the phone column open.
                            className="max-sm:ml-0 max-sm:block max-sm:text-[0.625rem] max-sm:tracking-normal max-sm:normal-case"
                          />
                        )}
                      </span>
                      {(group || standing) && (
                        <StandingLine group={group?.value(row) ?? (group ? "–" : null)} standing={standing?.(row) ?? null} />
                      )}
                    </span>
                  </span>
                </TableCell>
                {overallRank && (
                  <TableCell className={cn("text-right tabular-nums text-muted-foreground", !full && "hidden sm:table-cell")}>
                    {overallRank.value(row)}
                  </TableCell>
                )}
                <TableCell className={value}>
                  <HeatValue compact style={scales.model(row.power_rating)} className="font-semibold">
                    {market ? (
                      <RatingButton team={row.team} label="Model" value={row.power_rating} onClick={() => setDetail(row)} />
                    ) : formatNumber(row.power_rating)}
                  </HeatValue>
                </TableCell>
                {market && (
                  <TableCell className={value}>
                    <HeatValue compact style={scales.market(market(row).rating)}>
                      <RatingButton team={row.team} label="Market" value={market(row).rating} onClick={() => setDetail(row)} />
                    </HeatValue>
                  </TableCell>
                )}
                <TableCell className={value}>
                  <HeatValue compact style={scales.offense(row.offense_points)}>{formatNumber(row.offense_points)}</HeatValue>
                </TableCell>
                <TableCell className={value}>
                  <HeatValue compact style={scales.defense(row.defense_points)}>{formatNumber(row.defense_points)}</HeatValue>
                </TableCell>
                {change && (
                  <TableCell className="text-center">
                    <RatingMovement value={change.value(row)} />
                  </TableCell>
                )}
                {gapColumn && (
                  <TableCell className="pr-2 text-center tabular-nums sm:pr-3">
                    {formatSigned(gapColumn.value(row))}
                  </TableCell>
                )}
                {details.map(column => (
                  <TableCell key={column.key} className="rating-extra text-center">
                    {formatNumber(column.value(row), column.digits ?? 1)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {focus && <RatingFocus key={rowKey(focus.row)} team={focus.row.team} rank={focus.rank} logo={logo(focus.row)}
        context={[group?.value(focus.row),standing?.(focus.row)].filter(Boolean).join(" · ")}
        metrics={[
          { label: "Rating", value: focus.row.power_rating },
          ...(market || focus.row.market_rating != null ? [{ label: "Market", value: market ? market(focus.row).rating : focus.row.market_rating }] : []),
          ...(change ? [{ label: change.short, value: movement, movement: true }] : []),
        ]}
        breakdown={pointMetrics.map(({ key, label }) => {
          const value = focus.row[key];
          return { label, value, extent: scales.points, rank: 1 + heatmapRows.filter(r => (r[key] ?? -Infinity) > (value ?? 0)).length };
        })}
        extras={[
          ...(change ? [{ label: "Previous rating", text: formatNumber(movement == null ? null : focus.row.power_rating - movement) }] : []),
          ...(gapColumn ? [{ label: gapColumn.label, text: formatSigned(gapColumn.value(focus.row)) }] : []),
          ...(focus.row.power_rating_sd == null ? [] : [{ label: "Uncertainty · 1 SD", text: "±"+formatNumber(focus.row.power_rating_sd) }]),
        ]}
        compare={`?${compareParam}=compare&team=${encodeURIComponent(rowKey(focus.row))}`}
        note={`Offense and defense ranks cover ${heatmapRows.length} teams.`} />}
      </div>
      {market && (
        <Dialog open={detail !== null} onOpenChange={(open) => { if (!open) setDetail(null); }}>
          {detail && <RatingDetails row={detail} market={market(detail)} />}
        </Dialog>
      )}
    </div>
  );
}

function StandingLine({ group, standing }: { group: string | null; standing: string | null }) {
  return (
    <span className="block type-meta text-muted-foreground">
      {group && (
        <span className="max-sm:hidden">
          {group}
          {standing && " · "}
        </span>
      )}
      {standing}
    </span>
  );
}

const MARKET_TIP =
  "Market-implied strength, fitted to earlier closing spreads with a prior-season market baseline. Season win totals are not included. Tap a rating for its uncertainty and source.";
const OFFENSE_TIP =
  "The offense's part of the rating, in points per game above average. Off plus Def is the rating.";
const DEFENSE_TIP =
  "The defense's part of the rating, in points per game above average. Higher is better. Off plus Def is the rating.";


function RatingButton({ team, label, value, onClick }: {
  team: string;
  label: string;
  value: number | null | undefined;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`${team}: ${label} ${formatNumber(value)}. Rating details`}
      aria-haspopup="dialog"
      onClick={event => { event.stopPropagation(); onClick(); }}
      className="cursor-pointer rounded-sm underline decoration-dotted decoration-current/40 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-ring"
    >
      {formatNumber(value)}
    </button>
  );
}

function RatingDetails({ row, market }: { row: PowerRatingRow; market: MarketStrength }) {
  return (
    <DialogContent>
      <DialogTitle className="type-section pr-8">{row.team}</DialogTitle>
      <DialogDescription className="mt-1 text-sm text-muted-foreground">
        Points above an average FBS team on a neutral field.
      </DialogDescription>
      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <h3 className="type-eyebrow text-muted-foreground">Model</h3>
          <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">{formatNumber(row.power_rating)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Rating SD {formatNumber(row.power_rating_sd)}</p>
        </div>
        <div>
          <h3 className="type-eyebrow text-muted-foreground">Market</h3>
          <p className="mt-1 font-mono text-3xl tabular-nums">{formatNumber(market.rating)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Rating SD {formatNumber(market.sd)}</p>
        </div>
      </div>
      <p className="mt-5 text-sm">
        <span className="font-medium">Model sets the ranking.</span>{" "}
        Offense {formatNumber(row.offense_points)} · Defense {formatNumber(row.defense_points)}.
      </p>
      <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
        {market.rating == null ? (
          <p>No market strength published for this team in this forecast.</p>
        ) : (
          <>
            <p>
              <span className="font-medium text-foreground">Market-implied strength</span>{" "}
              fits earlier games&apos; median closing spreads, adjusting for opponents and home field.
              Recent games count more, with prior-season market strength carried forward.
            </p>
            <p>
              {market.games === 0
                ? "No current-season lines for this team. This estimate relies on its prior."
                : `${market.games ?? "Unknown"} earlier games with closing lines this season.`}{" "}
              Season win totals and moneylines are not included.
            </p>
            {market.asOf && <p className="text-xs">Forecast as of {formatSiteTimestamp(market.asOf)}.</p>}
          </>
        )}
        <p className="text-xs">
          SD measures uncertainty in team strength. It does not describe the range of a game&apos;s score.
          Market SD is conditional on the fitted model and its prior assumptions.
        </p>
      </div>
    </DialogContent>
  );
}
