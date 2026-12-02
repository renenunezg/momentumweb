import { chance } from "@/components/award-races";
import { GRADE_ROWS, NOT_FOUND, renderLeadersPoster } from "@/components/share-poster";
import { lmbTeamCodeByName, lmbTeamLogo } from "@/lib/lmb";
import { fetchLmbAwards } from "@/lib/lmb-data";
import { lmbPlayerHeadshotUrl } from "@/lib/player-headshots";

// One image per award race, drawn on its first request and rebuilt by the
// award board publish webhook, like the awards page.
export const dynamic = "force-static";
export const revalidate = 604800;
export const generateStaticParams = () => [];

// The page's race ids.
const RACES: Record<string, { award: string; title: string }> = {
  mvp: { award: "MVP", title: "Most Valuable Player" },
  pitcher: { award: "POY", title: "Pitcher of the Year" },
  reliever: { award: "REL", title: "Reliever of the Year" },
  rookie: { award: "ROY", title: "Rookie of the Year" },
  manager: { award: "MOY", title: "Manager of the Year" },
};

export async function GET(_request: Request, { params }: { params: Promise<{ award: string }> }) {
  const { award: id } = await params;
  const race = RACES[id.toLowerCase()];
  if (!race) return NOT_FOUND();
  const { season, rows } = await fetchLmbAwards();
  if (season == null) return NOT_FOUND();
  const leaders = rows.filter((row) => row.award === race.award && row.rank != null).slice(0, GRADE_ROWS);
  const withChance = leaders.some((row) => row.win_probability != null);
  return renderLeadersPoster({
    league: "LMB",
    title: `LMB ${race.title}`,
    context: `${season} season forecast`,
    footer: withChance
      ? `Top ${leaders.length} by the award forecast, with each one's chance of winning`
      : `Top ${leaders.length} by the award forecast`,
    rows: leaders.map((row) => {
      const code = row.team ? lmbTeamCodeByName(row.team) : undefined;
      return {
        key: String(row.player_id),
        name: row.player_name,
        sub: [code ?? row.team, row.stat_line].filter(Boolean).join(" · "),
        portraitUrl: lmbPlayerHeadshotUrl(row.player_id),
        logo: code ? lmbTeamLogo(code) : undefined,
        team: code ?? row.team ?? "LMB",
        value: withChance ? chance(row.win_probability) : null,
        strength: null,
      };
    }),
  });
}
