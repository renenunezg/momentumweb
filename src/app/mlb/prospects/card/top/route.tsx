import { gradeValue, renderLeadersPoster } from "@/components/share-poster";
import { fetchTopProspectLeaders, prospectLeaderSub } from "@/lib/mlb-prospects";
import { mlbTeamIdentity } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { formatNumber } from "@/lib/utils";

// The head of the Top 100, drawn on its first request and rebuilt by the
// prospect publish webhook.
export const dynamic = "force-static";
export const revalidate = 604800;

export async function GET() {
  const leaders = await fetchTopProspectLeaders();
  return renderLeadersPoster({
    league: "MLB",
    title: "MLB Top Prospects",
    context: leaders.length ? `Through the ${leaders[0].season} season` : "",
    footer: `Top ${leaders.length} by peak grade on a 20 to 80 scale; 50 is average`,
    rows: leaders.map((row) => ({
      key: String(row.player_id),
      name: row.player_name ?? String(row.player_id),
      sub: prospectLeaderSub(row, true),
      portraitUrl: mlbPlayerHeadshotUrl(row.player_id),
      logo: mlbTeamIdentity(row.org),
      team: row.org ?? "MLB",
      ...gradeValue(row.peak_grade!, formatNumber(row.peak_grade, 0)),
    })),
  });
}
