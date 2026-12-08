import { cache } from "react";
import { NHL_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import { fetchNhlPositionGrades, fetchTeams, seasonLabel } from "@/lib/nhl";
import { teamRostersFromGrades } from "@/lib/position-grades";
import { NHL_TEAM_COPY, type TeamRostersData } from "@/lib/team-rosters";

// Throws on a failed read so ISR keeps the last good page.
export const loadNhlRosters = cache(async (): Promise<TeamRostersData> => {
  const [grades, teams] = await Promise.all([fetchNhlPositionGrades(), fetchTeams()]);
  const season = seasonLabel(grades.season ?? new Date().getFullYear());
  const identities = [...teams.values()];
  return {
    basePath: "/nhl/players/teams",
    sections: NHL_PLAYER_SECTIONS,
    league: "NHL",
    seasonLabel: season,
    eyebrow: season,
    asOf: grades.asOf,
    schedule: "Updates Mondays and Thursdays",
    listDescription: `Every NHL team's graded forwards, defensemen and goalies in ${season}, with each roster's average grade.`,
    teams: teamRostersFromGrades(grades.index, null),
    logos: Object.fromEntries(identities.map((t) => [t.team_abbr, { logo_light: t.logo_light, logo_dark: t.logo_dark }])),
    names: Object.fromEntries(identities.map((t) => [t.team_abbr, t.team])),
    copy: NHL_TEAM_COPY,
  };
});
