import type { Quarterback } from "@/lib/football-units";
import { rankByPosition } from "@/lib/player-card";
import { indexGrade } from "@/lib/position-grades";
import { supabaseCfb, supabaseNfl } from "@/lib/supabase";

// Player Grades publishes the last completed week, which can lag the team forecast.
// Only the starter has a QB spread value, but every graded QB counts for rank.
export async function fetchQuarterbacks(sport: "cfb" | "nfl", season: number, week: number) {
  const fields = "athlete_id,athlete_name,week,trait,value";
  const query = sport === "cfb"
    ? supabaseCfb.from("position_traits").select(`${fields},team_key:team_id`)
    : supabaseNfl.from("position_traits").select(`${fields},team_key:team`);
  const { data, error } = await query.eq("season", season).lte("week", week)
    .eq("position_group", "QB").in("trait", ["grade", "spread_value"]);
  if (error) throw error;

  const latest = Math.max(...data.map(row => row.week));
  const rows = data.filter(row => row.week === latest);
  const ranks = rankByPosition(rows.filter(row => row.trait === "grade").map(row => ({
    athleteId: row.athlete_id, positionGroup: "QB", grade: indexGrade(row.value),
  })));
  const starters = new Map<string | number, Quarterback>();
  for (const row of rows) {
    if (row.trait !== "spread_value" || row.team_key == null || row.value == null) continue;
    starters.set(row.team_key, {
      name: row.athlete_name,
      spreadValue: row.value,
      rank: ranks.get(row.athlete_id)?.rank ?? null,
      week: row.week,
    });
  }
  return starters;
}
