import { cache } from "react";
import { LMB_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import type { TeamLogoSource } from "@/components/team-logo";
import { lmbTeamCode, lmbTeamLogo, lmbTeamName } from "@/lib/lmb";
import { fetchLmbPlayerRatings } from "@/lib/lmb-data";
import { lmbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { MLB_POSITION_ORDER } from "@/lib/player-values";
import { BASEBALL_TEAM_COPY, buildTeamRosters, type TeamRostersData } from "@/lib/team-rosters";

// Throws on a failed read so ISR keeps the last good page.
export const loadLmbRosters = cache(async (): Promise<TeamRostersData> => {
  const { rows } = await fetchLmbPlayerRatings();
  // A player the model no longer projects has neither a grade nor a projected WAR.
  const graded = rows.filter((row) => row.grade != null || row.proj_war != null);
  const teams = buildTeamRosters(
    graded.map((row) => ({
      id: String(row.player_id),
      name: row.name,
      team: lmbTeamCode(row.team_id ?? undefined) ?? "",
      position: row.pos,
      headshotUrl: lmbPlayerHeadshotUrl(row.player_id),
      grade: row.grade,
      war: row.proj_war,
    })),
    { positionOrder: MLB_POSITION_ORDER, rankBy: "war" },
  );
  const logos: Record<string, TeamLogoSource> = {};
  const names: Record<string, string> = {};
  for (const { team } of teams) {
    const logo = lmbTeamLogo(team);
    if (logo) logos[team] = logo;
    names[team] = lmbTeamName(team);
  }
  const season = String(rows[0]?.grade_season ?? new Date().getFullYear());
  return {
    basePath: "/lmb/players/teams",
    sections: LMB_PLAYER_SECTIONS,
    league: "LMB",
    seasonLabel: season,
    eyebrow: `Projecting the ${season} season`,
    asOf: rows.reduce<string | null>((latest, row) => (latest == null || row.updated_at > latest ? row.updated_at : latest), null),
    schedule: "Updates when the model is rescored",
    listDescription: `Every Liga Mexicana de Béisbol club's graded players with each one's projected grade and WAR for ${season}, and the club's total projected WAR.`,
    teams,
    logos,
    names,
    copy: { ...BASEBALL_TEAM_COPY, warTip: "The sum of the projected WAR of every listed player, on the club he finished last season with." },
  };
});
