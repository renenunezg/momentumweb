import { renderBracketPoster, type BracketBox } from "@/components/share-bracket";
import { NOT_FOUND } from "@/components/share-poster";
import {
  PLAYOFF_STAGES,
  PLAYOFF_STAGE_NAMES,
  chooseBracket,
  isSeriesFinished,
  mlbPlayoffPercent,
  winnerProbability,
  type BracketSeries,
} from "@/lib/mlb-playoffs";
import { fetchPlayoffEditions } from "@/lib/mlb-playoffs.server";
import { mlbTeamIdentity } from "@/lib/mlb-teams";

// One image per round's snapshot, drawn on its first request and rebuilt by
// the forecast publish webhook, like the playoff page.
export const dynamic = "force-static";
export const revalidate = 604800;
export const generateStaticParams = () => [];

export async function GET(_request: Request, { params }: { params: Promise<{ stage: string }> }) {
  const { stage: key } = await params;
  const landscape = key.startsWith("wide-");
  const stage = landscape ? key.slice(5) : key;
  const edition = (await fetchPlayoffEditions()).find((e) => e.stage.toLowerCase() === stage.toLowerCase());
  if (!edition) return NOT_FOUND();
  const { forecast } = edition;
  const seeds = new Map(forecast.teams.map((t) => [t.code, t.seed]));
  const bracket = chooseBracket(forecast);
  const box = (series: BracketSeries): BracketBox => {
    const { node, matchup, outcome, winner } = series;
    const finished = isSeriesFinished(series);
    const status = finished ? "Final" : matchup.current_wins.some(Boolean) ? `Current ${matchup.current_wins.join("-")}` : "Projected";
    return {
      key: node.id,
      label: node.round === "WS" ? status : `${node.league} · ${status}`,
      lines: matchup.teams.map((code, i) => ({
        key: code,
        name: code,
        seed: seeds.get(code),
        team: { logo: mlbTeamIdentity(code) },
        aside: finished ? undefined : mlbPlayoffPercent(winnerProbability(matchup, i)),
        value: String(outcome.wins[i]),
        won: code === winner,
      })),
    };
  };
  return renderBracketPoster({
    landscape,
    league: "MLB",
    title: "MLB Projected Bracket",
    context: `${forecast.season} · Before the ${PLAYOFF_STAGE_NAMES[edition.stage]}`,
    note: "Each series favorite with its most likely winning score. Percentages are series win chances if these teams meet.",
    // Nodes come in bracket order, so each round lines up with the one before.
    rounds: PLAYOFF_STAGES.map((round) => ({
      title: PLAYOFF_STAGE_NAMES[round],
      boxes: bracket.filter((series) => series.node.round === round).map(box),
    })),
  });
}
