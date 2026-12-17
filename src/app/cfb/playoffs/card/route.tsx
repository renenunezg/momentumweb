import { renderBracketPoster, type BracketLine } from "@/components/share-bracket";
import { NOT_FOUND } from "@/components/share-poster";
import { fetchTeams } from "@/lib/cfb";
import { cfbBracketRounds, decodeCfbPlayoffs, type CfbBracketGame } from "@/lib/cfb-playoffs";
import { fetchCfbPlayoffForecast } from "@/lib/cfb-playoffs.server";
import { playoffDate } from "@/lib/football-playoff-format";

// The filled bracket as an image, rebuilt by the forecast publish webhook, like
// the playoff page.
export const dynamic = "force-static";
export const revalidate = 604800;

const TITLES = ["First round", "Quarterfinals", "Semifinals", "Championship"];
// Four filled rounds leave room for full school names only beside whole
// percentages.
const percent = (value: number) => `${Math.round(value * 100)}%`;

export async function GET() {
  const [payload, teams] = await Promise.all([fetchCfbPlayoffForecast(), fetchTeams()]);
  if (!payload) return NOT_FOUND();
  const { byId } = decodeCfbPlayoffs(payload);
  const selected = payload.stage === "selected";
  // A finished game shows points; any other game the win chance.
  const line = (id: number, seed: number, value: string, won: boolean): BracketLine => ({
    key: String(id),
    name: byId.get(id)!.team,
    seed,
    team: { logo: teams.get(id) },
    value,
    won,
  });
  const box = (g: CfbBracketGame) => ({
    key: `${g.home}-${g.away}`,
    lines: [
      line(
        g.home,
        g.home_seed,
        g.score ? String(g.score.home) : percent(g.home_win_probability),
        g.winner === g.home,
      ),
      line(
        g.away,
        g.away_seed,
        g.score ? String(g.score.away) : percent(1 - g.home_win_probability),
        g.winner === g.away,
      ),
    ],
  });
  const played = payload.path.filter((g) => g.score).length;
  return renderBracketPoster({
    league: "CFB",
    title: selected ? "CFB Playoff Bracket" : "CFB Projected Bracket",
    context: `${payload.season} · Results as of ${playoffDate(payload.results_as_of)}`,
    note:
      played === payload.path.length
        ? "The committee's field and every final score."
        : played
          ? "The committee's field. Finished games show final scores; the model favorite advances in the rest, with each team's chance to win that game."
          : `${selected ? "The committee's field" : "One possible field"}, with the model favorite advancing. Percentages are each team's chance to win that game.`,
    rounds: cfbBracketRounds(payload.path).map((games, r) => ({
      title: TITLES[r],
      boxes: games.map(box),
    })),
  });
}
