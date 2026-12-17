"use client";

import { useLayoutEffect, useRef } from "react";
import { ToggleGroup } from "./toggle-group";
import { RatingMovement } from "./rating-movement";
import { ReportTools } from "./report-tools";
import { TeamLogo, type TeamLogoSource } from "./team-logo";
import { formatNumber, formatSigned } from "@/lib/utils";

export function RatingView({ full, onChange }: { full: boolean; onChange: (full: boolean) => void }) {
  return (
    <ToggleGroup
      label="Ratings view"
      variant="pill"
      value={full ? "table" : "cards"}
      onChange={key => onChange(key === "table")}
      options={[{ key: "cards", label: "Team cards" }, { key: "table", label: "Full table" }]}
    />
  );
}

// Stacked layouts place the selected profile below the board.
export function revealTeam(row: HTMLTableRowElement) {
  const board = row.closest(".rating-grid");
  requestAnimationFrame(() => {
    const profile = board?.querySelector("aside");
    if (profile && getComputedStyle(profile).position !== "sticky") {
      profile.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  });
}

export function useRatingMotion(orderedRows: readonly unknown[], page: number, full: boolean) {
  const table = useRef<HTMLTableElement>(null);
  const previous = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const rows = table.current?.tBodies[0]?.rows;
    if (!rows || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = new Map<string, number>();
    for (const row of rows) {
      const key = row.dataset.team;
      if (!key) continue;
      const top = row.offsetTop;
      next.set(key, top);
      const diff = (previous.current.get(key) ?? top) - top;
      if (diff && Math.abs(diff) < 240) {
        row.animate([{ translate: `0 ${diff}px` }, { translate: "0 0" }],
          { duration: 255, easing: "cubic-bezier(.2,.7,.25,1)" });
      }
    }
    previous.current = next;
  }, [orderedRows, page, full]);
  return table;
}

type Metric = { label: string; value: number | null | undefined; digits?: number; movement?: boolean; percentile?: number };

