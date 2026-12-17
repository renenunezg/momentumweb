"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Headline } from "./card-headline";
import { DownloadCardLink } from "./download-card-link";
import { PlayerRowDisclosure, PlayerRowHeader } from "./player-row-disclosure";
import { MeasureBar } from "./measure-bar";
import { Pager } from "./pager";
import { ToggleGroup } from "./toggle-group";

const CARD_ROWS = 10;

// Position posters cover the whole league. A cross-position search has no
// corresponding poster, but the individual card downloads still apply.
export function PositionPoster<T>({ sport, season, position, results, positionOf }: {
  sport: string;
  season?: number;
  position: string;
  results: T[] | null;
  positionOf: (row: T) => string;
}) {
  if (results?.length === 0) return null;
  const group = results ? positionOf(results[0]) : position;
  if (!group || results?.some(row => positionOf(row) !== group)) return null;
  const slug = group.toLowerCase();
  return (
    <DownloadCardLink
      href={`/${sport}/players/card/${slug}`}
      filename={`${sport}-${slug}-grades${season == null ? "" : `-${season}`}.png`}
      label={`${group} top 10 PNG`}
      className="h-10 border border-input bg-background px-3 text-foreground"
    />
  );
}

export function PlayerReport({ facts, children }: { facts: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-4 py-3">
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-border pb-3 type-meta text-muted-foreground">
        {facts}
      </div>
      {children}
    </div>
  );
}

// Both layouts use the same ordered, already-loaded batch of players.
// Keep the full sortable table available for cross-player analysis.
export function GradeBrowser<T>({
  rows, id, rank, identity, grade, gradeNote, games, detail, mobileRow, name,
  metricLabel = "Grade", metricTitle = "Grade 20–80", children,
  offset = 0, roster = rows, onNavigate,
}: {
  rows: T[];
  id: (row: T) => string | number;
  rank?: (row: T) => number;
  identity: (row: T) => ReactNode;
  grade: (row: T) => string;
  games?: (row: T) => number | null;
  metricLabel?: string;
  metricTitle?: string;
  gradeNote?: (row: T) => ReactNode;
  detail: (row: T, index: number) => ReactNode;
  children: ReactNode;
  offset?: number;
  roster?: T[];
  onNavigate?: (index: number) => void;
} & (
  | { mobileRow: (row: T, index: number) => ReactNode; name?: never }
  | { name: (row: T) => string; mobileRow?: never }
)) {
  const idPrefix = useId();
  const [expanded, expand] = useState<string | number | null>(null);
  const [view, setView] = useState<"cards" | "table">("cards");
  const [selected, select] = useState<number | string | null>(null);
  const found = rows.findIndex((row) => id(row) === selected);
  const index = Math.max(0, found);
  const start = Math.floor(index / CARD_ROWS) * CARD_ROWS;
  const player = rows[index];
  if (!player) return <div className="hidden md:block">{children}</div>;

  const batch = rows.slice(start, start + CARD_ROWS);
  const pager = (
    <Pager page={(offset + start) / CARD_ROWS} totalPages={Math.ceil(roster.length / CARD_ROWS)} onPage={page => {
      const first = page * CARD_ROWS;
      select(id(roster[first]));
      onNavigate?.(first);
    }} />
  );
  return <>
    <div className="forward-panel overflow-hidden md:hidden">
      <div className="flex min-h-10 items-center justify-between gap-1 px-2">
        <span className="type-meta text-muted-foreground">Tap a player for details</span>
        {pager}
      </div>
      <PlayerRowHeader hint={false} metricLabel={metricLabel} />
      {batch.map((row, i) => {
        if (mobileRow) return mobileRow(row, start + i);
        const key = id(row);
        const open = expanded === key;
        const panelId = `${idPrefix}-player-${key}`;
        return (
          <article key={key} aria-label={name(row)} className="min-w-0 border-b last:border-0">
            <PlayerRowDisclosure
              name={name(row)}
              rank={rank?.(row) ?? offset + start + i + 1}
              identity={identity(row)}
              grade={grade(row)}
              open={open}
              panelId={panelId}
              onToggle={() => expand(open ? null : key)}
            />
            <div id={panelId} hidden={!open} className="border-t px-3">
              {open && detail(row, start + i)}
            </div>
          </article>
        );
      })}
    </div>
    <div data-layout={view} className="grade-browser hidden space-y-3 md:block">
      <ToggleGroup label="Grade layout" variant="pill" value={view} onChange={setView}
        options={[{ key: "cards", label: "Player cards" }, { key: "table", label: "Full table" }]} />
      {view === "table" ? children : (
        <div className="grade-panels grid grid-cols-1 gap-x-4">
          {roster.length > 1 && (
            <div className="grade-roster forward-panel flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1 text-muted-foreground">
                <span className="type-eyebrow"># &nbsp; Player</span>
                {pager}
                <span className="type-eyebrow">{games && <span className="mr-5">GP</span>}{metricLabel}</span>
              </div>
              <div className="grade-list flex flex-1 flex-col" data-games={!!games} data-complete={batch.length === CARD_ROWS}>
                {batch.map((row, i) => (
                  <button key={id(row)} type="button" aria-pressed={start + i === index} onClick={() => select(id(row))}>
                    <span className="type-meta tabular-nums text-muted-foreground">{rank?.(row) ?? offset + start + i + 1}</span>
                    <div className="min-w-0">{identity(row)}</div>
                    {games && <span className="text-right type-meta text-muted-foreground">{games(row) ?? "–"}</span>}
                    <strong className="text-right tabular-nums">{grade(row)}</strong>
                  </button>
                ))}
              </div>
            </div>
          )}
          <article key={id(player)} className="forward-panel grade-detail">
            <div className="grade-heading flex items-center justify-between gap-2 border-b pb-3">
              <div className="min-w-0">{identity(player)}</div>
              <div className="shrink-0 border-l pl-4 text-right">
                <div className="type-eyebrow text-muted-foreground">{metricTitle}</div>
                <strong className="text-3xl font-semibold text-primary tabular-nums">{grade(player)}</strong>
                {gradeNote && <div className="type-meta text-muted-foreground">{gradeNote(player)}</div>}
              </div>
            </div>
            {detail(player, index)}
          </article>
        </div>
      )}
    </div>
  </>;
}

