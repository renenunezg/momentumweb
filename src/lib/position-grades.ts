// The player grades page's data model, shared by college football, the NFL
// and the NHL. Each sport's lib reads its own position_traits table and maps the rows
// through these helpers, so the page and its card component never know which
// schema they are rendering.

import { footballStatsLine, type FootballStatsLine } from "./football-season-stats.ts";
import { POSITION_ORDER, isUnitRow, type PositionGroup } from "./position-traits.ts";
import { buildTeamRosters, type RosterPlayer, type TeamRoster } from "./team-rosters.ts";
import { EMPTY } from "./utils.ts";

// The columns every position_traits table carries. The CFB table also has a
// team_id and the NFL and NHL tables a headshot_url; neither is needed here
// beyond the optional headshot.
export interface PositionTraitRow {
  season: number;
  week: number;
  as_of: string;
  model_version: string;
  athlete_id: string;
  athlete_name: string | null;
  headshot_url?: string | null;
  team: string | null;
  position_group: string;
  games: number | null;
  trait: string;
  value: number | null;
  percentile: number | null;
  kind: string | null;
  in_grade: boolean;
  uncertainty: number | null;
  reliability?: number | null;
  points_above_replacement: number | null;
}

// Identity and publication metadata belong to the player and page, not every
// trait in the cached browser payload. Keep every field the cards and comparison use.
export type GradedPlayerTrait = Pick<PositionTraitRow,
  "trait" | "value" | "percentile" | "kind" | "in_grade" | "reliability"
>;

export interface GradedPlayer {
  athleteId: string;
  name: string;
  team: string;
  headshotUrl: string | null;
  games: number | null;
  grade: number | null;
  gradePercentile: number | null;
  uncertainty: number | null;
  // The fitted forecast behind a rated position's grade, in its own units
  // (EPA per dropback for a passer, EPA over a replacement back per game for a
  // back), with the out-of-sample range of outcomes.
  rating: number | null;
  ratingRange: number | null;
  war: number | null;
  warPercentile: number | null;
  pointsAboveReplacement: number | null;
  // NFL only: points the team model's line gives up if he is ruled out of
  // the next game, as its absence layer prices it.
  spreadValue: number | null;
  // NFL only: worth of his projected wins over the rest of his contract, and
  // that worth less the cash an acquiring team would owe, in millions of
  // current cap dollars, each with the half-width of its range.
  playerValue: number | null;
  playerValueRange: number | null;
  contractSurplus: number | null;
  contractSurplusRange: number | null;
  // CFB only: one season of revenue share it would take to land him, in
  // millions, with the half-width of its range and whether his portal rating
  // or only his production set it; for quarterbacks the worth of his
  // projected wins at the same prices and worth less price.
  // CFB only: his rank among prospects at his board position (QB, EDGE, CB, ...)
  // on the next NFL draft's scouting big board, which the grade does not read,
  // attached by the CFB loader; null off the board.
  scoutRank: number | null;
  scoutPosition: string | null;
  // CFB only: adjusted EPA per credited play (ball carriers and receivers), and
  // adjusted EPA per game over his last three games less his season mean, each
  // with its percentile at the position.
  efficiency: number | null;
  efficiencyPercentile: number | null;
  form: number | null;
  nilPrice: number | null;
  nilPriceRange: number | null;
  nilPriceSource: "portal" | "production" | null;
  nilWorth: number | null;
  nilSurplus: number | null;
  traits: GradedPlayerTrait[];
  seasonStats: FootballStatsLine | null;
}

// A row of the sport's player_season_stats, read for the same ids as the traits.
export interface PlayerSeasonStatsRow {
  athlete_id: string;
  season: number;
  week: number;
  position_group: string;
  stats: unknown;
}

export const STATS_COLUMNS = "athlete_id, season, week, position_group, stats";

// A team's logos keyed by the same team string the trait rows carry: the
// school in college football, the franchise abbreviation in the NFL.
export interface GradeTeam {
  team: string;
  logo_light: string | null;
  logo_dark: string | null;
}

// One row per graded player for search and filters. `group` is the filter
// the page offers beside position: the conference in college football, the
// division in the NFL.
export interface PlayerIndexRow {
  athleteId: string;
  name: string;
  team: string;
  headshotUrl: string | null;
  group: string | null;
  positionGroup: string;
  games: number | null;
  grade: number | null;
  percentile: number | null;
}

export interface PositionGrades {
  season: number | null;
  week: number | null;
  asOf: string | null;
  modelVersion: string | null;
  index: PlayerIndexRow[];
  details: Record<string, GradedPlayer>;
}

export const EMPTY_GRADES: PositionGrades = {
  season: null,
  week: null,
  asOf: null,
  modelVersion: null,
  index: [],
  details: {},
};

