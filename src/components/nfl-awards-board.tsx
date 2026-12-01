"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { HowGraded } from "@/components/how-graded";
import { InfoTip } from "@/components/info-tip";
import { PlayerCell } from "@/components/player-cell";
import type { GradeTeam } from "@/lib/position-grades";
import type { AwardBoard, AwardKey } from "@/lib/nfl-awards-types";
import { seasonLine } from "@/lib/nfl-awards-format";
import { cn, EMPTY, formatSigned } from "@/lib/utils";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const LABELS: Record<string, string> = {
  passing_yards: "passing yards", passing_tds: "passing TDs", passing_interceptions: "interceptions",
  rushing_yards: "rushing yards", rushing_tds: "rushing TDs", receiving_yards: "receiving yards",
  receiving_tds: "receiving TDs", def_sacks: "sacks", def_qb_hits: "QB hits",
  def_interceptions: "defensive interceptions", def_pass_defended: "passes defended",
  def_tackles_for_loss: "tackles for loss", def_fumbles_forced: "forced fumbles",
  def_tackles_solo: "solo tackles", def_tds: "defensive TDs", win_pct: "team win rate",
  team_wins: "team wins", projected_team_wins: "projected team wins", win_improvement: "record improvement",
  point_margin: "scoring margin", games: "games played", remaining_games: "games remaining",
  epa_per_opportunity: "offensive efficiency", prior_missed_games: "prior missed games",
};
const FACTORS_TIP = "The inputs that move this candidate's model score most. They describe the fitted model, and voters weigh their own reasons.";
const numCell = "text-right font-mono tabular-nums";

function label(key: string) {
  if (key.startsWith("is_")) return `${key.slice(3)} position`;
  return LABELS[key] ?? LABELS[key.replace("projected_", "")] ?? key.replaceAll("_", " ");
}
function projections(row: AwardBoard) {
  const keys = row.position === "HC" ? ["projected_team_wins"]
    : row.position === "QB" ? ["projected_passing_yards", "projected_passing_tds"]
    : ["RB", "FB"].includes(row.position) ? ["projected_rushing_yards", "projected_rushing_tds"]
    : ["WR", "TE"].includes(row.position) ? ["projected_receiving_yards", "projected_receiving_tds"]
    : ["projected_def_sacks", "projected_def_interceptions"];
  return keys.filter((key) => row.projected_stats[key] != null).map((key) =>
    `${row.projected_stats[key].toLocaleString("en-US", { maximumFractionDigits: 1 })} ${label(key)}`
  ).join(" · ");
}

// sql/003_nfl_award_board_retention.sql empties these on past weeks outside the top 25.
function slim(row: AwardBoard) {
  return row.drivers.length === 0 && Object.keys(row.projected_stats).length === 0;
}

