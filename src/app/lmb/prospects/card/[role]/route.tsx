import { renderLeadersPoster } from "@/components/share-poster";
import { fetchLmbProspectLeaders } from "@/lib/lmb-data";
import { lmbLevelLabel, statsApiTeamLogo } from "@/lib/lmb";
import { lmbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { formatNumber, formatSigned } from "@/lib/utils";

// One image per role, drawn on its first request and rebuilt by the prospect
// board's publish webhook, like the prospects page.
export const dynamic = "force-static";
export const revalidate = 604800;
export const generateStaticParams = () => [];

const ROLES = { batters: { code: "H", noun: "Batters" }, pitchers: { code: "P", noun: "Pitchers" } } as const;

export async function GET(_request: Request, { params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const spec = ROLES[role as keyof typeof ROLES];
  if (!spec || !Object.hasOwn(ROLES, role)) return new Response("Not found", { status: 404 });
  const leaders = await fetchLmbProspectLeaders(spec.code);
  return renderLeadersPoster({
    league: "LMB",
    title: `LMB Prospects | ${spec.noun}`,
    context: leaders.length ? `Through the ${leaders[0].snapshot_season} season` : "",
    footer: `Top ${leaders.length} by the prospect model's rank; the number is his age`,
    rows: leaders.map((row) => ({
      key: String(row.player_id),
      name: row.name,
      sub: [row.team, lmbLevelLabel(row.level), row.form == null ? null : `Form ${formatSigned(row.form, 1)}`].filter(Boolean).join(" · "),
      portraitUrl: lmbPlayerHeadshotUrl(row.player_id),
      logo: statsApiTeamLogo(row.team_id),
      team: row.team ?? "LMB",
      value: formatNumber(row.age, 1),
      strength: null,
    })),
  });
}
