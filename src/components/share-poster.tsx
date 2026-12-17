import { renderShareFrame, ShareLogo, SHARE_COLORS as C } from "@/components/share-card";
import type { TeamLogoSource } from "@/components/team-logo";
import { resolveMlbHeadshotPath } from "@/lib/mlb-headshots";
import { cfbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { formatGrade, type GradeTeam, type PositionGrades } from "@/lib/position-grades";
import { POSITION_LABELS, POSITION_ORDER, isUnitRow } from "@/lib/position-traits";
import { heatIntensity, ratingScale, sharedExtent } from "@/lib/rating-heatmap";
import { formatNumber, formatSigned } from "@/lib/utils";

// The downloadable ratings and grades graphics: the share card's frame at the
// 4:5 portrait size a post's photo shows whole in the X timeline.
export const POSTER_SIZE = { width: 1080, height: 1350 };

// The file is saved and re-downloaded after each publish, so a browser must
// not keep the year-long copy an ImageResponse asks for by default.
export const POSTER_HEADERS = { "Cache-Control": "public, max-age=0, must-revalidate" };

export const NOT_FOUND = () => new Response("Not found", { status: 404 });

function hexChannels(hex: string): number[] {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
}

// A share of one color over another, since Satori has no color-mix.
export function blend(base: string, over: string, share: number): string {
  const from = hexChannels(base);
  const to = hexChannels(over);
  return `rgb(${from.map((channel, i) => Math.round(channel + (to[i] - channel) * share)).join(", ")})`;
}

// The site's heat fill: a share of the better or worse color over the neutral
// cell.
export function heatFill(strength: number | null): string {
  if (strength == null) return C.cellNeutral;
  return blend(C.cellNeutral, strength >= 0 ? C.better : C.worse, heatIntensity(strength));
}

export function leaderColor(strength: number | null) {
  if (strength == null || strength === 0) return C.white;
  return blend(C.white, strength > 0 ? C.green : C.negative, .45 + .55 * Math.min(1, Math.abs(strength)));
}

export function PosterTitle({ title, context }: { title: string; context: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontWeight: 600, ...tightLine(58) }}>{title}</div>
      <div style={{ fontSize: 24, color: C.gray, letterSpacing: 2, textTransform: "uppercase" }}>{context}</div>
    </div>
  );
}

export const ELLIPSIS = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } as const;

// One line cut short with an ellipsis under a tight line height. The hidden
// overflow would crop descenders (g, j, p, y) at the line box, so the clip
// reaches a quarter of the type size lower and the negative margin keeps the
// layout where it was.
export function tightLine(fontSize: number) {
  const descent = Math.ceil(fontSize * 0.25);
  return { fontSize, lineHeight: 1.05, ...ELLIPSIS, paddingBottom: descent, marginBottom: -descent };
}

// A column of the ratings image: a heat-filled value as on the site's tables,
// a change colored by its sign, or plain supporting text.
export interface PosterColumn {
  label: string;
  kind: "heat" | "change" | "plain";
  // The column the rows are ranked by.
  primary?: boolean;
}

export interface PosterRow {
  key: string;
  rank: number;
  team: string;
  logo: TeamLogoSource | undefined;
  // One per column, formatted as the ratings page shows it. `strength` is a
  // heat column's place on the page's scale, from -1 to 1.
  cells: { text: string; strength?: number | null }[];
}

export interface PosterBlock {
  title?: string;
  rows: PosterRow[];
}

type PointsRating = {
  team: string;
  power_rating: number;
  offense_points: number | null;
  defense_points: number | null;
  market_rating: number | null;
};

