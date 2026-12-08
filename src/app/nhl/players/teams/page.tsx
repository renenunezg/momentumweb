import type { Metadata } from "next";
import { NHL_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import { TeamRostersPage } from "@/components/team-rosters-page";
import { fetchNhlPositionGrades, fetchTeams, seasonLabel } from "@/lib/nhl";
import { teamRostersFromGrades } from "@/lib/position-grades";
import { NHL_TEAM_COPY } from "@/lib/team-rosters";

// Every read here is expired by the revalidation webhook when its table is
// published, and nothing on the page depends on the clock, so the week is only
// a backstop.
export const revalidate = 604800;

export async function generateMetadata(): Promise<Metadata> {
  const { season } = await fetchNhlPositionGrades();
  const year = seasonLabel(season ?? new Date().getFullYear());
  return {
    title: `NHL Player Grades by Team ${year}`,
    description: `Every NHL team's graded forwards, defensemen and goalies in ${year}, with each roster's average grade.`,
  };
}

export default async function NhlTeamRostersPage() {
  const [grades, teams] = await Promise.all([fetchNhlPositionGrades(), fetchTeams()]);
  return (
    <TeamRostersPage
      sections={NHL_PLAYER_SECTIONS}
      eyebrow={grades.season == null ? null : seasonLabel(grades.season)}
      asOf={grades.asOf}
      schedule="Updates Mondays and Thursdays"
      teams={teamRostersFromGrades(grades.index, null)}
      logos={Object.fromEntries([...teams.values()].map((t) => [t.team_abbr, { logo_light: t.logo_light, logo_dark: t.logo_dark }]))}
      copy={NHL_TEAM_COPY}
    />
  );
}
