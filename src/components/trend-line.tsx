"use client";

import { Line, type LineProps } from "recharts";
import type { ChartTheme } from "@/lib/chart-theme";

type TrendLineProps = Pick<LineProps, "name" | "dot" | "strokeWidth" | "strokeDasharray" | "strokeLinecap"> & {
  dataKey: string;
  theme: ChartTheme;
  comparison?: boolean;
};

export function TrendLine({ theme, comparison, ...props }: TrendLineProps) {
  return (
    <Line
      type="monotone"
      stroke={theme[comparison ? "chart-comparison" : "chart-primary"]}
      strokeWidth={comparison ? 1.5 : 2}
      dot={false}
      activeDot={{ r: 4 }}
      connectNulls={false}
      isAnimationActive={false}
      {...props}
    />
  );
}
