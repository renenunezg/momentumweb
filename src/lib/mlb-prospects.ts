import { supabase, supabaseMlbCached } from "@/lib/supabase";
import type { Tables } from "@/lib/database-schema";
import { seasonStatsLine, type SeasonStatsLine } from "@/lib/season-stats";
import { MLB_POSITION_ORDER } from "@/lib/player-values";
import { PROSPECT_PAGE, levelLabel, prospectSearchRegex, rolePositions, type ProspectFilters, type ProspectSort } from "@/lib/prospect-values";
import { formatNumber, formatSigned } from "@/lib/utils";

// The prospect table, written weekly by mlbmodel: about 8,500 rows, so neither
// the page nor the browser ever holds all of it. Every read is one filtered,
// ordered page of forty with the card columns included, so opening a card
// costs no second request.

type ProspectValueRow = Tables<"mlb", "prospect_values">;

export type TipInput = [input: string, contribution: number];

export interface ProspectRow
  extends Omit<ProspectValueRow, "tip" | "trait_grades" | "trait_pcts" | "as_of" | "model_version" | "org_id" | "updated_at" | "headshot_url"> {
  tip: TipInput[];
  trait_grades: (number | null)[];
  trait_pcts: (number | null)[];
  season_stats: SeasonStatsLine | null;
}

export interface ProspectPage {
  rows: ProspectRow[];
  // Counted on the first page only; later pages extend a list whose size is known.
  total: number | null;
}

export type ProspectLeader = Pick<ProspectRow, "player_id" | "player_name" | "org" | "position_group" | "trade_value_musd">;

export interface ProspectSummary {
  updatedAt: string | null;
  season: number | null;
  // The most valuable prospect at each position, in MLB_POSITION_ORDER.
  leaders: ProspectLeader[];
}

const TRAIT_COUNT = 9;

const COLUMNS =
  "player_id, player_name, org, team, team_id, level, position_group, age, bats, throws, season, draft_year, draft_round, draft_pick, signing_bonus_musd, acquired, peak_grade, peak_grade_low, peak_grade_high, peak_grade_percentile, grade_reason, p_regular, p_mlb, eta_season, trade_value_musd, trade_value_low, trade_value_high, market_value_musd, expected_control_war, peak_war, risk, on_40_man, mlb_ab_or_ip, service_days, season_sample, sample, tracked_share, trait_grades, trait_pcts, tip, form";

type OrderColumn = "trade_value_musd" | "peak_grade" | "p_regular" | "eta_season";

// Spec order: value, then grade, chance of a regular, and ETA. The leading
// column follows the chosen sort; sample and id keep ungraded rows (all nulls)
// in a stable, meaningful order so offsets never skip or repeat a row.
const ORDER: Record<ProspectSort, OrderColumn[]> = {
  value: ["trade_value_musd", "peak_grade", "p_regular", "eta_season"],
  grade: ["peak_grade", "trade_value_musd", "p_regular", "eta_season"],
  regular: ["p_regular", "trade_value_musd", "peak_grade", "eta_season"],
  eta: ["eta_season", "trade_value_musd", "peak_grade", "p_regular"],
};

function tipInputs(tip: unknown): TipInput[] {
  if (!Array.isArray(tip)) return [];
  return tip.filter(
    (pair): pair is TipInput =>
      Array.isArray(pair) && pair.length === 2 && typeof pair[0] === "string" && typeof pair[1] === "number" && Number.isFinite(pair[1])
  );
}

// A trait list is empty for an ungraded row or one entry per trait; any other
// length is a contract break, shown as missing traits rather than mislabeled ones.
function traitList(values: (number | null)[] | null): (number | null)[] {
  return Array.isArray(values) && values.length === TRAIT_COUNT ? values : [];
}

