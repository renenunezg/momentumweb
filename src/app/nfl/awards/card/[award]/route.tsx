import { GRADE_ROWS, NOT_FOUND, renderLeadersPoster } from "@/components/share-poster";
import { fetchGradeTeams } from "@/lib/nfl";
import { fetchAwards } from "@/lib/nfl-awards";
import { seasonLine } from "@/lib/nfl-awards-format";
import { AWARDS, type AwardKey } from "@/lib/nfl-awards-types";
import { EMPTY } from "@/lib/utils";

// One image per award, drawn on its first request and rebuilt by the award
// board publish webhook, like the awards page.
export const dynamic = "force-static";
export const revalidate = 604800;
export const generateStaticParams = () => [];

export async function GET(_request: Request, { params }: { params: Promise<{ award: string }> }) {
  const { award: slug } = await params;
  const award = (Object.keys(AWARDS) as AwardKey[]).find((key) => key.toLowerCase() === slug.toLowerCase());
  if (!award) return NOT_FOUND();
  const [{ meta, board, unavailable }, teams] = await Promise.all([fetchAwards(award), fetchGradeTeams()]);
  // A failed read throws so the last good image stays up.
  if (unavailable) throw new Error("NFL awards unavailable");
  if (!meta || meta.status !== "ready") return NOT_FOUND();
  const logoOf = new Map(teams.map((t) => [t.team, t]));
  const leaders = board.filter((row) => row.predicted_rank != null).slice(0, GRADE_ROWS);
  const publishable = meta.validation.probabilities_publishable;
  return renderLeadersPoster({
    league: "NFL",
    title: `NFL ${AWARDS[award]}`,
    context: `${meta.season} · Through week ${meta.week}`,
    footer: publishable
      ? `Top ${leaders.length} by the award forecast, with each one's chance of winning`
      : `Top ${leaders.length} by the award forecast; win chances withheld until validated`,
    rows: leaders.map((row) => ({
      key: row.candidate_id,
      name: row.candidate_name,
      // The first two parts of the season line, so a long one stays on one row.
      sub: [`${row.team} · ${row.position}`, ...seasonLine(row).split(" · ").slice(0, 2)].filter((part) => part !== EMPTY).join(" · "),
      portraitUrl: row.headshot_url,
      logo: logoOf.get(row.team),
      team: row.team,
      value: publishable && row.win_probability != null ? `${(row.win_probability * 100).toFixed(1)}%` : null,
      strength: null,
    })),
  });
}
