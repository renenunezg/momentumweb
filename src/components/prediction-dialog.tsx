"use client";

import { useRef, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { PickResult } from "@/lib/pick-result";
import { cn, formatPct, formatSigned, impliedProbability } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function signedEstimate(value: number | null, decimals: number) {
  if (value == null) return null;
  if (value !== 0 && Number(value.toFixed(decimals)) === 0) {
    const limit = (10 ** -decimals).toFixed(decimals);
    return value > 0 ? `<+${limit}` : `>-${limit}`;
  }
  return formatSigned(value, decimals);
}

export function pickThreshold(pick: PredictionPrice) {
  // Include pushes so break-even and win probability use the same scale.
  const breakEven =
    pick.price != null && pick.push_probability != null
      ? impliedProbability(pick.price) * (1 - pick.push_probability)
      : null;
  const probabilityEdge =
    pick.win_probability != null && breakEven != null
      ? (pick.win_probability - breakEven) * 100
      : null;
  return { breakEven, probabilityEdge, edgeLabel: signedEstimate(probabilityEdge, 1) };
}

export function pickResultLabel(result: PickResult, includeStatus = false) {
  const units = result.units == null ? "" : ` ${formatSigned(result.units, 2)}u`;
  const prefix = includeStatus && result.provisional ? "Provisional " : "";
  return prefix + result.outcome.toUpperCase() + units;
}

export function PickResultBadge({ result, compact = false }: { result: PickResult; compact?: boolean }) {
  return (
    <span className={cn(
      "mt-1 flex items-center rounded-md bg-muted tabular-nums",
      compact ? "flex-col px-1 py-1" : "justify-between gap-2 px-2.5 py-1.5",
      result.outcome === "win" && "bg-positive/10 text-positive",
      result.outcome === "loss" && "bg-negative/10 text-negative",
    )}>
      <strong className={compact ? "text-xs" : "flex items-center gap-2 text-base"}>
        {!compact && <span className="size-2 rounded-full bg-current" />}
        {pickResultLabel(result)}
      </strong>
      <span className={cn("font-medium", compact ? "text-[10px] leading-3" : "text-xs")}>
        {result.provisional ? "Provisional" : "Graded"}
      </span>
    </span>
  );
}

export function QualificationBadge({ children }: { children: ReactNode }) {
  return (
    <span className="-skew-x-6 rounded-[10px_5px] bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
      {children}
    </span>
  );
}

export type PredictionPrice = {
  price: number | null;
  win_probability: number | null;
  push_probability: number | null;
  expected_value_per_unit: number | null;
};

export function PredictionPricing({ pick, forecastOnly, probabilityLabel = "Model win probability" }: {
  pick: PredictionPrice;
  probabilityLabel?: string;
  forecastOnly?: boolean;
}) {
  const { breakEven, probabilityEdge, edgeLabel } = pickThreshold(pick);
  const profit = signedEstimate(pick.expected_value_per_unit, 3);
  const edgeColor =
    probabilityEdge != null && probabilityEdge > 0
      ? "text-positive"
      : "text-foreground";

  return (
    <>
      {!forecastOnly && <dl className="my-4 grid grid-cols-2 divide-x tabular-nums">
        <div>
          <dt className="text-xs text-muted-foreground">Edge over break-even</dt>
          <dd className={`mt-1 text-xl font-semibold tracking-tight min-[375px]:text-2xl ${edgeColor}`}>
            {edgeLabel == null ? <span className="text-sm">Not recorded</span> : <>{edgeLabel} <span className="text-sm">pp</span></>}
          </dd>
        </div>
        <div className="pl-3 sm:pl-5">
          <dt className="text-xs text-muted-foreground">Expected profit / 1u</dt>
          <dd className={`mt-1 text-xl font-semibold tracking-tight min-[375px]:text-2xl ${pick.expected_value_per_unit != null && pick.expected_value_per_unit > 0 ? "text-positive" : "text-foreground"}`}>
            {profit == null
              ? <span className="text-sm">Not recorded</span>
              : <>{profit} <span className="text-sm">u</span></>}
          </dd>
        </div>
      </dl>}
      <div className="space-y-3">
        {[
          { label: probabilityLabel, value: pick.win_probability, color: "bg-primary" },
          { label: "Needed to break even", value: breakEven, color: "bg-accent-blue" },
        ].map(({ label, value, color }) => (
          <div key={label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="text-xs text-muted-foreground">{label}</span>
              <span className="font-mono font-semibold tabular-nums">{value == null ? "Not recorded" : formatPct(value)}</span>
            </div>
            <div className="relative h-2.5 -skew-x-12 overflow-hidden rounded-[8px_4px] bg-muted" aria-hidden="true">
              {value != null && <div className={`h-full ${color}`} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />}
              <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-foreground/25" />
            </div>
          </div>
        ))}
      </div>
      {pick.push_probability != null && pick.push_probability > 0 && <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <span>Push chance <strong className="ml-1 font-mono font-medium text-foreground">{formatPct(pick.push_probability)}</strong></span>
        <span>Break-even adjusted for pushes</span>
      </div>}
    </>
  );
}

export function PredictionDialog({ league, description, trigger, children, className, compact = false, title = "Recorded prediction" }: {
  league: string;
  description: string;
  trigger: ReactNode;
  children: ReactNode;
  className?: string;
  compact?: boolean;
  title?: string;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  return (
    <Dialog>
      <DialogTrigger
        title={compact ? "Why this prediction" : undefined}
        aria-label={`Why this prediction · ${description}`}
        className={cn("group flex min-w-0 cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-ring", className)}
      >
        {trigger}
        {!compact && <span className="mt-1 flex items-center gap-1 text-[11px] font-normal text-muted-foreground group-hover:text-foreground print:hidden">
          Why this prediction <ArrowUpRight className="size-3" aria-hidden="true" />
        </span>}
      </DialogTrigger>
      <DialogContent ref={dialogRef} initialFocus={dialogRef} className="bg-card p-0 sm:p-0">
        <DialogTitle className="flex min-h-15 items-center gap-3 border-b px-4 pr-14 text-lg font-semibold tracking-tight sm:px-6">
          <span className="study-label type-eyebrow text-primary">{league.toUpperCase()}</span>
          {title}
        </DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
