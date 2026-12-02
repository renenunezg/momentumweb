import { chance } from "@/components/award-races";
import { GRADE_ROWS, NOT_FOUND, renderLeadersPoster } from "@/components/share-poster";
import { fetchAwards } from "@/lib/mlb-awards.server";
import { mlbTeamCodeByName, mlbTeamIdentity } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { EMPTY } from "@/lib/utils";

// One image per ballot race and league, drawn on its first request and
// rebuilt by the award board publish webhook, like the awards page.
export const dynamic = "force-static";
export const revalidate = 604800;
export const generateStaticParams = () => [];

// The page's race ids; the Gold Gloves have their own field view.
const RACES: Record<string, { award: string; title: string }> = {
  mvp: { award: "MVP", title: "Most Valuable Player" },
  "cy-young": { award: "CY", title: "Cy Young" },
  rookie: { award: "ROY", title: "Rookie of the Year" },
  reliever: { award: "RP", title: "Reliever of the Year" },
};

export async function GET(_request: Request, { params }: { params: Promise<{ award: string; league: string }> }) {
  const { award: id, league: slug } = await params;
  const race = RACES[id.toLowerCase()];
  const league = slug.toUpperCase();
  if (!race || (league !== "AL" && league !== "NL")) return NOT_FOUND();
  const { season, rows } = await fetchAwards();
  const leaders = rows
    .filter((row) => row.award === race.award && row.league === league && row.position === "" && row.rank != null)
    .slice(0, GRADE_ROWS);
  if (season == null) return NOT_FOUND();
  // A race prints its chance of winning where the model publishes one, else
  // its forecast share of ballot points, as the page's columns do.
  const withChance = leaders.some((row) => row.win_probability != null);
  const withVote = leaders.some((row) => row.vote_share != null);
  return renderLeadersPoster({
    league: "MLB",
    title: `${league} ${race.title}`,
    context: `${season} season forecast`,
    footer: withChance
      ? `Top ${leaders.length} by the award forecast, with each one's chance of winning`
      : withVote
        ? `Top ${leaders.length} by the award forecast, with each one's share of ballot points`
        : `Top ${leaders.length} by the award forecast`,
    rows: leaders.map((row) => {
      const code = row.team ? mlbTeamCodeByName(row.team) : undefined;
      return {
        key: String(row.player_id),
        name: row.player_name,
        sub: [code ?? row.team, row.stat_line].filter(Boolean).join(" · "),
        portraitUrl: mlbPlayerHeadshotUrl(row.player_id),
        logo: code ? mlbTeamIdentity(code) : undefined,
        team: code ?? row.team ?? league,
        value: withChance
          ? chance(row.win_probability)
          : withVote
            ? row.vote_share == null ? EMPTY : `${Math.round(row.vote_share * 100)}%`
            : null,
        strength: null,
      };
    }),
  });
}