// The football ratings table as poster columns and rows: model rating, market
// rating where the sport shows one, offense, defense, weekly change and the gap
// to the market. Every points column shares one heat scale spanning `all`, as
// on the table, and rows are ranked within the slice passed in.
export function pointsTable<T extends PointsRating>(
  all: T[],
  {
    identity,
    notes = [],
    showMarket,
    before,
    gap,
  }: {
    identity: (row: T) => Pick<PosterRow, "key" | "team" | "logo">;
    notes?: { label: string; text: (row: T) => string }[];
    showMarket: boolean;
    // A team's rating a week earlier, or null when there is no earlier week.
    before: ((row: T) => number | undefined) | null;
    gap: (row: T) => number | null;
  },
) {
  const model = all.map((row) => row.power_rating);
  const market = all.map((row) => row.market_rating);
  const extent = sharedExtent(showMarket ? [model, market] : [model], 0.85);
  const scale = ratingScale(model, { center: 0, extent });
  const heat = (value: number | null) => ({ text: formatNumber(value), strength: scale(value) });
  const showGap = market.some((value) => value != null);
  const columns: PosterColumn[] = [
    ...notes.map(({ label }) => ({ label, kind: "plain" as const })),
    { label: showMarket ? "Model" : "Rating", kind: "heat", primary: true },
    ...(showMarket ? [{ label: "Market", kind: "heat" as const }] : []),
    { label: "Off", kind: "heat" },
    { label: "Def", kind: "heat" },
    ...(before ? [{ label: "Chg", kind: "change" as const }] : []),
    ...(showGap ? [{ label: "Gap", kind: "plain" as const }] : []),
  ];
  const rows = (slice: T[]): PosterRow[] =>
    slice.map((row, i) => {
      const prior = before?.(row);
      return {
        ...identity(row),
        rank: i + 1,
        cells: [
          ...notes.map(({ text }) => ({ text: text(row) })),
          heat(row.power_rating),
          ...(showMarket ? [heat(row.market_rating)] : []),
          heat(row.offense_points),
          heat(row.defense_points),
          ...(before ? [{ text: formatSigned(prior == null ? null : row.power_rating - prior) }] : []),
          ...(showGap ? [{ text: formatSigned(gap(row)) }] : []),
        ],
      };
    });
  return { columns, rows };
}

// Every unit as a heat column, with the teams ranked by one of them. Each
// unit's scale spans `all`, as on the units table.
export function unitTable<K extends string, U extends Record<K, number | null>>(
  all: U[],
  units: readonly { key: K; label: string }[],
  sortKey: K,
  identity: (unit: U) => Pick<PosterRow, "key" | "team" | "logo">,
) {
  const scales = units.map(({ key }) => ratingScale(all.map((unit) => unit[key]), { center: 0 }));
  const columns: PosterColumn[] = units.map(({ key, label }) => ({ label, kind: "heat", primary: key === sortKey }));
  const rows = (shown: U[], count = shown.length): PosterRow[] =>
    [...shown]
      .sort((a, b) => (b[sortKey] ?? -Infinity) - (a[sortKey] ?? -Infinity))
      .slice(0, count)
      .map((unit, i) => ({
        ...identity(unit),
        rank: i + 1,
        cells: units.map(({ key }, at) => ({ text: formatSigned(unit[key]), strength: scales[at](unit[key]) })),
      }));
  return { columns, rows };
}

const UNIT_LEADERS = 5;

// The best teams of each unit, a unit to a block, over two columns.
export function unitLeaders<K extends string, U extends Record<K, number | null>>(
  all: U[],
  shown: U[],
  units: readonly { key: K; name: string }[],
  identity: (unit: U) => Pick<PosterRow, "key" | "team" | "logo">,
): { columns: PosterColumn[]; layout: PosterBlock[][] } {
  const blocks = units.map(({ key, name }) => ({
    title: name,
    rows: unitTable(all, [{ key, label: name }], key, identity).rows(shown, UNIT_LEADERS),
  }));
  const half = Math.ceil(blocks.length / 2);
  return {
    columns: [{ label: "Rating", kind: "heat", primary: true }],
    layout: [blocks.slice(0, half), blocks.slice(half)],
  };
}

export const TABLE_HEIGHT = 925;
// The poster's height less its table rows: frame, title and column labels.
export const TABLE_CHROME = POSTER_SIZE.height - TABLE_HEIGHT;
// A block's title takes this share of a team row.
const TITLE_SHARE = 0.8;

const LABEL_SPACING = 1;
const TABLE_GAP = 24;
// The share frame's side padding.
export const FRAME_PADDING = 72;

// Barlow's digits and capitals run a little over half the type size wide.
export const textWidth = (chars: number, size: number) => Math.ceil(chars * size * 0.58);

