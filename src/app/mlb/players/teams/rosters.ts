import { cache } from "react";
import { MLB_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import type { TeamLogoSource } from "@/components/team-logo";
import { fetchRosterValues } from "@/lib/mlb-players";
import { mlbTeamIdentity, mlbTeamName } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { MLB_POSITION_ORDER } from "@/lib/player-values";
import { BASEBALL_TEAM_COPY, buildTeamRosters, type TeamRostersData } from "@/lib/team-rosters";

// Throws on a failed read so ISR keeps the last good page.
export const loadMlbRosters = cache(async (): Promise<TeamRostersData> => {
  const rows = await fetchRosterValues();
  const teams = buildTeamRosters(
    rows.map((row) => ({
      id: String(row.player_id),
      name: row.player_name ?? String(row.player_id),
      team: row.team ?? "",
      position: row.position_group,
      headshotUrl: mlbPlayerHeadshotUrl(row.player_id),
      grade: row.grade,
      war: row.projected_war,
    })),
    { positionOrder: MLB_POSITION_ORDER, rankBy: "war" },
  );
  const logos: Record<string, TeamLogoSource> = {};
  const names: Record<string, string> = {};
  for (const { team } of teams) {
    const identity = mlbTeamIdentity(team);
    if (identity) logos[team] = { logo_light: identity.logo_light, logo_dark: identity.logo_dark };
    names[team] = mlbTeamName(team);
  }
  const season = String(rows[0]?.season ?? new Date().getFullYear());
  return {
    basePath: "/mlb/players/teams",
    sections: MLB_PLAYER_SECTIONS,
    league: "MLB",
    seasonLabel: season,
    eyebrow: `Projecting the ${season} season`,
    asOf: rows.reduce<string | null>((latest, row) => (latest == null || row.updated_at > latest ? row.updated_at : latest), null),
    schedule: "Updates nightly",
    listDescription: `Every MLB team's 40-man roster with each player's projected grade and WAR for ${season}, and the roster's total projected WAR.`,
    teams,
    logos,
    names,
    copy: { ...BASEBALL_TEAM_COPY, warTip: "The sum of the projected WAR of every player on the 40-man roster." },
  };
});
