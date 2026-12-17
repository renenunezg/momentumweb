"use client";

import { ZIndexLayer, usePlotArea, useXAxisInverseDataSnapScale } from "recharts";

// A touch click can arrive before Recharts sets its hover label. Resolve
// the week from the actual tap, including taps between two points.
export function WeekTarget({ onSelect }: { onSelect: (label: string | number) => void }) {
  const plot = usePlotArea();
  const weekAt = useXAxisInverseDataSnapScale();
  if (!plot || !weekAt) return null;
  return (
    <ZIndexLayer zIndex={1000}>
      <rect {...plot} fill="transparent" cursor="pointer" aria-hidden="true"
        onClick={event => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const week = weekAt(plot.x + (event.clientX - bounds.left) * plot.width / bounds.width);
          if (typeof week === "string" || typeof week === "number") onSelect(week);
        }} />
    </ZIndexLayer>
  );
}
