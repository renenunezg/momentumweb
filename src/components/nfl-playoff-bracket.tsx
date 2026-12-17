"use client";

import type { ReactNode } from "react";
import { PlayoffTree } from "./playoff-tree";
import type { TeamLogoSource } from "./team-logo";
import type { NflPlayoffPayload, NflPlayoffTeam } from "@/lib/nfl-playoffs";

export function NflPlayoffBracket({ payload, byId, identities, onTeam, action }: {
  payload: NflPlayoffPayload;
  byId: Map<string, NflPlayoffTeam>;
  identities: Record<string, TeamLogoSource>;
  onTeam: (id: string) => void;
  action: ReactNode;
}) {
  return <PlayoffTree nfl action={action} onTeam={onTeam}
    labels={["Wild Card", "Divisional", "Conference", "Super Bowl"]}
    field={[...payload.bracket].sort((a,b) => a.conference.localeCompare(b.conference) || a.seed - b.seed).map(slot => {
      const t = byId.get(slot.team_id)!;
      return { id:t.id, team:t.team, seed:slot.seed, logo:identities[t.id],
        record: [t.wins,t.losses,...(t.ties ? [t.ties] : [])].join("-"),
        stages: [t.divisional,t.conference_game,t.super_bowl,t.champion] };
    })}
    rounds={["Wild Card","Divisional","Conference","Super Bowl"].map(round => payload.path.filter(g => g.round === round))}
    note="Projected seeds. Teams are reseeded after the Wild Card round. The Super Bowl is at a neutral site."
  />;
}