// Ranked teams with every column of the ratings table, in one wide column or
// side by side, each a stack of optionally titled blocks. Type and logos scale
// to the rows, so a 32-team league and a 9-team conference both fill the frame.
export function renderRatingsPoster({
  league,
  title,
  context,
  note,
  columns,
  layout: original,
  landscape = false,
}: {
  league: string;
  title: string;
  context: string;
  // The footer line: what the numbers measure.
  note: string;
  columns: PosterColumn[];
  layout: PosterBlock[][];
  landscape?: boolean;
}) {
  // Split long rankings at the midpoint without re-ranking either half.
  const single = original.length === 1 && original[0].length === 1 ? original[0][0] : null;
  const half = single ? Math.ceil(single.rows.length / 2) : 0;
  const layout = landscape && single && !single.title && half >= 6
    ? [[{ rows: single.rows.slice(0, half) }], [{ rows: single.rows.slice(half) }]]
    : original;
  const frameWidth = landscape ? (layout.length > 1 ? 2048 : 1440) : POSTER_SIZE.width;
  const rows = layout.flat().flatMap((block) => block.rows);
  if (rows.length === 0) return NOT_FOUND();
  const wide = layout.length === 1;
  const lines = Math.max(
    ...layout.map((blocks) => blocks.reduce((sum, block) => sum + block.rows.length + (block.title ? TITLE_SHARE : 0), 0)),
  );
  const rowHeight = Math.min(64, Math.floor(TABLE_HEIGHT / lines));
  const labelSize = wide ? 15 : 14;
  const tableWidth = (frameWidth - FRAME_PADDING * 2 - TABLE_GAP * (layout.length - 1)) / layout.length;
  const longestName = Math.max(...rows.map((row) => row.team.length));
  // Everything that scales with the type size, and the width it takes.
  const sized = (size: number) => {
    const gap = wide ? Math.round(size * 0.5) : 6;
    const logo = Math.min(44, rowHeight - 6, Math.round(size * 1.6));
    const rankWidth = textWidth(2, size);
    // A cell is as wide as its longest value or its spaced-out label.
    const cells = columns.map((column, at) => {
      const chars = Math.max(...rows.map((row) => row.cells[at].text.length));
      const label = textWidth(column.label.length, labelSize) + column.label.length * LABEL_SPACING + 4;
      return Math.max(label, column.kind === "heat" ? textWidth(chars, size) + 18 : textWidth(chars, size - 2) + (column.kind === "change" ? size : 0));
    });
    const taken = rankWidth + logo + textWidth(longestName, size) + 8 + gap * (columns.length + 2) + cells.reduce((sum, width) => sum + width, 0);
    return { size, gap, logo, rankWidth, cells, taken };
  };
  // Type follows the row height, capped lower where a second table shares the
  // width, then steps down until the longest team name fits beside the columns.
  let fit = sized(Math.max(17, Math.min(wide ? 28 : 20, Math.round(rowHeight * 0.6))));
  while (fit.taken > tableWidth && fit.size > 17) fit = sized(fit.size - 1);
  const { size, gap, logo, rankWidth, cells, taken } = fit;
  // Width the longest team name leaves over is shared among the columns, so a
  // short table spreads across the frame instead of leaving one gap after the
  // names. A cell sits centered in its share and a heat fill grows partway.
  const spare = Math.max(0, Math.floor((tableWidth - taken) / columns.length));
  const slots = cells.map((width) => width + Math.min(spare, Math.round(width * 1.2)));
  const widths = cells.map((width, at) => (columns[at].kind === "heat" ? Math.min(slots[at], Math.round(width * 1.4)) : width));
  // A short table is a shorter image, so a small conference does not float in
  // an empty frame.
  const posterSize = { width: frameWidth, height: Math.min(POSTER_SIZE.height, TABLE_CHROME + Math.ceil(lines * rowHeight)) };
  return renderShareFrame({
    eyebrow: league,
    size: posterSize,
    headers: POSTER_HEADERS,
    body: (
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <PosterTitle title={title} context={context} />
        <div style={{ display: "flex", gap: TABLE_GAP }}>
          {layout.map((blocks, at) => (
            <div key={at} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap, height: 30 }}>
                <div style={{ display: "flex", flex: 1 }} />
                {columns.map((column, i) => (
                  <div
                    key={column.label}
                    style={{
                      display: "flex",
                      width: slots[i],
                      justifyContent: "center",
                      fontSize: labelSize,
                      letterSpacing: LABEL_SPACING,
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                      color: column.primary ? C.white : C.gray,
                      fontWeight: column.primary ? 600 : 400,
                    }}
                  >
                    {column.label}
                  </div>
                ))}
              </div>
              {blocks.flatMap((block) => [
                block.title && (
                  <div
                    key={block.title}
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      height: Math.round(rowHeight * TITLE_SHARE),
                      paddingBottom: 6,
                      borderTop: `1.5px solid ${C.rule}`,
                      fontSize: 17,
                      fontWeight: 600,
                      letterSpacing: 1.5,
                      textTransform: "uppercase",
                    }}
                  >
                    {block.title}
                  </div>
                ),
                ...block.rows.map((row) => (
                  <div
                    key={`${block.title}-${row.key}`}
                    style={{ display: "flex", alignItems: "center", gap, height: rowHeight, borderTop: `1.5px solid ${C.rule}` }}
                  >
                    <div style={{ display: "flex", width: rankWidth, fontSize: size - 3, color: C.gray, justifyContent: "flex-end" }}>
                      {row.rank}
                    </div>
                    <ShareLogo team={row.logo} name={row.team} size={logo} />
                    <div style={{ flex: 1, fontSize: size, fontWeight: 600, ...ELLIPSIS }}>{row.team}</div>
                    {columns.map((column, i) => {
                      const cell = row.cells[i];
                      const direction = column.kind === "change" ? cell.text[0] : null;
                      const tone = direction === "+" ? C.positive : direction === "-" ? C.negative : C.gray;
                      return (
                        <div key={column.label} style={{ display: "flex", width: slots[i], justifyContent: "center" }}>
                          {column.kind === "heat" ? (
                            <div
                              style={{
                                display: "flex",
                                width: widths[i],
                                height: Math.min(rowHeight - 6, Math.round(size * 1.6)),
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: 5,
                                background: heatFill(cell.strength ?? null),
                                color: C.onFill,
                                fontSize: size - 1,
                                fontWeight: column.primary ? 600 : 400,
                              }}
                            >
                              {cell.text}
                            </div>
                          ) : (
                            <div style={{ display: "flex", width: widths[i], alignItems: "center", justifyContent: "flex-end", fontSize: size - 2, color: tone, whiteSpace: "nowrap" }}>
                              {(direction === "+" || direction === "-") && (
                                <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
                                  <path d={direction === "+" ? "M10 17V3M5 8L10 3L15 8" : "M10 3V17M5 12L10 17L15 12"} stroke={tone} strokeWidth="2" strokeLinecap="round" />
                                </svg>
                              )}
                              {cell.text}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )),
              ])}
            </div>
          ))}
        </div>
      </div>
    ),
    footer: <div style={{ display: "flex", maxWidth: 740, fontSize: 19, lineHeight: 1.3, color: C.gray }}>{note}</div>,
  });
}

export const GRADE_ROWS = 10;
const PORTRAIT = 68;

// Satori has no fallback for an image that fails to load, and college
// portraits are often missing, so each is fetched here and a miss shows the
// team logo instead.
export async function loadPortrait(url: string): Promise<string | null> {
  try {
    const res = await fetch(await resolveMlbHeadshotPath(url));
    const type = res.headers.get("content-type");
    if (!res.ok || !type?.startsWith("image/")) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

// A grade's place on the 20 to 80 scale, which stops 30 points either side of
// the average of 50.
export const gradeStrength = (grade: number) => Math.max(-1, Math.min(1, (grade - 50) / 30));

// One entry of a top-10 image: who it is, the line under the name, and the
// number it is ranked by as the page prints it, shaded by its strength (-1 to
// 1, the site's heat scale) or plain when the number has no better side. A
// ranking that publishes no number (an award forecast still in validation)
// leaves the cell out.
export interface LeaderRow {
  key: string;
  name: string;
  sub: string;
  // The portrait, tried first; a miss, or none, shows the team logo instead.
  portraitUrl: string | null;
  logo: TeamLogoSource | undefined;
  team: string;
  value: string | null;
  strength: number | null;
}

// A 20 to 80 grade as a leader row's value and the footer of a grade ranking.
export const gradeValue = (grade: number, text: string) => ({ value: text, strength: gradeStrength(grade) });
export const gradeFooter = (count: number) => `Top ${count} by grade · 20 to 80 scale · 50 is average`;

// The leaders of one ranking, ten to an image.
export async function renderLeadersPoster({
  league,
  title,
  context,
  rows,
  footer,
}: {
  league: string;
  title: string;
  context: string;
  rows: LeaderRow[];
  footer: string;
}) {
  if (rows.length === 0) return NOT_FOUND();
  const portraits = await Promise.all(rows.map((row) => (row.portraitUrl ? loadPortrait(row.portraitUrl) : null)));
  return renderShareFrame({
    eyebrow: league,
    size: POSTER_SIZE,
    headers: POSTER_HEADERS,
    body: (
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <PosterTitle title={title} context={context} />
        <div style={{ display: "flex", flexDirection: "column", padding: "4px 22px", borderRadius: 22,
          border: `2px solid ${C.rule}`, background: C.card }}>
          {rows.map((row, i) => (
            <LeaderLine key={row.key} rank={i + 1} row={row} portrait={portraits[i]} />
          ))}
        </div>
      </div>
    ),
    footer: (
      <div style={{ display: "flex", fontSize: 20, color: C.gray }}>{footer}</div>
    ),
  });
}

// One candidate of a vote forecast: who it is, the lines under the name (the
// favorite shows all of them, the rest the first), and the predicted share as
// a fraction and as printed.
export interface ForecastRow {
  key: string;
  name: string;
  sub: string;
  detail: string[];
  // The favorite's portrait is drawn large, so it takes its own size.
  portraitUrl: (size: number) => string | null;
  logo: TeamLogoSource | undefined;
  team: string;
  share: number;
  value: string;
}

const HERO_PORTRAIT = 168;
const FORECAST_PORTRAIT = 52;
const FORECAST_ROW = 72;
const SHARE_BAR = 250;
const SHARE_VALUE = 104;

function Portrait({ src, row, size }: { src: string | null; row: ForecastRow; size: number }) {
  if (!src) return <ShareLogo team={row.logo} name={row.team} size={size} />;
  return (
    <div style={{ display: "flex", width: size, height: size, borderRadius: size / 2, overflow: "hidden", background: C.rule }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws only <img>; next/image cannot render in an ImageResponse */}
      <img src={src} width={size} height={size} alt="" style={{ objectFit: "contain" }} />
    </div>
  );
}

const shareLabel = { fontSize: 16, letterSpacing: 1.5, textTransform: "uppercase", color: C.gray } as const;

// A vote forecast's leaders: the favorite in a panel of its own, the rest as
// bars against the favorite's share, so the gap between them reads at a glance.
export async function renderForecastPoster({
  league,
  title,
  context,
  shareLabel: label,
  rows,
  footer,
}: {
  league: string;
  title: string;
  context: string;
  // What the share measures, over the favorite's number and the bars.
  shareLabel: string;
  rows: ForecastRow[];
  footer: string;
}) {
  if (rows.length === 0) return NOT_FOUND();
  const [favorite, ...rest] = rows;
  const portraits = await Promise.all(
    rows.map((row, i) => {
      const url = row.portraitUrl(i === 0 ? HERO_PORTRAIT * 2 : FORECAST_PORTRAIT * 2);
      return url ? loadPortrait(url) : null;
    }),
  );
  const scale = favorite.share > 0 ? SHARE_BAR / favorite.share : 0;
  return renderShareFrame({
    eyebrow: league,
    size: POSTER_SIZE,
    headers: POSTER_HEADERS,
    body: (
      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <PosterTitle title={title} context={context} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 30,
            padding: "26px 30px",
            borderRadius: 16,
            background: blend(C.carbon, C.green, 0.1),
            border: `1.5px solid ${blend(C.carbon, C.green, 0.4)}`,
          }}
        >
          <Portrait src={portraits[0]} row={favorite} size={HERO_PORTRAIT} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 6, minWidth: 0 }}>
            <div style={{ ...shareLabel, color: C.green, fontWeight: 600 }}>Favorite</div>
            <div style={{ fontWeight: 600, ...tightLine(50) }}>{favorite.name}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24, color: C.white }}>
              <ShareLogo team={favorite.logo} name={favorite.team} size={30} />
              {favorite.sub}
            </div>
            {favorite.detail.slice(0, 2).map((line) => (
              <div key={line} style={{ fontSize: 21, color: C.gray, ...ELLIPSIS }}>
                {line}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
            <div style={{ fontSize: 80, fontWeight: 600, lineHeight: 1, color: C.green }}>{favorite.value}</div>
            <div style={shareLabel}>{label}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "flex-end", paddingBottom: 8 }}>
            <div style={{ display: "flex", width: SHARE_BAR + 18 + SHARE_VALUE, ...shareLabel }}>{label}</div>
          </div>
          {rest.map((row, i) => (
            <div key={row.key} style={{ display: "flex", alignItems: "center", gap: 18, height: FORECAST_ROW, borderTop: `1.5px solid ${C.rule}` }}>
              <div style={{ display: "flex", width: 30, fontSize: 24, color: C.gray, justifyContent: "flex-end" }}>{i + 2}</div>
              <Portrait src={portraits[i + 1]} row={row} size={FORECAST_PORTRAIT} />
              <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 28, fontWeight: 600, ...ELLIPSIS }}>{row.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 19, color: C.gray, ...ELLIPSIS }}>
                  <ShareLogo team={row.logo} name={row.team} size={20} />
                  {[row.sub, ...row.detail.slice(0, 1)].join(" · ")}
                </div>
              </div>
              <div style={{ display: "flex", width: SHARE_BAR, height: 14, borderRadius: 7, background: C.grid }}>
                <div style={{ width: Math.max(4, Math.round(row.share * scale)), height: "100%", borderRadius: 7, background: C.green }} />
              </div>
              <div style={{ display: "flex", width: SHARE_VALUE, justifyContent: "flex-end", fontSize: 28, fontWeight: 600 }}>{row.value}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    footer: <div style={{ display: "flex", fontSize: 20, color: C.gray }}>{footer}</div>,
  });
}

