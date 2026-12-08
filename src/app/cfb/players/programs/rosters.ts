import { cache } from "react";
import { CFB_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import { fetchCfbWarRows, fetchGradeTeams, fetchPositionGrades } from "@/lib/cfb";
import { teamRostersFromGrades } from "@/lib/position-grades";
import { FOOTBALL_TEAM_COPY, type TeamRostersData } from "@/lib/team-rosters";

// Throws on a failed read so ISR keeps the last good page.
export const loadCfbRosters = cache(async (): Promise<TeamRostersData> => {
  const [grades, teams] = await Promise.all([fetchPositionGrades(), fetchGradeTeams()]);
  const war = grades.season == null ? [] : await fetchCfbWarRows(grades.season);
  const season = String(grades.season ?? new Date().getFullYear());
  return {
    basePath: "/cfb/players/programs",
    sections: CFB_PLAYER_SECTIONS,
    league: "College Football",
    seasonLabel: season,
    eyebrow: `${season} · Through week ${grades.week}`,
    asOf: grades.asOf,
    schedule: "Updates after each Monday refresh",
    listDescription: `Every FBS program's graded players in ${season}, with each roster's average grade and total wins above replacement.`,
    teams: teamRostersFromGrades(grades.index, war),
    logos: Object.fromEntries(teams.map((t) => [t.team, { logo_light: t.logo_light, logo_dark: t.logo_dark }])),
    names: {},
    copy: { ...FOOTBALL_TEAM_COPY, groupLabel: "Conference", noun: "program" },
  };
});
