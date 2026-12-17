"use client";

import type { ReactNode } from "react";
import { PlayoffTree } from "./playoff-tree";
import type { TeamLogoSource } from "./team-logo";
import { cfbBracketRounds, type CfbPlayoffPayload, type CfbPlayoffTeam } from "@/lib/cfb-playoffs";

export type PlayoffIdentities = Record<number, TeamLogoSource>;
interface Props {
  payload: CfbPlayoffPayload;
  teams: Map<number, CfbPlayoffTeam>;
  identities: PlayoffIdentities;
  onTeam: (id: number) => void;
  action?: ReactNode;
}
export function CfbPlayoffBracket({ payload, teams, identities, onTeam, action }: Props) {
  return <PlayoffTree action={action} onTeam={onTeam}
    labels={["First round","Quarterfinal","Semifinal","CFP title"]}
    field={payload.bracket.map(slot => {
      const t = teams.get(slot.team_id)!;
      return { id:t.id, team:t.team, seed:slot.seed, logo:identities[t.id],
        record: [t.wins,t.losses].join("-"), stages: [t.quarterfinal,t.semifinal,t.final,t.champion] };
    })}
    rounds={cfbBracketRounds(payload.path)}
    note={`${payload.stage === "selected" ? "Committee seeds." : "Projected field."} The top four seeds have byes. Final scores replace probabilities for completed games. Favorites advance in the remaining matchups.`}
  />;
}