export function RatingFocus({ team, logo, rank, metrics, note, context, breakdown, extras, compare }: {
  team: string;
  logo?: TeamLogoSource;
  rank: number;
  metrics: Metric[];
  note: string;
  context?: string;
  breakdown?: { label: string; value: number | null; rank: number; extent: number }[];
  extras?: { label: string; text: string }[];
  compare?: string;
}) {
  const headline = metrics.filter(m => m.percentile == null);
  return (
    <aside className="rating-profile forward-panel" aria-label="Selected team">
      <div className="flex items-center gap-4 border-b px-5 py-6">
        <span className="team-orbit">
          <TeamLogo team={logo} name={team} className="size-12" />
          <span className="leader-medal bg-primary text-center text-primary-foreground">#{rank}</span>
        </span>
        <div className="min-w-0">
          <div className="type-eyebrow text-muted-foreground">{context || "Overall rating"}</div>
          <h3 className="mt-1 text-xl leading-tight font-semibold tracking-tight">{team}</h3>
        </div>
      </div>
      {!!headline.length && <dl className="flex divide-x py-4 text-center tabular-nums">
        {headline.map(({label,value,digits,movement},i) => <div className="flex-1 px-1" key={label}>
          <dt className="type-meta text-muted-foreground">{label}</dt>
          <dd className={`mt-1 text-lg font-semibold ${i===0 ? "text-primary" : ""}`}>
            {movement ? <RatingMovement value={value} digits={digits} /> : formatNumber(value, digits)}
          </dd>
        </div>)}
      </dl>}
      <div className="space-y-3 px-5 py-3 text-sm tabular-nums">
        {breakdown && <>
          <div className="flex justify-between gap-2"><strong>Points above average</strong><span className="type-meta text-muted-foreground">Rank</span></div>
          {breakdown.map(({label,value,rank,extent}) => {
            const width = 50 * Math.min(1, Math.abs(value ?? 0) / extent);
            return <div key={label}>
              <div className="flex justify-between"><span>{label} <strong>{formatSigned(value)}</strong></span>{value != null && <strong>#{rank}</strong>}</div>
              <div className="relative my-1.5 h-2 rounded-full bg-muted">
                <div className="absolute -inset-y-1 left-1/2 w-px bg-rule-strong" />
                <div className={`measure-fill absolute h-full rounded-full ${(value ?? 0)<0 ? "reverse-fill right-1/2 bg-chart-comparison" : "left-1/2 bg-primary"}`} style={{ width: width+"%" }} />
              </div>
            </div>;
          })}
          <div className="flex justify-between type-meta text-muted-foreground"><span>−{breakdown[0].extent}</span><span>0</span><span>+{breakdown[0].extent}</span></div>
        </>}
        {metrics.filter(m => m.percentile != null).map(({ label, value, digits, percentile }) => (
          <div key={label}>
            <div className="flex justify-between gap-2"><span>{label}</span><strong>{formatNumber(value, digits)}</strong></div>
            <div className="mt-1.5 h-1.5 rounded-full bg-muted"><div className="measure-fill h-full rounded-full bg-primary" style={{ width: percentile + "%" }} /></div>
          </div>
        ))}
        {extras && <dl className="space-y-2 border-t pt-3">{extras.map(e=><div className="flex justify-between gap-2" key={e.label}><dt>{e.label}</dt><dd className="font-semibold">{e.text}</dd></div>)}</dl>}
        <p className="type-meta text-muted-foreground">{note}</p>
      </div>
      {compare && <a className="mx-5 flex justify-between border-t py-3 text-sm font-semibold text-primary hover:underline" href={compare}>Compare teams <span aria-hidden>↗</span></a>}
    </aside>
  );
}

// Relative standing uses the full comparison population even during a search.
// Ties occupy the midpoint of their shared range.
export function standingPercent<T>(rows: T[], key: (row: T) => number | null, selected: T, lower = false) {
  const value = key(selected);
  if (value == null) return;
  let total = 0, below = 0;
  for (const row of rows) {
    const v = key(row);
    if (v == null) continue;
    total++;
    if (v === value) below += .5;
    else if (lower ? v > value : v < value) below++;
  }
  if (total > 1) return Math.round((below - .5) / (total - 1) * 100);
}

export function RatingComparison<T extends { team: string }>({ rows, pair, logoFor, metrics, label, warning }: {
  rows: T[];
  pair: [T, T];
  logoFor: (team: T) => TeamLogoSource | undefined;
  metrics: { label: string; get: (team: T) => number | null; digits?: number; suffix?: string; lower?: boolean }[];
  label: string;
  warning: (team: T) => string | null;
}) {
  const values = metrics.map(({ label, get, digits, suffix, lower }) => ({
    label,
    sides: pair.map(row => {
      const v = get(row);
      return { value: v == null ? "–" : formatNumber(v, digits) + (suffix ?? ""), percentile: standingPercent(rows, get, row, lower) };
    }),
  }));
  const note = `Bars show relative standing among ${rows.length} teams. Longer bars indicate stronger performance.`;
  return (
    <section data-report aria-label="Team ratings comparison" className="forward-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
        <h2 className="type-eyebrow text-muted-foreground">{label}</h2>
        <ReportTools title={pair.map(t => t.team).join(" vs. ")} data={{ kind: "comparison", context: label, note, values }} />
      </div>
      <div className="grid grid-cols-2 gap-3 border-b p-4">
        {pair.map((row, i) => (
          <div key={row.team} className={i ? "text-right" : ""}>
            <span className="team-orbit"><TeamLogo team={logoFor(row)} name={row.team} className="size-10" /></span>
            <h3 className="mt-2 font-semibold sm:text-xl">{row.team}</h3>
            <p className="type-meta text-muted-foreground">Rank #{rows.indexOf(row) + 1}</p>
            {warning(row) && <p className="type-meta text-accent-amber">{warning(row)}</p>}
          </div>
        ))}
      </div>
      <div key={pair.map(row => row.team).join("/")} className="divide-y px-4">
        {values.map(({ label, sides }) => (
          <div className="grid grid-cols-[1fr_5rem_1fr] items-center gap-2 py-4 text-xs tabular-nums sm:grid-cols-[1fr_10rem_1fr] sm:text-sm" key={label}>
            <div className="col-start-2 row-start-1 text-center">{label}</div>
            {sides.map(({ value, percentile }, i) => (
              <div key={i} className={i ? "col-start-3 row-start-1 flex flex-row-reverse items-center gap-2" : "col-start-1 row-start-1 flex items-center gap-2"}>
                <span className="font-semibold sm:min-w-14">{value}</span>
                <span className="h-2 flex-1 rounded-full bg-muted">
                  <span className={i ? "measure-fill block h-full rounded-full bg-chart-comparison" : "measure-fill reverse-fill ml-auto block h-full rounded-full bg-primary"}
                    style={{ width: (percentile ?? 0) + "%" }} />
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="type-meta border-t p-4 text-muted-foreground">{note}</p>
    </section>
  );
}
