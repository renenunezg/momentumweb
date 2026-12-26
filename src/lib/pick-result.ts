import type { FootballPick } from "./football-picks.ts";
import { pickRegion } from "./pick-pricing.ts";

export type ResultPick = Pick<
  FootballPick,
  "status" | "market" | "side" | "point" | "price" | "stake_units" | "outcome" | "profit_units"
>;

export type PickResult = { outcome: string; units: number | null; provisional: boolean };
type FinalScore = { home_score: number | null; away_score: number | null };

// Each league checks the fixture and final status. Only published grades count in history.
export function pickResult(pick: ResultPick, final: FinalScore | null): PickResult | null {
  if (pick.status !== "recommended") return null;
  if (pick.outcome !== "pending") {
    return { outcome: pick.outcome, units: pick.profit_units, provisional: false };
  }
  if (!final) return null;

  const { home_score: home, away_score: away } = final;
  const { market, side, point, price, stake_units: stake } = pick;
  if (home == null || away == null || !Number.isInteger(home) || !Number.isInteger(away) || home < 0 || away < 0) return null;
  if (price == null || !Number.isFinite(price) || Math.abs(price) < 100) return null;
  if (!Number.isFinite(stake) || stake <= 0) return null;
  if (market !== "h2h" && market !== "spreads" && market !== "totals") return null;
  if (market !== "h2h" && !Number.isFinite(point)) return null;
  if (market === "totals") {
    if (side !== "over" && side !== "under") return null;
  } else if (side !== "home" && side !== "away") return null;

  const score = market === "totals" ? home + away : home - away;
  const outcome = market === "h2h" && score === 0
    ? "void"
    : pickRegion({ market, side, point }, score);
  const winProfit = stake * (price > 0 ? price / 100 : 100 / -price);
  const units = outcome === "win" ? winProfit : outcome === "loss" ? -stake : 0;
  return { outcome, units, provisional: true };
}
