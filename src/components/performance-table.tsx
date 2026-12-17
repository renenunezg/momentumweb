import type { ReactNode } from "react";
import { formatPct } from "@/lib/utils";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { SignedBar } from "./signed-bar";

// A column supplies both the desktop heading and the label in a stacked row.
export function PerformanceTable<T>({ caption, rows, rowKey, columns, summary, featured, weekly = false }: {
  caption: string;
  rows: T[];
  rowKey: (row: T) => string;
  columns: { label: string; short?: string; cell: (row: T) => ReactNode }[];
  summary?: (row: T) => boolean;
  featured?: T;
  weekly?: boolean;
}) {
  return (
    <Table className="results-table performance-table" data-columns={columns.length} data-weekly={weekly || undefined}>
      <TableCaption className="sr-only">{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          {columns.map(({ label, short }) => (
            <TableHead key={label} aria-label={short ? label : undefined}>
              {short ? <><span className="week-wide">{label}</span><span className="week-narrow">{short}</span></> : label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(row => (
          <TableRow key={rowKey(row)} data-summary={summary?.(row)} data-featured={row === featured || undefined}>
            {columns.map(({ label, cell }) => (
              <TableCell key={label} data-label={label}>{cell(row)}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function WeekLabel({ label, latest, thin }: {
  label: string;
  latest: boolean;
  thin: boolean;
}) {
  const week = /^(?:(\d{4}) )?Week (\d+)$/.exec(label);
  return (
    <>
      {week ? <>
        <span className="week-wide">{label}</span>
        <span className="week-narrow">{week[2]}</span>
      </> : label}
      {thin && <span className="sample-tag" title="Small sample">
        <span className="week-wide">Small sample</span>
        <sup aria-label="Small sample">†</sup>
      </span>}
      {week?.[1] && <span className="week-narrow week-year">{week[1]}</span>}
      {latest && <span className="weekly-label">Latest<span className="week-wide"> graded</span></span>}
    </>
  );
}

export function ErrorGap({ value, extent }: { value: number | null; extent: number }) {
  return <SignedBar className="error-gap" value={value} digits={2} extent={extent} tone="semantic" lowerIsBetter />;
}

export function PerformanceRate({ value }: { value: number | null }) {
  if (value == null) return "–";
  return (
    <span className="performance-rate">
      <span aria-hidden="true" className="h-1.5 rounded-full bg-muted">
        <span className="measure-fill block h-full rounded-full bg-primary" style={{ width: `${value * 100}%` }} />
      </span>
      {formatPct(value)}
    </span>
  );
}
