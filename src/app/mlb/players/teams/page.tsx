import type { Metadata } from "next";
import { MLB_PLAYER_SECTIONS } from "@/components/player-section-tabs";
import { TeamRostersPage } from "@/components/team-rosters-page";
import type { TeamLogoSource } from "@/components/team-logo";
import { fetchRosterValues } from "@/lib/mlb-players";
import { mlbTeamIdentity } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { MLB_POSITION_ORDER } from "@/lib/player-values";
import { BASEBALL_TEAM_COPY, buildTeamRosters } from "@/lib/team-rosters";

// The roster read is tagged, so the webhook expires it when player_values is
// published; the week is only a backstop.
export const revalidate = 604800;

export async function generateMetadata(): Promise<Metadata> {
  const rows = await fetchRosterValues();
  const year = rows[0]?.season ?? new Date().getFullYear();
  return {
    title: `MLB Player Grades by Team ${year}`,
    description: `Every MLB team's 40-man roster with each player's projected grade and WAR for ${year}, and the roster's total projected WAR.`,
  };
}

export default async function MlbTeamRostersPage() {
  // A failed read throws so ISR keeps the last good page.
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
  for (const { team } of teams) {
    const identity = mlbTeamIdentity(team);
    if (identity) logos[team] = { logo_light: identity.logo_light, logo_dark: identity.logo_dark };
  }
  const updatedAt = rows.reduce<string | null>((latest, row) => (latest == null || row.updated_at > latest ? row.updated_at : latest), null);

  return (
    <TeamRostersPage
      sections={MLB_PLAYER_SECTIONS}
      eyebrow={`Projecting the ${rows[0]?.season} season`}
      asOf={updatedAt}
      schedule="Updates nightly"
      teams={teams}
      logos={logos}
      copy={{ ...BASEBALL_TEAM_COPY, warTip: "The sum of the projected WAR of every player on the 40-man roster." }}
    />
  );
}
