import type { GameMatchup } from "@/lib/types";

interface SummaryStatsProps {
  matchups: GameMatchup[];
  gameCount?: number;
}

export function SummaryStats({ matchups, gameCount = matchups.length }: SummaryStatsProps) {

  const mlPlays = new Set<string>();
  const rlPlays = new Set<string>();
  const totalsGames = new Set<number>();
  for (const m of matchups) {
    if (m.away.ev_flag !== "No Play") mlPlays.add(`${m.game_pk}-away`);
    if (m.home.ev_flag !== "No Play") mlPlays.add(`${m.game_pk}-home`);
    if (m.away.run_line_ev_flag !== "No Play") rlPlays.add(`${m.game_pk}-away`);
    if (m.home.run_line_ev_flag !== "No Play") rlPlays.add(`${m.game_pk}-home`);
    if (m.away.total_play !== "No Play" || m.home.total_play !== "No Play") {
      totalsGames.add(m.game_pk);
    }
  }

  const stats = [
    { label: "Games", value: gameCount },
    { label: "ML", value: mlPlays.size },
    { label: "RL", value: rlPlays.size },
    { label: "Totals", value: totalsGames.size },
  ];

  return <SlateSummary stats={stats} />;
}

export function SlateSummary({ stats }: { stats: { label: string; value: number }[] }) {
  return (
    <dl className="forward-panel grid auto-cols-fr grid-flow-col divide-x overflow-hidden text-center">
      {stats.map((stat) => (
        <div key={stat.label} className="min-w-0 px-1 py-2 sm:flex sm:items-baseline sm:justify-center sm:gap-3">
          <dt className="type-eyebrow text-muted-foreground">
            {stat.label}
          </dt>
          <dd className="type-subsection tabular-nums">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
