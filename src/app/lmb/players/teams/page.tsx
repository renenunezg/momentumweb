import type { Metadata } from "next";
import { LMB_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import { TeamRostersPage } from "@/components/team-rosters-page";
import type { TeamLogoSource } from "@/components/team-logo";
import { lmbTeamCode, lmbTeamLogo, lmbTeamName } from "@/lib/lmb";
import { fetchLmbPlayerRatings } from "@/lib/lmb-data";
import { lmbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { MLB_POSITION_ORDER } from "@/lib/player-values";
import { BASEBALL_TEAM_COPY, buildTeamRosters } from "@/lib/team-rosters";

// Every read here is expired by the revalidation webhook when its table is
// published, and nothing on the page depends on the clock, so the week is only
// a backstop.
export const revalidate = 604800;

export async function generateMetadata(): Promise<Metadata> {
  const { rows } = await fetchLmbPlayerRatings();
  const year = rows[0]?.grade_season ?? new Date().getFullYear();
  return {
    title: `LMB Player Grades by Team ${year}`,
    description: `Every Liga Mexicana de Béisbol club's graded players with each one's projected grade and WAR for ${year}, and the club's total projected WAR.`,
  };
}

export default async function LmbTeamRostersPage() {
  // A failed read throws so ISR keeps the last good page.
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
  const updatedAt = rows.reduce<string | null>((latest, row) => (latest == null || row.updated_at > latest ? row.updated_at : latest), null);

  return (
    <TeamRostersPage
      sections={LMB_PLAYER_SECTIONS}
      eyebrow={`Projecting the ${rows[0]?.grade_season} season`}
      asOf={updatedAt}
      schedule="Updates when the model is rescored"
      teams={teams}
      logos={logos}
      names={names}
      copy={{ ...BASEBALL_TEAM_COPY, warTip: "The sum of the projected WAR of every listed player, on the club he finished last season with." }}
    />
  );
}