// The leaders of one position as the football and hockey player grades pages
// list them. The position comes from the URL, so one the sport does not grade
// is a 404.
export function renderGradesPoster({
  league,
  position,
  context,
  grades,
  teams,
}: {
  league: string;
  position: string;
  context: string;
  grades: PositionGrades;
  teams: GradeTeam[];
}) {
  const group = POSITION_ORDER.find((key) => key.toLowerCase() === position.toLowerCase());
  if (!group) return NOT_FOUND();
  const logoOf = new Map(teams.map((t) => [t.team, t]));
  // The index is ranked best grade first.
  const leaders = grades.index.filter((row) => row.positionGroup === group && row.grade != null).slice(0, GRADE_ROWS);
  return renderLeadersPoster({
    league,
    title: `${league} Player Grades | ${POSITION_LABELS[group] ?? group}`,
    context,
    footer: gradeFooter(leaders.length),
    rows: leaders.map((row) => {
        const unit = isUnitRow(row.athleteId);
        return {
          key: row.athleteId,
          name: unit ? `${row.team} offensive line` : row.name,
          sub: `${unit ? "Unit" : row.team} · ${formatNumber(row.games, 0)} games`,
          portraitUrl: unit ? null : (row.headshotUrl ?? cfbPlayerHeadshotUrl(row.athleteId, 160)),
          logo: logoOf.get(row.team),
          team: row.team,
          ...gradeValue(row.grade!, formatGrade(row.grade)),
        };
      }),
  });
}

