import { GRADE_ROWS, renderLeadersPoster } from "@/components/share-poster";
import { fetchPitchValueLeaders, runsSaved } from "@/lib/mlb-pitch-value";
import { mlbTeamIdentity } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { formatSigned } from "@/lib/utils";

// Drawn on its first request and rebuilt by the pitch value publish webhook,
// like the pitching value page.
export const dynamic = "force-static";
export const revalidate = 604800;

export async function GET() {
  const { season, leaders } = await fetchPitchValueLeaders(GRADE_ROWS);
  return renderLeadersPoster({
    league: "MLB",
    title: "MLB Pitching Run Value",
    context: season == null ? "" : `Through the ${season} season`,
    footer: `Top ${leaders.length} by runs saved against an average pitcher, pitch by pitch`,
    rows: leaders.map((row) => ({
      key: String(row.player_id),
      name: row.player_name,
      sub: `${row.team || "FA"} · ${row.pitches.toLocaleString("en-US")} pitches`,
      portraitUrl: mlbPlayerHeadshotUrl(row.player_id),
      logo: mlbTeamIdentity(row.team),
      team: row.team || "FA",
      value: formatSigned(runsSaved(row), 0),
      strength: null,
    })),
  });
}