function toRow(row: Record<string, unknown>): ProspectRow {
  const raw = row as unknown as ProspectValueRow;
  return {
    ...(raw as unknown as ProspectRow),
    tip: tipInputs(raw.tip),
    trait_grades: traitList(raw.trait_grades as (number | null)[]),
    trait_pcts: traitList(raw.trait_pcts as (number | null)[]),
    season_stats: null,
  };
}

// The page's season lines, one keyed read; a prospect without a line this season has no stats block.
async function attachSeasonStats(rows: ProspectRow[]): Promise<void> {
  if (rows.length === 0) return;
  const res = await supabase
    .from("player_season_stats")
    .select("player_id, season, levels, stats")
    .eq("pool", "prospect")
    .in("player_id", rows.map((row) => row.player_id))
    .limit(rows.length)
    .abortSignal(AbortSignal.timeout(10_000));
  if (res.error) throw new Error(`Prospect season stats read failed: ${res.error.message}`);
  const byId = new Map((res.data ?? []).map((row) => [row.player_id, seasonStatsLine(row)]));
  for (const row of rows) row.season_stats = byId.get(row.player_id) ?? null;
}

export async function fetchProspectPage(filters: ProspectFilters, offset: number): Promise<ProspectPage> {
  let query = supabase
    .from("prospect_values")
    .select(COLUMNS, offset === 0 ? { count: "exact" } : undefined);
  if (filters.role) query = query.in("position_group", rolePositions(filters.role));
  if (filters.org) query = query.eq("org", filters.org);
  if (filters.level) query = query.eq("level", filters.level);
  if (filters.position) query = query.eq("position_group", filters.position);
  if (filters.gradedOnly) query = query.not("peak_grade", "is", null);
  // A regex scan of under ten thousand short names, so no index is needed.
  if (filters.search) query = query.filter("player_name", "imatch", prospectSearchRegex(filters.search));
  for (const column of ORDER[filters.sort]) {
    query = query.order(column, { ascending: column === "eta_season", nullsFirst: false });
  }
  const res = await query
    .order("sample", { ascending: false, nullsFirst: false })
    .order("player_id", { ascending: true })
    .range(offset, offset + PROSPECT_PAGE - 1)
    .abortSignal(AbortSignal.timeout(10_000));
  // Callers turn a failed read into a kept ISR page or an uncached 503.
  if (res.error) throw new Error(`Prospect read failed: ${res.error.message}`);
  const rows = (res.data ?? []).map((row) => toRow(row as Record<string, unknown>));
  await attachSeasonStats(rows);
  return {
    rows,
    total: offset === 0 ? (res.count ?? null) : null,
  };
}

const TOP_PROSPECTS = 100;

// The hundred best prospects, batters and pitchers together, by peak grade
// with trade value breaking ties; ungraded rows never qualify.
export async function fetchTopProspects(): Promise<ProspectRow[]> {
  const res = await supabase
    .from("prospect_values")
    .select(COLUMNS)
    .not("peak_grade", "is", null)
    .order("peak_grade", { ascending: false })
    .order("trade_value_musd", { ascending: false, nullsFirst: false })
    .order("player_id", { ascending: true })
    .limit(TOP_PROSPECTS)
    .abortSignal(AbortSignal.timeout(10_000));
  if (res.error) throw new Error(`Top prospects read failed: ${res.error.message}`);
  const rows = (res.data ?? []).map((row) => toRow(row as Record<string, unknown>));
  await attachSeasonStats(rows);
  return rows;
}

// The ten rows of a downloadable top 10, through the tagged client so the
// weekly prospect publish redraws the image.
const LEADER_COLUMNS = "player_id, player_name, org, level, position_group, age, season, peak_grade, trade_value_musd, form";
export type ProspectLeaderRow = Pick<
  ProspectValueRow,
  "player_id" | "player_name" | "org" | "level" | "position_group" | "age" | "season" | "peak_grade" | "trade_value_musd" | "form"
>;
const IMAGE_ROWS = 10;

