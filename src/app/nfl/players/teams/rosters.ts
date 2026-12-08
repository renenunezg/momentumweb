import { cache } from "react";
import { NFL_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import { fetchGradeTeams, fetchNflPositionGrades, fetchNflWarRows } from "@/lib/nfl";
import { teamRostersFromGrades } from "@/lib/position-grades";
import { FOOTBALL_TEAM_COPY, type TeamRostersData } from "@/lib/team-rosters";
import { supabaseNfl } from "@/lib/supabase";

async function fetchTeamNames(): Promise<Record<string, string>> {
  const { data, error } = await supabaseNfl.from("teams").select("team, team_abbr");
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((t) => [t.team_abbr, t.team]));
}

// Throws on a failed read so ISR keeps the last good page.
export const loadNflRosters = cache(async (): Promise<TeamRostersData> => {
  const [grades, teams, names] = await Promise.all([fetchNflPositionGrades(), fetchGradeTeams(), fetchTeamNames()]);
  const war = grades.season == null ? [] : await fetchNflWarRows(grades.season);
  const season = String(grades.season ?? new Date().getFullYear());
  return {
    basePath: "/nfl/players/teams",
    sections: NFL_PLAYER_SECTIONS,
    league: "NFL",
    seasonLabel: season,
    eyebrow: `${season} · Through week ${grades.week}`,
    asOf: grades.asOf,
    schedule: "Updates after each Tuesday refresh",
    listDescription: `Every NFL team's graded players in ${season}, with each roster's average grade and total wins above replacement.`,
    teams: teamRostersFromGrades(grades.index, war),
    logos: Object.fromEntries(teams.map((t) => [t.team, { logo_light: t.logo_light, logo_dark: t.logo_dark }])),
    names,
    copy: { ...FOOTBALL_TEAM_COPY, groupLabel: "Division" },
  };
});