function LeaderLine({ rank, row, portrait }: { rank: number; row: LeaderRow; portrait: string | null }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, height: 90, borderTop: `${rank > 1 ? 1.5 : 0}px solid ${C.rule}` }}>
      <div style={{ display: "flex", width: 34, fontSize: 26, color: C.gray, justifyContent: "flex-end" }}>{String(rank).padStart(2, "0")}</div>
      {portrait ? (
        <div
          style={{
            display: "flex",
            width: PORTRAIT,
            height: PORTRAIT,
            borderRadius: PORTRAIT / 2,
            overflow: "hidden",
            background: C.rule,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws only <img>; next/image cannot render in an ImageResponse */}
          <img src={portrait} width={PORTRAIT} height={PORTRAIT} alt="" style={{ objectFit: "contain" }} />
        </div>
      ) : (
        <ShareLogo team={row.logo} name={row.team} size={PORTRAIT} />
      )}
      <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 2 }}>
        <div style={{ fontSize: 32, fontWeight: 600, ...ELLIPSIS }}>{row.name}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 21, color: C.gray }}>
          {portrait && <ShareLogo team={row.logo} name={row.team} size={24} />}
          {row.sub}
        </div>
      </div>
      {row.value != null && (
        <div style={{ display: "flex", justifyContent: "flex-end", color: leaderColor(row.strength),
          fontSize: 36, fontWeight: 600, whiteSpace: "nowrap" }}>
          {row.value}
        </div>
      )}
    </div>
  );
}