// The grades page lists this many players at a time, and the server fetches
// full rows for that many at the position the page opens on. The rest load on
// demand through the
// sport's player-traits API route, one request covering a listed page plus the
// two compared players.
export const GRADE_ROWS = 40;
export const MAX_TRAIT_IDS = GRADE_ROWS + 2;
export const ID_CHUNK = 50;
export const PAGE = 1000;
export const INDEX_COLUMNS =
  "athlete_id, athlete_name, headshot_url, team, position_group, games, value, percentile";

export type IndexRow = Pick<
  PositionTraitRow,
  "athlete_id" | "athlete_name" | "headshot_url" | "team" | "position_group" | "games" | "value" | "percentile"
>;

// PostgREST returns at most PAGE rows per request and drops the rest without
// an error, so a read whose rows can exceed that pages until a short page.
// The read must order by a unique key so pages neither overlap nor skip rows.
export async function readAllPages<T>(
  read: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await read(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < PAGE) return rows;
  }
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

// Rows the card shows as headlines rather than in the trait list.
const HEADLINE_ROWS = new Set([
  "grade", "war", "rating", "spread_value", "player_value", "contract_surplus", "nil_price", "nil_worth", "nil_surplus",
  "efficiency", "form",
]);

// Traits the card never shows. QB receiver independence carries a fitted grade
// weight of 0.00002 and is blank for most passers, so its GRADE tag misled.
const HIDDEN_TRAITS = new Set(["qb.receiver_independence"]);

// Players and the OL unit rows of one position, as the page's card model,
// built from every row of those athletes for the season, with each one's stat
// line. A player without a stats row simply has no stat block.
export function buildGradedPlayers(rows: PositionTraitRow[], statRows: PlayerSeasonStatsRow[]): Record<string, GradedPlayer> {
  const statsOf = new Map(statRows.map((row) => [row.athlete_id, footballStatsLine(row)]));
  const byAthlete = new Map<string, PositionTraitRow[]>();
  for (const row of rows) {
    const list = byAthlete.get(row.athlete_id) ?? [];
    list.push(row);
    byAthlete.set(row.athlete_id, list);
  }
  const out: Record<string, GradedPlayer> = {};
  for (const [athleteId, list] of byAthlete) {
    const grade = list.find((r) => r.trait === "grade") ?? null;
    const rating = list.find((r) => r.trait === "rating") ?? null;
    const war = list.find((r) => r.trait === "war") ?? null;
    const spread = list.find((r) => r.trait === "spread_value") ?? null;
    const worth = list.find((r) => r.trait === "player_value") ?? null;
    const surplus = list.find((r) => r.trait === "contract_surplus") ?? null;
    const nilPrice = list.find((r) => r.trait === "nil_price") ?? null;
    const nilWorth = list.find((r) => r.trait === "nil_worth") ?? null;
    const nilSurplus = list.find((r) => r.trait === "nil_surplus") ?? null;
    const efficiency = list.find((r) => r.trait === "efficiency") ?? null;
    const form = list.find((r) => r.trait === "form") ?? null;
    const first = grade ?? list[0];
    out[athleteId] = {
      athleteId,
      name: first.athlete_name ?? athleteId,
      team: first.team ?? "",
      headshotUrl: first.headshot_url ?? null,
      games: first.games,
      grade: grade?.value ?? null,
      gradePercentile: grade?.percentile ?? null,
      uncertainty: grade?.uncertainty ?? null,
      rating: rating?.value ?? null,
      ratingRange: rating?.uncertainty ?? null,
      war: war?.value ?? null,
      warPercentile: war?.percentile ?? null,
      pointsAboveReplacement: war?.points_above_replacement ?? null,
      spreadValue: spread?.value ?? null,
      playerValue: worth?.value ?? null,
      playerValueRange: worth?.uncertainty ?? null,
      contractSurplus: surplus?.value ?? null,
      contractSurplusRange: surplus?.uncertainty ?? null,
      scoutRank: null,
      scoutPosition: null,
      efficiency: efficiency?.value ?? null,
      efficiencyPercentile: efficiency?.percentile ?? null,
      form: form?.value ?? null,
      nilPrice: nilPrice?.value ?? null,
      nilPriceRange: nilPrice?.uncertainty ?? null,
      nilPriceSource: nilPrice == null ? null : nilPrice.kind === "portal_rating" ? "portal" : "production",
      nilWorth: nilWorth?.value ?? null,
      nilSurplus: nilSurplus?.value ?? null,
      traits: list
        .filter((r) => !HEADLINE_ROWS.has(r.trait) && !HIDDEN_TRAITS.has(r.trait))
        .sort((a, b) => Number(b.in_grade) - Number(a.in_grade) || a.trait.localeCompare(b.trait))
        .map(({ trait, value, percentile, kind, in_grade, reliability }) => ({
          trait, value, percentile, kind, in_grade, reliability,
        })),
      seasonStats: statsOf.get(athleteId) ?? null,
    };
  }
  return out;
}

