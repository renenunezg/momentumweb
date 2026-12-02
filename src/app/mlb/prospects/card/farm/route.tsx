import { renderLeadersPoster } from "@/components/share-poster";
import { fetchFarmSystemLeaders } from "@/lib/mlb-prospects";
import { mlbTeamIdentity } from "@/lib/mlb-teams";
import { formatMillions } from "@/lib/player-values";
import { formatNumber } from "@/lib/utils";

// The ten best farm systems, drawn on first request and rebuilt by the
// prospect publish webhook through the view's base table.
export const dynamic = "force-static";
export const revalidate = 604800;

export async function GET() {
  const farms = await fetchFarmSystemLeaders();
  return renderLeadersPoster({
    league: "MLB",
    title: "MLB Farm Systems",
    context: farms.length && farms[0].season != null ? `Through the ${farms[0].season} season` : "",
    footer: `Top ${farms.length} organizations by the trade value of their 30 most valuable prospects`,
    rows: farms.map((row) => ({
      key: row.org ?? String(row.farm_rank),
      name: row.org ?? "",
      sub: [
        row.best_player_name ? `Best: ${row.best_player_name}${row.best_position_group ? ` (${row.best_position_group})` : ""}` : null,
        row.grade_50_plus != null ? `${formatNumber(row.grade_50_plus, 0)} graded 50+` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      portraitUrl: null,
      logo: mlbTeamIdentity(row.org),
      team: row.org ?? "",
      value: formatMillions(row.top30_value_musd),
      strength: null,
    })),
  });
}
