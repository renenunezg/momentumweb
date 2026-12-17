import { ChartNoAxesCombined } from "lucide-react";
import { Kickoff, SlateLabel } from "@/components/kickoff-cells";
import {
  TeamLabel,
  type MatchupSide,
} from "@/components/schedule-matchup-cell";
import { formatHomeLine } from "@/lib/football";
import type { FootballSlate } from "@/lib/football-slates";
import { teamColor } from "@/lib/team-colors";
import { formatNumber } from "@/lib/utils";

type ScheduleSide = MatchupSide & { abbreviation?: string | null };

export interface ScheduleCardGame {
  gameId: number | string;
  liveKey: string;
  start: string | null;
  away: ScheduleSide;
  home: ScheduleSide;
  awayPoints: number | null;
  homePoints: number | null;
  homeLine: number | null;
  marketLine: number | null;
  modelTotal: number | null;
  marketTotal: number | null;
  // Recommended picks only, already worded; a phone has no room for No Play.
  picks: string[];
  // The facts the filters match on, as data attributes, plus whether the
  // default view shows the game.
  data: Record<`data-${string}`, string>;
  hidden: boolean;
}

// The pages keep the raw row beside each card, so the table can render
// what the card does not show.
export interface ScheduleCardSlate {
  slate: Pick<FootballSlate<unknown>, "id" | "start" | "broadcast">;
  hidden: boolean;
  games: { card: ScheduleCardGame }[];
}

// The card rendering of a football schedule: one scoreboard card per game
// under the same slate headings as the table, which stays hidden below md.
// Cards carry the same data attributes as table rows, so the filters and the
// live score writer treat both the same way.
//
// Phone rows reserve a score column so arriving results leave the projection
// and the line in place. The writer puts the live block after the kickoff
// time, which the header grid pins to its first row, full width, and drops
// the column labels to a second row underneath.
export function ScheduleCards({ slates }: { slates: ScheduleCardSlate[] }) {
  return (
    <div className="slate-cards grid gap-4">
      {slates.map(({ slate, hidden, games }) => (
        <section key={slate.id} data-slate hidden={hidden} className="grid min-w-0 grid-cols-1 gap-2">
          <h2 className="study-label col-span-full type-eyebrow pb-1 pt-2 text-muted-foreground">
            <SlateLabel slate={slate} />
          </h2>
          {games.map(({ card }) => (
            <ScheduleCard key={card.gameId} game={card} />
          ))}
        </section>
      ))}
    </div>
  );
}

const ROW =
  "grid grid-cols-[minmax(0,1fr)_3.5rem_2.75rem] items-center gap-x-1.5 px-2.5";
const LABEL =
  "fixture-column type-eyebrow text-muted-foreground";

// The live dialog reads the same matchup from either schedule layout.
export function scheduleGameAttributes(game: ScheduleCardGame) {
  return {
    "data-live": game.liveKey,
    "data-game": game.gameId,
    "data-away": game.away.name,
    "data-home": game.home.name,
    "data-away-logo": game.away.team?.logo_light,
    "data-away-dark": game.away.team?.logo_dark,
    "data-home-logo": game.home.team?.logo_light,
    "data-home-dark": game.home.team?.logo_dark,
    ...game.data,
  };
}

