import { GRADE_ROWS, renderLeadersPoster } from "@/components/share-poster";
import { fetchHeismanTracker, fetchTeams } from "@/lib/cfb";
import { heismanStatLine } from "@/lib/heisman-format";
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
  return renderLeadersPoster({
    league: "CFB",
    title: "Heisman Trophy Forecast",
    context: `${season ?? ""} · Through week ${boardWeek ?? EMPTY}`,
    footer: `Top ${leaders.length} by predicted share of the Heisman vote`,
    rows: leaders.map((row) => ({
      key: row.athlete_id,
      name: row.athlete_name,
      // The first two parts of the season line, so a long one stays on one row.
      sub: [`${row.team} · ${row.position}`, ...heismanStatLine(row).split(" · ").slice(0, 2)].filter((part) => part !== EMPTY).join(" · "),
      portraitUrl: cfbPlayerHeadshotUrl(row.athlete_id, 160),
      logo: logoOf.get(row.team),
      team: row.team,
      value: formatPct(row.predicted_share, 1),
      strength: null,
    })),
  });
}
