import { renderBracketPoster, type BracketBox, type BracketLine } from "@/components/share-bracket";
import { NOT_FOUND } from "@/components/share-poster";
import { playoffDate, playoffPercent } from "@/lib/football-playoff-format";
import { fetchTeams } from "@/lib/nfl";
import { nflConferenceBracket, type NflPlayoffPath } from "@/lib/nfl-playoffs";
import { fetchNflPlayoffForecast } from "@/lib/nfl-playoffs.server";

// The projected bracket as an image, rebuilt by the forecast publish webhook.
// The day matches the page, whose season turns over on the clock.
export const dynamic = "force-static";
export const revalidate = 86400;

const CONFERENCES = ["AFC", "NFC"] as const;

export async function GET() {
  const [payload, teams] = await Promise.all([fetchNflPlayoffForecast(), fetchTeams()]);
  if (!payload) return NOT_FOUND();
  const line = (id: string, seed: number | null, value: string, won = false): BracketLine => ({
    key: id,
    name: id,
    seed,
    team: { logo: teams.get(id) },
    value,
    won,
  });
  const game = (g: NflPlayoffPath, label?: string): BracketBox => ({
    key: `${g.home}-${g.away}`,
    label,
    lines: [
      line(g.home, g.home_seed, playoffPercent(g.home_win_probability), g.winner === g.home),
      line(g.away, g.away_seed, playoffPercent(1 - g.home_win_probability), g.winner === g.away),
    ],
  });
  const conferences = CONFERENCES.map((name) => nflConferenceBracket(payload, name));
  return renderBracketPoster({
    league: "NFL",
    title: "NFL Projected Bracket",
    context: `${payload.season} · Results as of ${playoffDate(payload.results_as_of)}`,
    note: "One plausible field with each favorite advancing. Percentages are win chances if these teams meet.",
    rounds: [
      {
        title: "Wild Card",
        boxes: conferences.flatMap(({ bye, wildCard }) =>
          wildCard.map((g) => (g ? game(g) : { key: bye, lines: [line(bye, 1, "Bye")] })),
        ),
      },
      { title: "Divisional", boxes: conferences.flatMap(({ divisional }) => divisional.map((g) => game(g))) },
      { title: "Conference", boxes: conferences.map(({ championship }, i) => game(championship, CONFERENCES[i])) },
      { title: "Super Bowl", boxes: [game(payload.path.find((g) => g.round === "Super Bowl")!)] },
    ],
  });
}
