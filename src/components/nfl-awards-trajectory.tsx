"use client";

import { RaceChart } from "./race-chart";
import { useMemo } from "react";
import { trajectorySeries } from "@/lib/nfl-awards-format";
import type { AwardBoard, AwardTrajectoryPoint } from "@/lib/nfl-awards-types";

export function NflAwardsTrajectory({ points, leaders, publishable }: { points: AwardTrajectoryPoint[]; leaders: AwardBoard[]; publishable: boolean }) {
  const { data, players } = useMemo(() => trajectorySeries(points, leaders), [points, leaders]);
  if (data.length < 2) return <p className="text-sm text-muted-foreground">The race chart needs at least two weekly snapshots.</p>;
  return <RaceChart data={data} title="Award forecast"
    note={`Top ${players.length} in Week ${data[data.length-1].week}.${publishable ? "" : " The model withholds win probabilities."}`}
    players={players.map((player,i) => ({
      ...player, portrait:leaders[i].headshot_url, rank:leaders[i].predicted_rank,
      team:[leaders[i].team,leaders[i].position].filter(Boolean).join(" · "),
    }))} />;
}
