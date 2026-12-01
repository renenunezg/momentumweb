import type { ReactNode } from "react";
import { InfoTip } from "@/components/info-tip";
import { cn } from "@/lib/utils";

// One headline number on a player card, the same tile in every sport's grades.
export function Headline({
  label,
  tip,
  tipLabel = `What is ${label}?`,
  value,
  sub,
  tone,
  className,
}: {
  label: string;
  tip: string;
  tipLabel?: string;
  value: string;
  sub: ReactNode;
  tone?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col items-center gap-1 text-center", className)}>
      {/* Inline rather than flex, so a label that wraps keeps its tip beside the last word. */}
      <span className="type-eyebrow text-balance text-muted-foreground">
        {label} <InfoTip text={tip} label={tipLabel} className="align-[-2px]" />
      </span>
      <span className={cn("font-mono text-xl font-bold tabular-nums leading-tight", tone)}>{value}</span>
      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{sub}</span>
    </div>
  );
}
