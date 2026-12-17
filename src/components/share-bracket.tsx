import { renderShareFrame, ShareLogo, SHARE_COLORS as C } from "@/components/share-card";
import {
  blend,
  ELLIPSIS,
  FRAME_PADDING,
  NOT_FOUND,
  POSTER_HEADERS,
  POSTER_SIZE,
  PosterTitle,
  TABLE_CHROME,
  TABLE_HEIGHT,
  textWidth,
} from "@/components/share-poster";
import type { TeamLogoSource } from "@/components/team-logo";

// One line of a bracket box: a seeded team with its number on the right, or a
// gray placeholder for a side not yet known.
export interface BracketLine {
  key: string;
  name: string;
  seed?: number | null;
  // A team line has one, even when no logo is on file; a placeholder has none.
  team?: { logo: TeamLogoSource | undefined };
  // Small gray text before the value.
  aside?: string;
  value?: string;
  // The side this scenario advances.
  won?: boolean;
}

export interface BracketBox {
  key: string;
  label?: string;
  lines: BracketLine[];
}

// A column of the bracket. Each round has as many boxes as the one before it,
// each fed by the box beside it, or half as many, each fed by two.
export interface BracketRound {
  title: string;
  // Share of the width, against 1 for a standard column.
  weight?: number;
  boxes: BracketBox[];
}

const LINE = 48;
const BORDER = 1.5;
const LABEL = 28;
const PAD = 10;
const SEED = 22;
const LOGO = 28;
const LINE_GAP = 8;
const ASIDE_SIZE = 16;
const COLUMN_GAP = 36;
// The most room between first-round boxes, so a short bracket is a shorter
// image instead of boxes floating apart.
const SLOT_GAP = 56;

const CARD = blend(C.carbon, C.white, 0.035);
const WON = blend(C.carbon, C.green, 0.16);
const CONNECTOR = blend(C.carbon, C.green, 0.5);

const boxHeight = (box: BracketBox) => (box.label ? LABEL : 0) + box.lines.length * LINE;

// Each box's vertical center: the first round evenly spaced, and every later
// box level with its feeder or midway between its two.
function centers(rounds: BracketRound[], slot: number): number[][] {
  const out = [rounds[0].boxes.map((_, i) => (i + 0.5) * slot)];
  for (const round of rounds.slice(1)) {
    const prev = out[out.length - 1];
    if (round.boxes.length === prev.length) out.push(prev);
    else if (round.boxes.length * 2 === prev.length) out.push(round.boxes.map((_, j) => (prev[2 * j] + prev[2 * j + 1]) / 2));
    else throw new Error(`Bracket round ${round.title} does not follow the round before it`);
  }
  return out;
}

// The largest type, from 23 down to 14, at which every name in the column fits
// beside its seed, logo and numbers.
function nameSize(boxes: BracketBox[], width: number): number {
  const lines = boxes.flatMap((box) => box.lines);
  // Bold names run as wide as the digits textWidth assumes.
  const nameWidth = (name: string, size: number) => textWidth(name.length, size);
  const longest = (pick: (line: BracketLine) => string | undefined) => Math.max(0, ...lines.map((line) => pick(line)?.length ?? 0));
  const aside = longest((line) => line.aside);
  const value = longest((line) => line.value);
  const fits = (size: number) =>
    lines.every((line) => {
      const fixed = line.team ? SEED + LOGO + LINE_GAP * 2 : 0;
      const numbers = (line.aside ? textWidth(aside, ASIDE_SIZE) + LINE_GAP : 0) + (line.value ? textWidth(value, size) + LINE_GAP : 0);
      return PAD * 2 + fixed + nameWidth(line.name, size) + numbers <= width;
    });
  let size = 23;
  while (size > 14 && !fits(size)) size--;
  return size;
}

function Line({ line, size, first }: { line: BracketLine; size: number; first: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: LINE_GAP,
        height: LINE,
        padding: `0 ${PAD}px`,
        background: line.won ? WON : "transparent",
        borderTop: first ? "none" : `1.5px solid ${C.rule}`,
      }}
    >
      {line.team && (
        <div style={{ display: "flex", width: SEED, justifyContent: "flex-end", fontSize: 17, color: C.gray }}>
          {line.seed ?? ""}
        </div>
      )}
      {line.team && <ShareLogo team={line.team.logo} name={line.name} size={LOGO} />}
      <div style={{ flex: 1, fontSize: size, fontWeight: line.team ? 600 : 400, color: line.team ? C.white : C.gray, ...ELLIPSIS }}>
        {line.name}
      </div>
      {line.aside && <div style={{ display: "flex", fontSize: ASIDE_SIZE, color: C.gray }}>{line.aside}</div>}
      {line.value && (
        <div style={{ display: "flex", fontSize: size - 1, fontWeight: 600, color: line.won ? C.green : C.gray }}>{line.value}</div>
      )}
    </div>
  );
}

