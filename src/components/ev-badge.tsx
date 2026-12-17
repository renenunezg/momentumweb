import { TablePrediction, type Forecast } from "./matchup";
import type { ModelOutput } from "@/lib/types";

interface EvBadgeProps {
  game: Forecast;
  prediction: ModelOutput;
}

function fmtKelly(v: number | null): string {
  if (v == null || v <= 0) return "";
  return `${(v * 100).toFixed(1)}%`;
}

function fmtSpread(v: number | null): string {
  if (v == null) return "RL";
  return v > 0 ? `+${v}` : `${v}`;
}

export function EvBadge({ prediction, game }: EvBadgeProps) {
  const ml = prediction.ev_flag !== "No Play";
  const rl = prediction.run_line_ev_flag !== "No Play";
  const isOver = prediction.total_play === "Over";
  const isUnder = prediction.total_play === "Under";
  const variance = prediction.high_variance_flag === "Yes";

  const hasAny = ml || rl || isOver || isUnder || variance;
  if (!hasAny) return null;

  const kelly = fmtKelly(prediction.kelly_quarter_ml);
  const totalLine = prediction.total != null ? ` ${prediction.total}` : "";

  return (
    <div className="flex items-center justify-end gap-1 font-mono text-xs font-medium whitespace-nowrap">
      {ml && (
        <TablePrediction game={game} market="Moneyline" team={prediction.team}>
          <span className="text-primary">{kelly || "ML"}</span>
          {kelly && <span className="text-[10px] font-normal text-muted-foreground">Kelly</span>}
        </TablePrediction>
      )}
      {rl && (
        <TablePrediction game={game} market="Run line" team={prediction.team}>
          <span className="text-accent-blue">{fmtSpread(prediction.spread)}</span>
          <span className="text-[10px] font-normal text-muted-foreground">RL</span>
        </TablePrediction>
      )}
      {isOver || isUnder ? (
        <TablePrediction game={game} market="Total runs">
          <span className="text-accent-amber">{isOver ? "O" : "U"}{totalLine}</span>
          <span className="text-[10px] font-normal text-muted-foreground">O/U</span>
        </TablePrediction>
      ) : variance ? <span className="text-negative">VAR</span> : null}
    </div>
  );
}
