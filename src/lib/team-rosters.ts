// The By team view of the player grades pages, shared by every sport: each
// sport's page maps its graded players into roster rows, and this groups them
// into teams with one team score.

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
