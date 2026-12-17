import { ArrowDown, ArrowUp } from "lucide-react";
import { formatSigned } from "@/lib/utils";

export function RatingMovement({ value, digits = 1 }: { value: number | null | undefined; digits?: number }) {
  const text = formatSigned(value, digits);
  // Derive direction from the displayed precision so a rounded zero stays neutral.
  const up = text.startsWith("+");
  if (!up && !text.startsWith("-")) return <span className="tabular-nums">{text}</span>;
  const Arrow = up ? ArrowUp : ArrowDown;
  return (
    <span className={`inline-flex items-center gap-0.5 align-middle font-semibold tabular-nums ${up ? "text-positive" : "text-negative"}`}>
      <Arrow aria-hidden="true" className="size-3 sm:size-3.5" strokeWidth={2.5} />
      {text}
    </span>
  );
}