type GradeMetric = ComponentProps<typeof Headline>;

export function GradeMetrics({ metrics }: { metrics: GradeMetric[] }) {
  if (!metrics.length) return null;
  return (
    <div className={metrics.length === 4
      ? "grid grid-cols-2 gap-y-2 py-3 sm:grid-cols-4"
      : "grid grid-flow-col auto-cols-fr divide-x py-3"}>
      {metrics.map(({ label, value, sub, tip, tipLabel, tone }) => (
        <Headline key={label} label={label} value={value} sub={sub} tip={tip} tipLabel={tipLabel}
          tone={tone} className="row-span-3 grid grid-rows-subgrid items-end px-1 [&>span:last-child]:self-start" />
      ))}
    </div>
  );
}

export function GradeSummary({ name, metrics, inputs, stats, scale = [0, 100], actions, children }: {
  name: string;
  metrics: ReactNode;
  inputs: { label: string; value: number | null; tip?: string }[];
  stats: [string, string][];
  scale?: [number, number];
  actions: ReactNode;
  children: ReactNode;
}) {
  function strip(pairs: [string,string][]) {
    return <dl className="flex divide-x py-3 text-center tabular-nums">
      {pairs.map(([name, value]) => <div key={name} className="flex-1 px-1">
        <dt className="type-meta text-muted-foreground">{name}</dt>
        <dd className="text-lg font-semibold">{value}</dd>
      </div>)}
    </dl>;
  }
  const [min,max] = scale;
  const breakdownId = useId();
  return <>
    <div className="grade-main">
      {metrics}
      {inputs.length > 0 && <div className="grade-inputs border-y py-4">
        <div className="flex justify-between gap-2"><strong className="text-sm">Grade inputs</strong>
          <span className="type-meta text-muted-foreground">{min ? "Component grade" : "Position percentile"}</span>
        </div>
        <div className="input-line mt-2 type-meta text-muted-foreground">
          <span className="col-start-2 flex justify-between"><span>{min}</span><span>50</span><span>{max}</span></span>
        </div>
        {inputs.map(({label,value,tip}) => (
          <div className="input-line py-1.5 text-sm" key={label}>
            <span title={tip}>{label}</span>
            <div className="relative">
              <MeasureBar percent={value == null ? null : (value - min) * 100 / (max - min)} className="h-2 bg-muted" />
              <span className="absolute -inset-y-1 left-1/2 w-px bg-rule-strong" />
            </div>
            <span className="text-right font-semibold tabular-nums">{value == null ? "–" : Math.round(value)}</span>
          </div>
        ))}
      </div>}
      {stats.length > 0 && strip(stats)}
      <div className="grade-footer border-t pt-2">
        <a className="text-sm font-semibold text-primary hover:underline" href={`#${breakdownId}`}>All stats ↓</a>
        {actions}
      </div>
    </div>
    <section id={breakdownId} aria-label={`${name} full breakdown`} className="grade-breakdown mt-4 min-w-0 scroll-mt-4 md:p-5">
      <h2 className="type-subsection mb-3">{name} <span className="type-meta text-muted-foreground">Full breakdown</span></h2>
      {children}
    </section>
  </>;
}
