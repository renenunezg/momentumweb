import { cn } from "@/lib/utils";

// The adjacent number is the accessible value. Each caller owns its scale.
export function MeasureBar({ percent, className }: { percent: number | null; className?: string }) {
  const width = Math.max(0, Math.min(100, percent ?? 0));
  return (
    <span aria-hidden="true" className={cn("block h-1.5 overflow-hidden rounded-full bg-grid", className)}>
      <span className="measure-fill block h-full rounded-full bg-primary" style={{ width: `${width}%` }} />
    </span>
  );
}
