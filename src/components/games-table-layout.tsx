import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function GamesTableLayout({
  caption,
  projectionLabel,
  showTotals = false,
  children,
}: {
  caption: string;
  projectionLabel: "xR" | "xG";
  showTotals?: boolean;
  children: ReactNode;
}) {
  return (
    <Table className={showTotals ? "min-w-[48rem] table-fixed [&_th]:whitespace-normal [&_th]:text-balance" : undefined}>
      <TableCaption className="sr-only">{caption}</TableCaption>
      {showTotals && (
        <colgroup>
          <col className="w-[26%]" />
          <col className="w-[8%]" />
          <col className="w-[10%]" />
          <col className="w-[8%]" />
          <col className="w-[12%]" />
          <col className="w-[12%]" />
          <col className="w-[12%]" />
          <col className="w-[12%]" />
        </colgroup>
      )}
      <TableHeader>
        <TableRow>
          <TableHead>Team</TableHead>
          <TableHead className={showTotals ? "text-center" : "text-right"}>{projectionLabel}</TableHead>
          <TableHead className={showTotals ? "text-center" : "text-right"}>{showTotals ? "Pregame win" : "Win"}</TableHead>
          <TableHead className={showTotals ? "text-center" : "text-right"}>Edge</TableHead>
          <TableHead className={showTotals ? "text-center" : "text-right"}>Model / Book</TableHead>
          <TableHead className={showTotals ? "text-center" : "text-right"}>{showTotals ? "ML prediction" : "Prediction"}</TableHead>
          {showTotals && (
            <>
              <TableHead className="border-l border-border text-center">Proj. total</TableHead>
              <TableHead className={showTotals ? "text-center" : "text-right"}>Total prediction</TableHead>
            </>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>{children}</TableBody>
    </Table>
  );
}

export function GameMatchupHeader({
  away,
  home,
  hasPlay = false,
  columnCount = 6,
  banded = false,
  status,
  detail,
}: {
  away: string;
  home: string;
  hasPlay?: boolean;
  columnCount?: number;
  banded?: boolean;
  status: ReactNode;
  detail: ReactNode;
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={columnCount} className={cn("whitespace-normal border-t",
        banded ? "border-rule-strong bg-muted py-2 shadow-[inset_3px_0_var(--primary)]"
          : "border-border pt-[var(--table-group-gap)] pb-1")}>
        {/* Keep the matchup visible while numeric columns scroll on mobile. */}
        <div className={cn("sticky left-0 flex max-w-full flex-wrap gap-y-1 md:w-full",
          banded ? "w-[calc(100vw-3.5rem)] items-center gap-x-2" : "w-[calc(100vw-2.5rem)] items-baseline justify-between gap-x-3")}>
          <div className={banded ? "contents" : "flex flex-wrap items-center gap-2"}>
            <span className={cn("text-sm font-semibold", hasPlay && "text-primary")}>
              {away} @ {home}
            </span>
            <span aria-live="polite" className="contents">{status}</span>
          </div>
          <span className={cn("min-w-0 text-xs font-normal text-muted-foreground", banded && "ml-auto")}>{detail}</span>
        </div>
      </TableCell>
    </TableRow>
  );
}