// The line under a prospect's name in a downloadable top 10: organization,
// level, age, his position when the list mixes positions, and form when he has it.
export function prospectLeaderSub(
  row: { org: string | null; level: string | null; age: number | null; position_group: string; form: number | null },
  withPosition = false,
): string {
  return [
    row.org,
    withPosition ? row.position_group : null,
    levelLabel(row.level),
    row.age == null ? null : `Age ${formatNumber(row.age, 1)}`,
    row.form == null ? null : `Form ${formatSigned(row.form, 1)}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

// The most valuable prospects at one position, the list's default order.
export async function fetchProspectValueLeaders(position: string): Promise<ProspectLeaderRow[]> {
  const res = await supabaseMlbCached
    .from("prospect_values")
    .select(LEADER_COLUMNS)
    .eq("position_group", position)
    .not("trade_value_musd", "is", null)
    .order("trade_value_musd", { ascending: false })
    .order("player_id", { ascending: true })
    .limit(IMAGE_ROWS);
  if (res.error) throw new Error(`Prospect leaders read failed: ${res.error.message}`);
  return res.data ?? [];
}

// The head of the Top 100: peak grade, trade value breaking ties.
export async function fetchTopProspectLeaders(): Promise<ProspectLeaderRow[]> {
  const res = await supabaseMlbCached
    .from("prospect_values")
    .select(LEADER_COLUMNS)
    .not("peak_grade", "is", null)
    .order("peak_grade", { ascending: false })
    .order("trade_value_musd", { ascending: false, nullsFirst: false })
    .order("player_id", { ascending: true })
    .limit(IMAGE_ROWS);
  if (res.error) throw new Error(`Top prospect leaders read failed: ${res.error.message}`);
  return res.data ?? [];
}

export type FarmSystemRow = Tables<"mlb", "farm_systems">;

// The ten best farm systems, through the tagged client like the prospect top 10s.
export async function fetchFarmSystemLeaders(): Promise<FarmSystemRow[]> {
  const res = await supabaseMlbCached
    .from("farm_systems")
    .select("*")
    .not("farm_rank", "is", null)
    .order("farm_rank", { ascending: true })
    .limit(IMAGE_ROWS);
  if (res.error) throw new Error(`Farm system leaders read failed: ${res.error.message}`);
  return res.data ?? [];
}

// Thirty rows, one per organization, ranked by mlbmodel's farm_systems view
// over the same prospect table.
export async function fetchFarmSystems(): Promise<FarmSystemRow[]> {
  const res = await supabase
    .from("farm_systems")
    .select("*")
    .order("farm_rank", { ascending: true })
    .order("org", { ascending: true })
    .limit(40)
    .abortSignal(AbortSignal.timeout(10_000));
  if (res.error) throw new Error(`Farm systems read failed: ${res.error.message}`);
  return res.data ?? [];
}

// One keyed read per position: the table's single most valuable row there.
export async function fetchProspectSummary(): Promise<ProspectSummary> {
  const signal = AbortSignal.timeout(10_000);
  const results = await Promise.all(
    MLB_POSITION_ORDER.map((position) =>
      supabase
        .from("prospect_values")
        .select("player_id, player_name, org, position_group, trade_value_musd, season, updated_at")
        .eq("position_group", position)
        .not("trade_value_musd", "is", null)
        .order("trade_value_musd", { ascending: false })
        .limit(1)
        .abortSignal(signal)
    )
  );
  const failed = results.find((res) => res.error);
  if (failed?.error) throw new Error(`Prospect leaders read failed: ${failed.error.message}`);
  const rows = results.flatMap((res) => res.data ?? []);
  return {
    updatedAt: rows[0]?.updated_at ?? null,
    season: rows[0]?.season ?? null,
    leaders: rows.map((row) => ({
      player_id: row.player_id,
      player_name: row.player_name,
      org: row.org,
      position_group: row.position_group,
      trade_value_musd: row.trade_value_musd,
    })),
  };
}
