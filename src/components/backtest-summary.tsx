import type { SliceMetrics } from "@/lib/backtest-metrics";
import { formatNumber, formatPct, formatSigned } from "@/lib/utils";
import { KpiCard } from "@/components/kpi-card";
import { ErrorGap, PerformanceRate, PerformanceTable } from "./performance-table";

export function BacktestKpis({
  overall,
  gamesTooltip,
}: {
  overall: SliceMetrics;
  gamesTooltip: string;
}) {
  return (
    <div className="record-metrics grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
      <KpiCard label="Games graded" value={String(overall.games)} tooltip={gamesTooltip} />
      <KpiCard
        label="Model MAE"
        value={formatNumber(overall.modelMae, 2)}
        sub="points"
        tooltip="Average distance between predicted and actual home margin, in points. Lower is better."
      />
      <KpiCard
        label="Market MAE"
        value={formatNumber(overall.marketMae, 2)}
        sub="points"
        tooltip="Average distance between the closing spread and actual margin, in points. Lower is better."
      />
      <KpiCard
        label="Gap to market"
        value={formatSigned(overall.modelMae - overall.marketMae, 2)}
        sub="points (lower is better)"
        tooltip="Model error minus market error. Positive means the closing line was more accurate."
      />
      <KpiCard
        label="Model closer"
        value={formatPct(overall.modelBeatsMarket)}
        tooltip="Share of games where the model’s margin was closer to the actual margin than the closing spread. A tie counts as not closer."
      />
    </div>
  );
}

export function BacktestSeasonTable({
  bySeason,
  overall,
  caption = "Backtest accuracy by season",
}: {
  bySeason: SliceMetrics[];
  overall: SliceMetrics;
  caption?: string;
}) {
  const rows = [...bySeason, overall];
  const extent = Math.max(...rows.map(m => Math.abs(m.modelMae - m.marketMae)));
  return (
    <PerformanceTable
      caption={caption}
      rows={rows}
      rowKey={m => m.label}
      summary={m => m === overall}
      columns={[
        { label: "Season", cell: m => m.label },
        { label: "Games", cell: m => m.games },
        { label: "Model MAE", cell: m => formatNumber(m.modelMae, 2) },
        { label: "Market MAE", cell: m => formatNumber(m.marketMae, 2) },
        { label: "Gap", cell: m => <ErrorGap value={m.modelMae - m.marketMae} extent={extent} /> },
        { label: "Model closer", cell: m => <PerformanceRate value={m.modelBeatsMarket} /> },
        { label: "Bias", cell: m => formatSigned(m.bias, 2) },
      ]}
    />
  );
}
