import { renderLeadersPoster } from "@/components/share-poster";
import { fetchProspectValueLeaders, prospectLeaderSub } from "@/lib/mlb-prospects";
import { mlbTeamIdentity } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { MLB_POSITION_ORDER, formatMillions } from "@/lib/player-values";

// One image per position, drawn on its first request and rebuilt by the
// prospect publish webhook, like the prospects page.
export const dynamic = "force-static";
export const revalidate = 604800;
export const generateStaticParams = () => [];

export async function GET(_request: Request, { params }: { params: Promise<{ position: string }> }) {
  const { position } = await params;
  const group = MLB_POSITION_ORDER.find((key) => key.toLowerCase() === position.toLowerCase());
  if (!group) return new Response("Not found", { status: 404 });
  const leaders = await fetchProspectValueLeaders(group);
  return renderLeadersPoster({
    league: "MLB",
    title: `MLB Prospects | ${group}`,
    context: leaders.length ? `Through the ${leaders[0].season} season` : "",
    footer: `Top ${leaders.length} at the position by trade value`,
    rows: leaders.map((row) => ({
      key: String(row.player_id),
      name: row.player_name ?? String(row.player_id),
      sub: prospectLeaderSub(row),
      portraitUrl: mlbPlayerHeadshotUrl(row.player_id),
      logo: mlbTeamIdentity(row.org),
      team: row.org ?? "MLB",
      value: formatMillions(row.trade_value_musd),
      strength: null,
    })),
  });
}
