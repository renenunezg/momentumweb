// The By team view of the player grades pages, shared by every sport: each
// sport's loader maps its graded players into roster rows, and this groups them
// into teams with one team score. The list page links each team to its own page.

import type { TeamLogoSource } from "../components/team-logo.tsx";

export interface RosterPlayer {
  id: string;
  name: string;
  team: string;
  position: string;
  headshotUrl: string | null;
  grade: number | null;
  war: number | null;
  // A football offensive line, graded as one unit rather than a player.
  unit?: boolean;
}

// What a sport's By team page says about its numbers.
export interface TeamRostersCopy {
  // The WAR the sport publishes ("WAR", "Proj WAR"), or null for a sport without one.
  warLabel: string | null;
  warTip: string | null;
  // Decimals on a player's WAR: football's per-player WAR is a fraction of a win.
  warDigits: number;
  gradeTip: string;
  // The filter beside the team search: conference or division, when the sport has one.
  groupLabel?: string;
  // What the page calls a team: "program" in college football.
  noun?: string;
}

// Everything a sport's By team list and team pages render, from one loader.
export interface TeamRostersData {
  // The list page's path; a team page is this plus the team's slug.
  basePath: string;
  sections: readonly { href: string; label: string }[];
  // "NFL", "College Football": the start of each page title.
  league: string;
  // The season as the pages print it ("2026", "2026-27").
  seasonLabel: string;
  eyebrow: string;
  asOf: string | null;
  schedule: string;
  listDescription: string;
  teams: TeamRoster[];
  logos: Record<string, TeamLogoSource>;
  // Display names where the roster key is a code; a missing key shows the key.
  names: Record<string, string>;
  copy: TeamRostersCopy;
}

// One row of the list page: the team without its players, so the list ships
// no roster.
export interface TeamSummary {
  team: string;
  name: string;
  href: string;
  logo: TeamLogoSource | undefined;
  group: string | null;
  size: number;
  war: number | null;
  averageGrade: number | null;
}

// A team's URL segment: accents and punctuation dropped, so "San José State"
// is san-jose-state and "Texas A&M" is texas-a-m.
export function teamSlug(team: string): string {
  return team
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function teamSummaries(data: TeamRostersData): TeamSummary[] {
  return data.teams.map((t) => ({
    team: t.team,
    name: data.names[t.team] ?? t.team,
    href: `${data.basePath}/${teamSlug(t.team)}`,
    logo: data.logos[t.team],
    group: t.group,
    size: t.players.length,
    war: t.war,
    averageGrade: t.averageGrade,
  }));
}

const AVERAGE_GRADE_TIP = "The mean grade of its graded players. Each grade is relative to the player's position.";

export const FOOTBALL_TEAM_COPY = {
  warLabel: "WAR",
  warTip: "The sum of the season WAR of every listed player. Offensive linemen are graded only as a unit and carry no WAR.",
  warDigits: 2,
  gradeTip: AVERAGE_GRADE_TIP,
} satisfies Omit<TeamRostersCopy, "groupLabel">;

export const NHL_TEAM_COPY: TeamRostersCopy = {
  warLabel: null,
  warTip: null,
  warDigits: 1,
  gradeTip: `${AVERAGE_GRADE_TIP} Forwards, defensemen and goalies are each graded against their own position.`,
  groupLabel: "Division",
};

export const BASEBALL_TEAM_COPY = {
  warLabel: "Proj WAR",
  warDigits: 1,
  gradeTip: AVERAGE_GRADE_TIP,
} satisfies Omit<TeamRostersCopy, "warTip">;

export interface TeamRoster {
  team: string;
  group: string | null;
  players: RosterPlayer[];
  // The sum of the listed players' WAR, null when none of them has one.
  war: number | null;
  averageGrade: number | null;
  graded: number;
}

// Teams best first: by summed WAR where the sport publishes WAR, otherwise by
// average grade. Within a team, players follow the sport's position order and
// then grade. A player with no team (an MLB free agent) belongs to no roster.
export function buildTeamRosters(
  players: RosterPlayer[],
  {
    positionOrder,
    rankBy,
    groupOf = () => null,
  }: {
    positionOrder: readonly string[];
    rankBy: "war" | "grade";
    groupOf?: (team: string) => string | null;
  },
): TeamRoster[] {
  const byTeam = new Map<string, RosterPlayer[]>();
  for (const player of players) {
    if (!player.team) continue;
    const list = byTeam.get(player.team) ?? [];
    list.push(player);
    byTeam.set(player.team, list);
  }
  const place = (position: string) => {
    const i = positionOrder.indexOf(position);
    return i === -1 ? positionOrder.length : i;
  };
  const teams = [...byTeam].map(([team, list]): TeamRoster => {
    const grades = list.flatMap((p) => (p.grade == null ? [] : [p.grade]));
    const wars = list.flatMap((p) => (p.war == null ? [] : [p.war]));
    return {
      team,
      group: groupOf(team),
      players: list.sort(
        (a, b) =>
          place(a.position) - place(b.position) ||
          (b.grade ?? -Infinity) - (a.grade ?? -Infinity) ||
          (b.war ?? -Infinity) - (a.war ?? -Infinity) ||
          a.name.localeCompare(b.name),
      ),
      war: wars.length === 0 ? null : wars.reduce((sum, w) => sum + w, 0),
      averageGrade: grades.length === 0 ? null : grades.reduce((sum, g) => sum + g, 0) / grades.length,
      graded: grades.length,
    };
  });
  const score = (t: TeamRoster) => (rankBy === "war" ? t.war : t.averageGrade) ?? -Infinity;
  return teams.sort((a, b) => score(b) - score(a) || a.team.localeCompare(b.team));
}
