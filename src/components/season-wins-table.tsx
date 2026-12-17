"use client";

import { useMemo, useState } from "react";
import { ComparisonGaps } from "@/components/comparison-gaps";
import type { NflSeasonWinTotal, NflTeamIdentity } from "@/lib/types";
import { TeamLogo } from "@/components/team-logo";
import { ViewTabPanel, ViewTabs } from "@/components/view-tabs";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatSigned } from "@/lib/utils";

const views = [
  { key: "all", label: "All" },
  { key: "AFC", label: "AFC" },
  { key: "NFC", label: "NFC" },
] as const;
type View = (typeof views)[number]["key"];
type Sort = "projected_wins" | "difference";

export function SeasonWinsTable({
  rows,
  teams,
}: {
  rows: NflSeasonWinTotal[];
  teams: NflTeamIdentity[];
}) {
  const [view, setView] = useState<View>("all");
  const [division, setDivision] = useState("all");
  const conferenceRows = useMemo(
    () => view === "all" ? rows : rows.filter(row => row.conference === view),
    [rows, view],
  );
  const divisions = useMemo(() => {
    const names = conferenceRows.map(row => row.division).filter((name): name is string => Boolean(name));
    return [...new Set(names)].sort();
  }, [conferenceRows]);
  const [sort, setSort] = useState<Sort>("projected_wins");
  const [ascending, setAscending] = useState(false);
  const identities = useMemo(
    () => new Map(teams.map((t) => [t.team_abbr, t])),
    [teams],
  );
  const visible = useMemo(
    () =>
      conferenceRows
        .filter((row) => division === "all" || row.division === division)
        .map((row) => ({
          ...row,
          difference:
            row.sportsbook_win_total == null
              ? null
              : row.projected_wins - row.sportsbook_win_total,
        }))
        .sort((a, b) => {
          const left = a[sort],
            right = b[sort];
          if (left == null)
            return right == null ? a.team.localeCompare(b.team) : 1;
          if (right == null) return -1;
          return (
            (ascending ? left - right : right - left) ||
            a.team.localeCompare(b.team)
          );
        }),
    [conferenceRows, division, sort, ascending],
  );
  const [selected, setSelected] = useState("");
  const featured = visible.find(row => row.team_abbr === selected) ?? visible[0];
  const inSeason = rows.some((row) => row.games_played > 0);

  function selectSort(next: Sort) {
    if (sort === next) setAscending(!ascending);
    else {
      setSort(next);
      setAscending(false);
    }
  }
  const sortButton = (key: Sort, label: string) => (
    <TableHead
      className="text-right"
      aria-sort={
        sort === key ? (ascending ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        aria-label={label}
        onClick={() => selectSort(key)}
        className={cn(
          "type-eyebrow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          sort === key && "text-foreground underline underline-offset-4",
        )}
      >
        <span className="hidden sm:inline">{label}</span>
        <span className="sm:hidden">
          {key === "projected_wins" ? "Wins" : "Diff"}
        </span>
        <span aria-hidden="true">
          {sort === key ? (ascending ? " ↑" : " ↓") : ""}
        </span>
      </button>
    </TableHead>
  );

  return (
    <ViewTabs
      label="Season wins conference"
      options={views}
      value={view}
      onValueChange={(next) => { setView(next); setDivision("all"); }}
    >
      <ViewTabPanel value={view} className="season-board space-y-4">
        <label className="flex flex-wrap items-center gap-3 text-sm">
          <span className="type-eyebrow text-muted-foreground">Division</span>
          <select aria-label="Season wins division" value={division} onChange={(event) => setDivision(event.target.value)}
            className="rounded-full border bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2">
            <option value="all">All divisions</option>
            {divisions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]">
          <ComparisonGaps
            title="Projected wins vs. preseason totals"
            description="Projected wins minus the sportsbook total set before the season."
            negativeLabel="Below preseason total"
            positiveLabel="Above preseason total"
            unit="wins"
            rows={visible.map((row) => ({
              id: row.team_abbr,
              label: row.team,
              icon: <TeamLogo team={identities.get(row.team_abbr)} name={row.team} className="size-6" />,
              detail: `Projected ${row.projected_wins.toFixed(1)} · Preseason ${row.sportsbook_win_total?.toFixed(1) ?? "unavailable"}`,
              difference: row.difference,
            }))}
          />
          {featured && (
            <aside className="forward-panel flex flex-col gap-5 p-5" aria-label="Team win projection">
              <label className="flex items-center gap-3">
                <TeamLogo team={identities.get(featured.team_abbr)} name={featured.team} className="size-12" />
                <span className="min-w-0 flex-1">
                  <span className="type-eyebrow text-muted-foreground">{featured.division}</span>
                  <select aria-label="Projected team" className="block w-full cursor-pointer bg-card py-1 text-lg font-semibold"
                    value={featured.team_abbr} onChange={event => setSelected(event.target.value)}>
                    {visible.map(row => <option key={row.team_abbr} value={row.team_abbr}>{row.team}</option>)}
                  </select>
                </span>
              </label>
              <div key={featured.team_abbr} className="win-profile flex flex-1 flex-col justify-evenly gap-5 border-t pt-4 tabular-nums">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="type-meta text-muted-foreground">Projected wins</p>
                    <strong className="text-4xl font-semibold">{featured.projected_wins.toFixed(1)}</strong>
                  </div>
                  <div className="text-right">
                    <p className="type-meta text-muted-foreground">vs. preseason</p>
                    <strong className="text-xl font-semibold">{formatSigned(featured.difference)}</strong>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span>80% range</span>
                    <strong>{featured.wins_p10}–{featured.wins_p90} wins</strong>
                  </div>
                  <div className="relative my-3 h-2 rounded-full bg-muted" aria-hidden="true">
                    <span className="measure-fill absolute h-full rounded-full bg-primary/40"
                      style={{left: `${featured.wins_p10 / 17 * 100}%`, width: `${(featured.wins_p90-featured.wins_p10) / 17 * 100}%`}} />
                    {featured.sportsbook_win_total != null && <span className="absolute -top-1.5 h-5 w-0.5 bg-chart-comparison"
                      style={{left: `${featured.sportsbook_win_total / 17 * 100}%`}} />}
                    <span className="absolute -top-1 size-4 -translate-x-1/2 rounded-full border-2 border-card bg-primary"
                      style={{left: `${featured.projected_wins / 17 * 100}%`}} />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground"><span>0</span><span>Preseason {featured.sportsbook_win_total?.toFixed(1) ?? "–"}</span><span>17</span></div>
                </div>
                <dl className="divide-y border-y text-sm">
                  {[
                    ["Record", `${featured.wins}–${featured.losses}${featured.ties ? "–"+featured.ties : ""}`],
                    ["Games left", featured.games_remaining],
                    ["Expected wins left", featured.remaining_expected_wins.toFixed(1)],
                    ["Median finish", `${featured.wins_p50} wins`],
                  ].map(([label,value]) => <div className="flex justify-between py-2" key={label}><dt className="text-muted-foreground">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
                </dl>
                <p className="type-meta text-muted-foreground">The band spans the 10th to 90th percentiles of {featured.simulation_count.toLocaleString("en-US")} simulations. The dot marks the mean.</p>
              </div>
            </aside>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>{visible.length} teams · Sort by wins or difference.</p>
          <p className="hidden items-center gap-3 sm:flex" aria-hidden="true">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-5 rounded-full bg-primary/25" />
              80% range
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Model mean
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-0.5 bg-accent-blue" />
              Book
            </span>
          </p>
        </div>
        <Table density="comfortable" className="max-sm:[--table-cell-x:0.25rem]">
          <TableCaption className="sr-only">
            NFL projected regular-season wins, 80 percent model ranges, and
            frozen preseason sportsbook totals
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Team</TableHead>
              {inSeason && (
                <TableHead className="hidden text-right sm:table-cell">
                  Record
                </TableHead>
              )}
              {sortButton("projected_wins", "Projected")}
              <TableHead className="text-right sm:min-w-44">
                <span className="hidden sm:inline">80% range</span>
                <span className="sm:hidden" aria-label="80 percent range">
                  80%
                </span>
              </TableHead>
              <TableHead className="text-right">Book</TableHead>
              {sortButton("difference", "Difference")}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((row) => (
              <TableRow key={row.team_abbr}>
                <TableCell>
                  <span className="inline-flex items-center gap-2 align-middle">
                    <TeamLogo
                      team={identities.get(row.team_abbr)}
                      name={row.team}
                    />
                    <span className="hidden font-medium sm:inline">
                      {row.team}
                    </span>
                    <span
                      className="font-medium sm:hidden"
                      aria-label={row.team}
                    >
                      {row.team_abbr}
                    </span>
                  </span>
                  <span className="mt-0.5 hidden pl-7 text-[10px] text-muted-foreground sm:block">
                    {row.division}
                  </span>
                  {inSeason && (
                    <span className="mt-0.5 block pl-7 text-[10px] text-muted-foreground sm:hidden">
                      {row.wins}-{row.losses}
                      {row.ties > 0 ? `-${row.ties}` : ""}
                    </span>
                  )}
                </TableCell>
                {inSeason && (
                  <TableCell className="hidden text-right text-muted-foreground sm:table-cell">
                    {row.wins}-{row.losses}
                    {row.ties > 0 ? `-${row.ties}` : ""}
                  </TableCell>
                )}
                <TableCell className="text-right font-semibold">
                  {row.projected_wins.toFixed(1)}
                  {inSeason && (
                    <span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">
                      +{row.remaining_expected_wins.toFixed(1)} /{" "}
                      {row.games_remaining} left
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <span>
                    {row.wins_p10}–{row.wins_p90}
                  </span>
                  <div
                    className="relative mt-1 ml-auto hidden h-3 w-36 sm:block"
                    aria-hidden="true"
                  >
                    <div className="absolute top-1.5 h-px w-full bg-border" />
                    <div
                      className="measure-fill absolute top-1 h-1.5 rounded-full bg-primary/25"
                      style={{
                        left: `${(row.wins_p10 / 17) * 100}%`,
                        width: `${((row.wins_p90 - row.wins_p10) / 17) * 100}%`,
                      }}
                    />
                    {row.sportsbook_win_total != null && (
                      <div
                        className="absolute top-0.5 h-3 w-0.5 -translate-x-1/2 bg-accent-blue"
                        style={{
                          left: `${(row.sportsbook_win_total / 17) * 100}%`,
                        }}
                      />
                    )}
                    <div
                      className="absolute top-1 h-2 w-2 -translate-x-1/2 rounded-full bg-primary"
                      style={{ left: `${(row.projected_wins / 17) * 100}%` }}
                    />
                  </div>
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {row.sportsbook_win_total?.toFixed(1) ?? "–"}
                </TableCell>
                <TableCell className="text-right">
                  {row.difference == null
                    ? "–"
                    : formatSigned(row.difference, 1)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ViewTabPanel>
    </ViewTabs>
  );
}
