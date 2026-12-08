import type { Metadata } from "next";
import { CFB_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import { TeamRostersPage } from "@/components/team-rosters-page";
import { fetchCfbWarRows, fetchGradeTeams, fetchPositionGrades } from "@/lib/cfb";
import { teamRostersFromGrades } from "@/lib/position-grades";
import { FOOTBALL_TEAM_COPY } from "@/lib/team-rosters";

// Every read here is expired by the revalidation webhook when its table is
// published, and nothing on the page depends on the clock, so the week is only
// a backstop.
export const revalidate = 604800;

export async function generateMetadata(): Promise<Metadata> {
  const { season } = await fetchPositionGrades();
  const year = season ?? new Date().getFullYear();
  return {
    title: `College Football Player Grades by Program ${year}`,
    description: `Every FBS program's graded players in ${year}, with each roster's average grade and total wins above replacement.`,
  };
}

export default async function CfbTeamRostersPage() {
  const [grades, teams] = await Promise.all([fetchPositionGrades(), fetchGradeTeams()]);
  const war = grades.season == null ? [] : await fetchCfbWarRows(grades.season);
  return (
    <TeamRostersPage
      sections={CFB_PLAYER_SECTIONS}
      eyebrow={`${grades.season} · Through week ${grades.week}`}
      asOf={grades.asOf}
      schedule="Updates after each Monday refresh"
      teams={teamRostersFromGrades(grades.index, war)}
      logos={Object.fromEntries(teams.map((t) => [t.team, t]))}
      copy={{ ...FOOTBALL_TEAM_COPY, groupLabel: "Conference", noun: "program" }}
    />
  );
}
