import { GRADE_ROWS, renderLeadersPoster } from "@/components/share-poster";
import { fetchXwarLeaders } from "@/lib/mlb-xwar";
import { mlbTeamIdentity } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";

// Drawn on its first request and rebuilt by the xWAR publish webhook, like the
// xWAR page.
export const dynamic = "force-static";
export const revalidate = 604800;

export async function GET() {
  const { season, minBalls, leaders } = await fetchXwarLeaders(GRADE_ROWS);
  return renderLeadersPoster({
    league: "MLB",
    title: "MLB xWAR",
    context: season == null ? "" : `Hitters, ${season} season`,
    footer: `Top ${leaders.length} by WAR with the luck on contact taken out, hitters with ${minBalls ?? 0}+ balls in play`,
    rows: leaders.map((row) => ({
      key: String(row.player_id),
      name: row.player_name,
      sub: `${row.team || "FA"} · ${row.war.toFixed(1)} fWAR`,
      portraitUrl: mlbPlayerHeadshotUrl(row.player_id),
      logo: mlbTeamIdentity(row.team),
      team: row.team || "FA",
      value: row.xwar.toFixed(1),
      strength: null,
    })),
  });
}