function ScheduleCard({ game }: { game: ScheduleCardGame }) {
  return (
    <article
      {...scheduleGameAttributes(game)}
      hidden={game.hidden}
      className="forward-panel group flex flex-col overflow-hidden text-sm"
    >
      <div
        className={`fixture-clock ${ROW} bg-muted/65 py-2 [&_[data-live-block]]:row-start-1 [&_[data-live-block]]:col-span-full [&_[data-live-block]]:w-full [&_[data-live-block]]:px-0 [&_[data-live-part=situation]]:text-xs [&_[data-live-part=situation]]:text-foreground`}
      >
        {/* `contents`, so the time and the live block the writer puts after
            it are both items of this grid. */}
        <span className="contents text-xs text-muted-foreground">
          <Kickoff start={game.start} part="time" />
        </span>
        <span className="type-eyebrow hidden text-muted-foreground md:block group-has-[[data-live-score]]:md:hidden">Projected</span>
        <span
          className={`${LABEL} col-start-2 hidden text-right group-has-[[data-live-score]]:block`}
        >
          Score
        </span>
        <span className={`${LABEL} col-start-3 text-right`}>Proj</span>
      </div>
      <TeamRow
        side="away"
        team={game.away}
        points={game.awayPoints}
        line={game.homeLine == null ? null : -game.homeLine}
      />
      <TeamRow
        side="home"
        team={game.home}
        points={game.homePoints}
        line={game.homeLine}
      />
      <LineComparison game={game} />
      {/* The live score writer shows this once the game has started; the
          schedule's click handler opens the game's win probability. */}
      <button
        type="button"
        data-live-probability
        hidden
        className="flex w-full items-center gap-1.5 border-t border-border px-2.5 py-2 text-xs text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ChartNoAxesCombined className="size-3.5" aria-hidden="true" />
        Win probability
      </button>
      {game.picks.length > 0 && (
        <ul className="border-t border-border px-2.5 py-1.5 text-xs text-primary">
          {game.picks.map((pick) => (
            <li key={pick}>{pick}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

function LineComparison({ game }: { game: ScheduleCardGame }) {
  const { homeLine, marketLine, modelTotal, marketTotal } = game;
  // A lower home line means a larger projected margin for the home team.
  const spread = homeLine == null || marketLine == null
    ? null : Number((homeLine - marketLine).toFixed(1));
  const lean = spread != null && spread < 0 ? game.home : game.away;
  const total = modelTotal == null || marketTotal == null
    ? null : Number((modelTotal - marketTotal).toFixed(1));

  return (
    <div className="fixture-market border-t bg-muted/35 px-2.5 py-2">
      <table className="mx-auto w-full max-w-2xl text-right text-xs tabular-nums md:text-sm">
        <caption className="sr-only">Pregame projections and market lines in points</caption>
        <thead className="text-muted-foreground">
          <tr>
            <th scope="col" className="text-left">Pregame</th>
            <th scope="col">Model</th>
            <th scope="col">Market</th>
            <th scope="col">Model vs market</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="text-left">Home spread</th>
            <td>{formatHomeLine(homeLine)}</td>
            <td>{formatHomeLine(marketLine)}</td>
            <td>{spread == null ? "–" : spread === 0 ? "Same line" : (
              <><strong>{formatNumber(Math.abs(spread))}</strong> toward {lean.abbreviation ?? lean.name}</>
            )}</td>
          </tr>
          <tr>
            <th scope="row" className="text-left">Game total</th>
            <td>{formatNumber(modelTotal)}</td>
            <td>{formatNumber(marketTotal)}</td>
            <td>{total == null ? "–" : total === 0 ? "Same total" : (
              <><strong>{formatNumber(Math.abs(total))}</strong> {total > 0 ? "higher" : "lower"}</>
            )}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function TeamRow({
  side,
  team,
  points,
  line,
}: {
  side: "away" | "home";
  team: MatchupSide;
  points: number | null;
  line: number | null;
}) {
  return (
    // The live score writer appends this side's score, which the row pins to
    // its score track so it sits between the name and the projection.
    <div
      data-team-cell={side}
      className={`${ROW} flex-1 py-2 md:py-3 border-t border-border [&>[data-live-score]]:row-start-1 [&>[data-live-score]]:col-start-2 [&>[data-live-score]]:pl-0`}
    >
      <span
        className="fixture-team flex min-w-0 items-center gap-2 border-l-[3px] pl-2"
        style={{ borderColor: teamColor(team.team) ?? "var(--border)" }}
      >
        <TeamLabel {...team} />
      </span>
      <span className="fixture-points col-start-3 text-right text-lg font-semibold tabular-nums group-has-[[data-live-score]]:font-normal group-has-[[data-live-score]]:text-muted-foreground">
        <span className="hidden md:group-has-[[data-live-score]]:inline">Proj </span>{formatNumber(points, 0)}
      </span>
      <span className="fixture-line text-right font-mono tabular-nums">
        {side === "home" ? "Home" : "Away"} · <span className="md:hidden">Line </span>
        {formatHomeLine(line)}
      </span>
    </div>
  );
}