export function toIndexRow(row: IndexRow, group: string | null): PlayerIndexRow {
  return {
    athleteId: row.athlete_id,
    name: row.athlete_name ?? row.athlete_id,
    team: row.team ?? "",
    headshotUrl: row.headshot_url ?? null,
    group,
    positionGroup: row.position_group,
    games: row.games,
    grade: row.value,
    percentile: row.percentile,
  };
}

// Position ranks use the precision shipped to the Player Grades page.
export function indexGrade(value: number | null) {
  return value == null ? null : Math.round(value * 100) / 100;
}

// The position the page opens on: the first in display order that has a graded
// player. The server sends full rows for this position only, so the page must
// open on the same one.
export function defaultPosition(index: PlayerIndexRow[]): PositionGroup {
  return POSITION_ORDER.find((key) => index.some((row) => row.positionGroup === key)) ?? "QB";
}

// Best grade first, ties by percentile, which separates players the 20 to 80
// scale caps at the same grade. The ids of the top of the opening position are
// the players whose full rows the page renders on the server.
export function rankIndex(index: PlayerIndexRow[]): { index: PlayerIndexRow[]; topIds: string[] } {
  const sorted = [...index].sort(
    (a, b) => (b.grade ?? -Infinity) - (a.grade ?? -Infinity) || (b.percentile ?? -1) - (a.percentile ?? -1)
  );
  const opening = defaultPosition(sorted);
  const topIds = sorted
    .filter((row) => row.positionGroup === opening)
    .slice(0, GRADE_ROWS)
    .map((row) => row.athleteId);
  // The index ships every graded player to the browser, which shows a grade to
  // one decimal and a whole percentile; two decimals keep a grade just under
  // 80 from rounding onto the cap.
  const shipped = sorted.map((row) => ({
    ...row,
    grade: indexGrade(row.grade),
    percentile: row.percentile == null ? null : Math.round(row.percentile),
  }));
  return { index: shipped, topIds };
}

// The grade scale stops at 20 and 80, so a grade at either end reads as at or
// beyond it.
export function formatGrade(grade: number | null | undefined): string {
  if (grade == null) return EMPTY;
  if (grade >= 80) return "80+";
  if (grade <= 20) return "≤20";
  return grade.toFixed(1);
}

// The By team rosters of a sport on this page model: every graded player (and
// football OL unit), plus, where the sport publishes WAR, players with WAR but
// no grade (kickers, players short of a grade's snap minimum), so a team's WAR
// counts everyone the model credited. Without WAR, teams rank by average grade.
export function teamRostersFromGrades(index: PlayerIndexRow[], warRows: IndexRow[] | null): TeamRoster[] {
  const groupOf = new Map(index.map((row) => [row.team, row.group] as const));
  return buildTeamRosters(rosterPlayers(index, warRows ?? []), {
    positionOrder: POSITION_ORDER,
    rankBy: warRows ? "war" : "grade",
    groupOf: (team) => groupOf.get(team) ?? null,
  });
}

function rosterPlayers(index: PlayerIndexRow[], warRows: IndexRow[]): RosterPlayer[] {
  const warOf = new Map(warRows.map((row) => [row.athlete_id, row.value] as const));
  const graded = new Set(index.map((row) => row.athleteId));
  const fromGrades = index.map((row): RosterPlayer => ({
    id: row.athleteId,
    name: isUnitRow(row.athleteId) ? "Offensive line" : row.name,
    team: row.team,
    position: row.positionGroup,
    headshotUrl: row.headshotUrl,
    grade: row.grade,
    war: roundWar(warOf.get(row.athleteId)),
    unit: isUnitRow(row.athleteId) || undefined,
  }));
  const warOnly = warRows
    .filter((row) => !graded.has(row.athlete_id))
    .map((row): RosterPlayer => ({
      id: row.athlete_id,
      name: row.athlete_name ?? row.athlete_id,
      team: row.team ?? "",
      position: row.position_group,
      headshotUrl: row.headshot_url ?? null,
      grade: null,
      war: roundWar(row.value),
    }));
  return [...fromGrades, ...warOnly];
}

// The page shows a player's WAR to two decimals; three keep the team sums honest.
function roundWar(war: number | null | undefined): number | null {
  return war == null ? null : Math.round(war * 1000) / 1000;
}