// A playoff bracket in the share frame, columns left to right with lines
// joining each box to the ones that feed it.
export function renderBracketPoster({
  league,
  title,
  context,
  note,
  rounds,
  landscape = false,
}: {
  league: string;
  title: string;
  context: string;
  // The footer line: how to read the bracket.
  note: string;
  rounds: BracketRound[];
  landscape?: boolean;
}) {
  if (!rounds.length || !rounds[0].boxes.length) return NOT_FOUND();
  const first = rounds[0].boxes;
  const slot = Math.min(Math.floor(TABLE_HEIGHT / first.length), Math.max(...first.map(boxHeight)) + SLOT_GAP);
  const middles = centers(rounds, slot);
  // The bracket runs from its highest box to its lowest, so a short first box
  // (the NFL bye) leaves no more room above the bracket than below it.
  const tops = rounds.map((round, i) => round.boxes.map((box, j) => middles[i][j] - boxHeight(box) / 2));
  const offset = Math.min(...tops.flat());
  const height = Math.ceil(Math.max(...rounds.flatMap((round, i) => round.boxes.map((box, j) => tops[i][j] + boxHeight(box)))) - offset) + BORDER * 2;
  const frameWidth = landscape ? 1680 : POSTER_SIZE.width;
  const span = frameWidth - FRAME_PADDING * 2 - COLUMN_GAP * (rounds.length - 1);
  const weights = rounds.map((round) => round.weight ?? 1);
  const widths = weights.map((weight) => Math.floor((span * weight) / weights.reduce((sum, w) => sum + w, 0)));
  // One type size across the columns, so a name reads the same in every round.
  const size = Math.min(...rounds.map((round, i) => nameSize(round.boxes, widths[i])));
  const lefts = widths.map((_, i) => widths.slice(0, i).reduce((sum, w) => sum + w + COLUMN_GAP, 0));
  const connectors = rounds.slice(1).flatMap((round, at) => {
    const from = lefts[at] + widths[at];
    const to = lefts[at + 1];
    const mid = Math.round((from + to) / 2);
    const prev = middles[at];
    return middles[at + 1].map((center, j) =>
      prev.length === middles[at + 1].length ? (
        <div key={`${round.title}-${j}`} style={{ position: "absolute", left: from, top: center - offset, width: to - from, borderTop: `1.5px solid ${CONNECTOR}` }} />
      ) : (
        <div key={`${round.title}-${j}`} style={{ position: "absolute", left: from, top: prev[2 * j] - offset, width: to - from, height: prev[2 * j + 1] - prev[2 * j], display: "flex" }}>
          <div style={{ width: mid - from, height: "100%", border: `1.5px solid ${CONNECTOR}`, borderLeft: "none" }} />
          <div style={{ width: to - mid, height: center - prev[2 * j], borderBottom: `1.5px solid ${CONNECTOR}` }} />
        </div>
      ),
    );
  });
  return renderShareFrame({
    eyebrow: league,
    size: { width: frameWidth, height: Math.min(POSTER_SIZE.height, TABLE_CHROME + height) },
    headers: POSTER_HEADERS,
    body: (
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <PosterTitle title={title} context={context} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", gap: COLUMN_GAP, height: 30 }}>
            {rounds.map((round, i) => (
              <div key={round.title} style={{ display: "flex", width: widths[i], fontSize: 15, letterSpacing: 1.5, textTransform: "uppercase", color: C.gray, ...ELLIPSIS }}>
                {round.title}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", position: "relative", height }}>
            {connectors}
            {rounds.flatMap((round, i) =>
              round.boxes.map((box, j) => (
                <div
                  key={`${round.title}-${box.key}`}
                  style={{
                    position: "absolute",
                    left: lefts[i],
                    top: Math.round(tops[i][j] - offset),
                    width: widths[i],
                    display: "flex",
                    flexDirection: "column",
                    background: CARD,
                    border: `1.5px solid ${C.rule}`,
                    borderRadius: 8,
                    overflow: "hidden",
                  }}
                >
                  {box.label && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        height: LABEL,
                        padding: `0 ${PAD}px`,
                        borderBottom: `1.5px solid ${C.rule}`,
                        fontSize: 14,
                        letterSpacing: 1.5,
                        textTransform: "uppercase",
                        color: C.gray,
                      }}
                    >
                      {box.label}
                    </div>
                  )}
                  {box.lines.map((line, k) => (
                    <Line key={line.key} line={line} size={size} first={k === 0} />
                  ))}
                </div>
              )),
            )}
          </div>
        </div>
      </div>
    ),
    footer: <div style={{ display: "flex", maxWidth: 740, fontSize: 19, lineHeight: 1.3, color: C.gray }}>{note}</div>,
  });
}
