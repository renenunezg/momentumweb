import { renderBracketPoster, type BracketLine } from "@/components/share-bracket";
import { NOT_FOUND } from "@/components/share-poster";
import { fetchTeams } from "@/lib/cfb";
import { CFB_BRACKET_PATHS, CFB_SEMIFINALS, cfbPathLabel, decodeCfbPlayoffs } from "@/lib/cfb-playoffs";
import { fetchCfbPlayoffForecast } from "@/lib/cfb-playoffs.server";
import { playoffDate, playoffPercent } from "@/lib/football-playoff-format";

// The projected bracket as an image, rebuilt by the forecast publish webhook,
// like the playoff page.
export const dynamic = "force-static";
export const revalidate = 604800;

export async function GET() {
  const [payload, teams] = await Promise.all([fetchCfbPlayoffForecast(), fetchTeams()]);
  if (!payload) return NOT_FOUND();
  const { byId } = decodeCfbPlayoffs(payload);
  const slots = new Map(payload.bracket.map((slot) => [slot.seed, slot.team_id]));
  const seeded = (seed: number): BracketLine => {
    const team = byId.get(slots.get(seed)!)!;
    return { key: String(seed), name: team.team, seed, team: { logo: teams.get(team.id) }, value: playoffPercent(team.playoff) };
  };
  const placeholder = (name: string): BracketLine => ({ key: name, name });
  return renderBracketPoster({
    league: "CFB",
    title: "CFB Projected Bracket",
    context: `${payload.season} · Results as of ${playoffDate(payload.results_as_of)}`,
    note: "One possible field. Percentages are each team's chance to make the playoff.",
    rounds: [
      {
        title: "First round",
        weight: 1.4,
        boxes: CFB_BRACKET_PATHS.map(([home, away]) => ({ key: `${home}-${away}`, lines: [seeded(home), seeded(away)] })),
      },
      {
        title: "Quarterfinals",
        weight: 1.4,
        boxes: CFB_BRACKET_PATHS.map(([home, away, bye]) => ({
          key: String(bye),
          lines: [seeded(bye), placeholder(`${home} / ${away} winner`)],
        })),
      },
      {
        title: "Semifinals",
        weight: 0.6,
        boxes: CFB_SEMIFINALS.map((paths) => ({ key: String(paths[0][2]), lines: paths.map((path) => placeholder(cfbPathLabel(path))) })),
      },
      { title: "Championship", weight: 0.6, boxes: [{ key: "final", lines: [placeholder("Title game")] }] },
    ],
  });
}
