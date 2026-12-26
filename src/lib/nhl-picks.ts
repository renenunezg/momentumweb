import { supabaseNhl } from "@/lib/supabase";
import type { NhlPick, NhlPickMetric } from "@/lib/types";
import {
  PICK_PAGE_SIZE,
  pickHistoryMatch,
  type PickFiltersValue,
} from "@/lib/football-picks";
export * from "@/lib/football-picks";
export type { NhlPick, NhlPickMetric };

// Settled predictions on one game date in one market.
export type NhlPickDay = {
  date: string;
  market: "h2h" | "totals";
  picks: number;
  wins: number;
  losses: number;
  pushes: number;
  staked_units: number;
  profit_units: number;
};
// One standard error of the return per unit staked; "all" pools the markets.
export type NhlRoiError = { market: "all" | "h2h" | "totals"; settled: number; roi_se: number | null };
// Settled predictions whose game has a two-sided close on the same market.
export type NhlClosingRecord = {
  market: "h2h" | "totals";
  picks: number;
  beat: number;
  average_value: number | null;
  average_line_move: number | null;
};

// Every recommended prediction under one pick rule, pending included; "all"
// pools the markets. Rows arrive oldest rule first.
export type NhlPickRule = {
  rule: string;
  market: "all" | "h2h" | "totals";
  picks: number;
  wins: number;
  losses: number;
  pushes: number;
  pending: number;
  staked_units: number;
  profit_units: number;
  roi: number | null;
  average_ev: number | null;
  first_decision_at: string;
  last_decision_at: string;
};

// Settled moneyline predictions one pick rule made in one band of the price
// taken, with the wins their own probabilities expected.
export type NhlPickPrice = {
  rule: string;
  ord: number;
  label: string;
  picks: number;
  wins: number;
  losses: number;
  expected_wins: number;
  staked_units: number;
  profit_units: number;
  average_edge: number | null;
};

type Summary = {
  metrics: NhlPickMetric[];
  seasons: number[];
  by_day?: NhlPickDay[];
  roi_error?: NhlRoiError[];
  closing?: NhlClosingRecord[];
  by_rule?: NhlPickRule[];
  by_price?: NhlPickPrice[];
};
type NhlPickHistoryRow = Omit<NhlPick, "pricing_weights">;
// The history table never reads pricing_weights, so it stays behind.
const NHL_HISTORY_COLUMNS =
  "game_id,market,season,game_date,start_date,home_team,away_team,model_version,forecast_as_of,missing_input_count,policy_version,decision_at,published_at,status,reason,selection,side,point,price,provider,provider_key,market_fetched_at,provider_event_id,provider_start_date,provider_last_update,win_probability,push_probability,probability_edge,edge_points,expected_value_per_unit,stake_units,kelly_fraction,minimum_price,home_lambda,away_lambda,model_total,market_total,source_timestamps,data_flags,outcome,home_goals,away_goals,profit_units,graded_at,settlement_reason,result_source_at";

export const NHL_DECISION_COLUMNS =
  "game_id,market,start_date,home_team,away_team,home_lambda,away_lambda,model_total,policy_version,status,reason,selection,side,point,price,provider,provider_key,win_probability,push_probability,probability_edge,edge_points,expected_value_per_unit,stake_units,kelly_fraction,minimum_price,market_total,outcome,profit_units,decision_at,data_flags";

export type NhlDecision = Pick<
  NhlPick,
  | "game_id"
  | "market"
  | "start_date"
  | "home_team"
  | "away_team"
  | "home_lambda"
  | "away_lambda"
  | "model_total"
  | "policy_version"
  | "status"
  | "reason"
  | "selection"
  | "side"
  | "point"
  | "price"
  | "provider"
  | "provider_key"
  | "win_probability"
  | "push_probability"
  | "probability_edge"
  | "edge_points"
  | "expected_value_per_unit"
  | "stake_units"
  | "kelly_fraction"
  | "minimum_price"
  | "market_total"
  | "outcome"
  | "profit_units"
  | "decision_at"
  | "data_flags"
>;

function args(filters: PickFiltersValue) {
  return {
    p_season: filters.season ?? undefined,
    p_market: filters.market,
    p_from: filters.from ?? undefined,
  };
}

export async function fetchNhlPickSummary(filters: PickFiltersValue) {
  const { data, error } = await supabaseNhl.rpc(
    "recommendation_dashboard",
    args(filters),
    { get: true },
  );
  const result = data as Summary | null;
  return {
    metrics: result?.metrics ?? [],
    seasons: result?.seasons ?? [],
    byDay: result?.by_day ?? [],
    roiError: result?.roi_error ?? [],
    closing: result?.closing ?? [],
    byRule: result?.by_rule ?? [],
    byPrice: result?.by_price ?? [],
    latestSeason: result?.seasons?.[0] ?? new Date().getUTCFullYear(),
    unavailable: Boolean(error),
  };
}

export async function fetchNhlPickHistory(
  filters: PickFiltersValue,
  page: number,
) {
  let query = supabaseNhl
    .from("recommendations")
    .select(NHL_HISTORY_COLUMNS)
    .match(pickHistoryMatch(filters))
    // A No Play decision has nothing to grade, so the history lists only the
    // predictions; the Performance page still counts the No Plays.
    .eq("status", "recommended")
    .order("decision_at", { ascending: false })
    .order("game_id", { ascending: true })
    .order("market", { ascending: true })
    .range((page - 1) * PICK_PAGE_SIZE, page * PICK_PAGE_SIZE - 1);
  if (filters.from) query = query.gte("decision_at", filters.from);
  const [summary, { data, error }] = await Promise.all([
    fetchNhlPickSummary(filters),
    query,
  ]);
  return {
    ...summary,
    rows: (data ?? []) as NhlPickHistoryRow[],
    unavailable: summary.unavailable || Boolean(error),
  };
}

// Decisions for the games starting inside a window, newest decision first
// within a game so a replaced No Play reads correctly.
export async function fetchNhlDecisions(
  from: string,
  to: string,
): Promise<{ decisions: NhlDecision[]; unavailable: boolean }> {
  const { data, error } = await supabaseNhl
    .from("recommendations")
    .select(NHL_DECISION_COLUMNS)
    .gte("start_date", from)
    .lt("start_date", to)
    .order("start_date", { ascending: true })
    .order("game_id", { ascending: true })
    .order("market", { ascending: true });
  if (error) {
    console.error("nhl decisions fetch failed:", error.message);
    return { decisions: [], unavailable: true };
  }
  return { decisions: (data ?? []) as NhlDecision[], unavailable: false };
}