function Detail({ row, metric }: { row: AwardBoard; metric: string }) {
  const score = row.performance_score == null ? EMPTY : row.performance_score.toFixed(2);
  return (
    <div className="grid gap-x-10 gap-y-4 py-1 text-xs sm:grid-cols-[auto_auto_minmax(0,1fr)]">
      <div className="space-y-1">
        <p className="type-eyebrow text-muted-foreground">Projected finish</p>
        <p className="font-mono tabular-nums">{slim(row) ? EMPTY : projections(row) || EMPTY}</p>
        <p className="text-muted-foreground">{row.games} games played</p>
      </div>
      <div className="space-y-1">
        <p className="type-eyebrow inline-flex items-center gap-1 text-muted-foreground">
          Performance score <InfoTip text={`${metric}.`} label="What is the performance score?" />
        </p>
        <p className="font-mono tabular-nums">{score}</p>
      </div>
      <div className="space-y-1">
        <p className="type-eyebrow inline-flex items-center gap-1 text-muted-foreground">
          Forecast factors <InfoTip text={FACTORS_TIP} label="What are forecast factors?" />
        </p>
        {slim(row) ? (
          <p className="text-muted-foreground">Past weeks keep projections and factors for the top 25 only.</p>
        ) : (
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {row.drivers.map((driver) => (
              <li key={driver.feature} className="whitespace-nowrap">
                <span aria-hidden="true" className={driver.contribution >= 0 ? "text-positive" : "text-destructive"}>
                  {driver.contribution >= 0 ? "▲" : "▼"}
                </span>{" "}
                {label(driver.feature)}
                <span className="sr-only">{driver.contribution >= 0 ? " raises" : " lowers"} the score</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function NflAwardsBoard({ rows, award, teams }: { rows: AwardBoard[]; award: AwardKey; teams: GradeTeam[] }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"award" | "performance">("award");
  const [open, setOpen] = useState<string | null>(null);
  const logos = useMemo(() => new Map(teams.map((t) => [t.team, t] as const)), [teams]);
  const visible = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const filtered = rows.filter((row) => `${row.candidate_name} ${row.team} ${row.position}`.toLocaleLowerCase().includes(query));
    filtered.sort((a, b) => sort === "performance"
      ? (a.performance_rank ?? Infinity) - (b.performance_rank ?? Infinity)
      : (a.predicted_rank ?? Infinity) - (b.predicted_rank ?? Infinity));
    return query ? filtered : filtered.slice(0, 25);
  }, [rows, search, sort]);
  // The status tiles already say when win percentages are withheld.
  const showProbability = rows.some((row) => row.win_probability != null);
  const columns = 5 + Number(showProbability);
  const metric = award === "COY" ? "Team record improvement"
    : ["DPOY", "DROY"].includes(award) ? "Defensive production index" : "Shrunk competitive EPA above a positional baseline";
  return (
    <section className="space-y-3" aria-label="Award candidates">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search player, coach or team"
          aria-label="Search every candidate"
          className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm sm:w-64"
        />
        <select
          aria-label="Sort candidates"
          value={sort}
          onChange={(e) => setSort(e.target.value as "award" | "performance")}
          className="h-10 min-w-0 rounded-md border border-input bg-background px-2 text-sm"
        >
          <option value="award">Award forecast</option>
          <option value="performance">Performance</option>
        </select>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {search.trim() ? `${visible.length} of ${rows.length.toLocaleString()} candidates` : `Top ${visible.length} of ${rows.length.toLocaleString()} candidates`}
      </p>
      <div className="overflow-x-auto">
        <Table density="compact">
          <TableCaption className="sr-only">Award candidates by forecast rank</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-6 text-right sm:w-10">#</TableHead>
              <TableHead>Candidate</TableHead>
              <TableHead className="hidden md:table-cell">Season line</TableHead>
              <TableHead className="text-right">Move</TableHead>
              <TableHead className="hidden text-right sm:table-cell">
                <span className="inline-flex items-center gap-1">Performance <InfoTip text={`Rank by ${metric.toLowerCase()}, a separate measure from the award forecast.`} label="What is the performance rank?" /></span>
              </TableHead>
              {showProbability && <TableHead className="text-right">Win</TableHead>}
              <TableHead className="w-6"><span className="sr-only">Details</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((row) => {
              const expanded = open === row.candidate_id;
              const line = seasonLine(row);
              return (
                <Fragment key={row.candidate_id}>
                  <TableRow onClick={() => setOpen(expanded ? null : row.candidate_id)} className={cn("cursor-pointer", expanded && "bg-muted/40")}>
                    <TableCell className={`${numCell} text-muted-foreground`}>{row.predicted_rank ?? EMPTY}</TableCell>
                    <TableCell className="whitespace-normal">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={`award-${row.candidate_id}`}
                        aria-label={`${expanded ? "Hide" : "Show"} forecast details for ${row.candidate_name}`}
                        onClick={(e) => { e.stopPropagation(); setOpen(expanded ? null : row.candidate_id); }}
                        className="w-full text-left focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {/* An empty URL keeps a coach without a portrait on initials rather than a guessed address. */}
                        <PlayerCell athleteId={row.candidate_id} headshotUrl={row.headshot_url ?? ""} name={row.candidate_name} team={row.team} position={row.position} logo={logos.get(row.team)} />
                      </button>
                      <p className="mt-1 type-meta text-muted-foreground md:hidden">{line}</p>
                    </TableCell>
                    <TableCell className="hidden type-meta text-muted-foreground md:table-cell">{line}</TableCell>
                    <TableCell className={numCell}>{row.rank_change == null ? EMPTY : formatSigned(row.rank_change, 0)}</TableCell>
                    <TableCell className={`hidden sm:table-cell ${numCell}`}>{row.performance_rank == null ? EMPTY : `#${row.performance_rank}`}</TableCell>
                    {showProbability && (
                      <TableCell className={numCell}>{row.win_probability == null ? EMPTY : `${(row.win_probability * 100).toFixed(1)}%`}</TableCell>
                    )}
                    <TableCell><ChevronDown aria-hidden="true" className={cn("size-4 text-muted-foreground transition-transform", expanded && "rotate-180")} /></TableCell>
                  </TableRow>
                  <TableRow id={`award-${row.candidate_id}`} hidden={!expanded} className="hover:bg-transparent">
                    <TableCell colSpan={columns + 1} className="whitespace-normal bg-muted/20 px-3 py-3 sm:px-6">
                      {expanded && <Detail row={row} metric={metric} />}
                    </TableCell>
                  </TableRow>
                </Fragment>
              );
            })}
            {!visible.length && (
              <TableRow><TableCell colSpan={columns + 1} className="py-10 text-center text-muted-foreground">No candidates match your search.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <HowGraded label="How performance ranks work">
        <p>Performance ranks use {metric.toLowerCase()}. Offensive credit splits passing EPA between passer and receiver and excludes noncompetitive drives. It subtracts a positional 25th-percentile baseline and uses a 150-opportunity prior to reduce small-sample outliers. Defensive ranks use a descriptive box-stat index. These are separate measures and do not imply equal value across positions.</p>
      </HowGraded>
    </section>
  );
}
