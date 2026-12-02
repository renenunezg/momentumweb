import { GRADE_ROWS, renderLeadersPoster } from "@/components/share-poster";
import { fetchBattingValueLeaders } from "@/lib/mlb-batting-value";
import { mlbTeamIdentity } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { formatSigned } from "@/lib/utils";

// Drawn on its first request and rebuilt by the batting value publish webhook,
// like the batting value page.
export const dynamic = "force-static";
export const revalidate = 604800;

export async function GET() {
  const { season, minPa, leaders } = await fetchBattingValueLeaders(GRADE_ROWS);
  return renderLeadersPoster({
    league: "MLB",
    title: "MLB Batting Run Value",
    context: season == null ? "" : `Through the ${season} season`,
    footer: `Top ${leaders.length} by runs above an average hitter, pitch by pitch, at ${minPa ?? 0}+ PA`,
    rows: leaders.map((row) => ({
      key: String(row.player_id),
      name: row.player_name,
      sub: `${row.team || "FA"} · ${row.pa.toLocaleString("en-US")} PA`,
      portraitUrl: mlbPlayerHeadshotUrl(row.player_id),
      logo: mlbTeamIdentity(row.team),
      team: row.team || "FA",
      value: formatSigned(row.total, 0),
      strength: null,
    })),
  });
}
