import { GRADE_ROWS, renderForecastPoster } from "@/components/share-poster";
import { fetchHeismanTracker, fetchTeams } from "@/lib/cfb";
import { heismanStatParts } from "@/lib/heisman-format";
import { cfbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { EMPTY, formatPct } from "@/lib/utils";

// The Heisman board's leaders, drawn on its first request and rebuilt by the
// board publish webhook, like the tracker page.
export const dynamic = "force-static";
export const revalidate = 604800;

export async function GET() {
  const [{ season, board, boardWeek }, teams] = await Promise.all([fetchHeismanTracker(), fetchTeams()]);
  const logoOf = new Map([...teams.values()].map((t) => [t.team, t]));
  // The board is ranked by predicted vote share.
  const leaders = board.slice(0, GRADE_ROWS);
  return renderForecastPoster({
    league: "CFB",
    title: "Heisman Trophy Forecast",
    context: `${season ?? ""} · Through week ${boardWeek ?? EMPTY}`,
    shareLabel: "Predicted vote share",
    footer: `Top ${leaders.length} by predicted share of the Heisman vote`,
    rows: leaders.map((row) => ({
      key: row.athlete_id,
      name: row.athlete_name,
      sub: `${row.team} · ${row.position}`,
      detail: heismanStatParts(row),
      portraitUrl: (size) => cfbPlayerHeadshotUrl(row.athlete_id, size),
      logo: logoOf.get(row.team),
      team: row.team,
      share: row.predicted_share ?? 0,
      value: formatPct(row.predicted_share, 1),
    })),
  });
}
