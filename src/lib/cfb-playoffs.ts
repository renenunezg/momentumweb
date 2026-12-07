export interface CfbPlayoffTeam {
  id: number;
  team: string;
  conference: string;
  ap_rank: number | null;
  wins: number;
  losses: number;
  conference_wins: number;
  conference_losses: number;
  playoff: number;
  bye: number;
  champion: number;
  conference_champion: number;
  conference_title_game: number;
  expected_wins: number;
  expected_losses: number;
  selection_sensitivity: number;
  dependence_tiebreak_sensitivity: number;
  quarterfinal: number;
  semifinal: number;
  final: number;
}
export interface CfbPlayoffGame {
  id: number;
  home_id: number;
  away_id: number;
  date: string;
  home_win_probability: number;
  neutral: boolean;
  provisional: boolean;
}
// One game of the filled bracket. The better seed is listed first. A completed
// game carries its final score and advances its real winner; any other game
// advances the model favorite.
export interface CfbBracketGame {
  round: (typeof CFB_ROUNDS)[number];
  home: number;
  away: number;
  home_seed: number;
  away_seed: number;
  home_win_probability: number;
  winner: number;
  score: { home: number; away: number } | null;
}
export interface CfbPlayoffSlot {
  seed: number;
  team_id: number;
  conference_champion: boolean;
}
export interface CfbPlayoffPayload {
  schema_version: 2;
  season: number;
  status: string;
  // "selected" once the committee announces the field; before that the field
  // is one simulated outcome.
  stage: "projected" | "selected";
  model: string;
  model_as_of: string;
  results_as_of: string;
  ap_week: number;
  draws: number;
  team_columns: string[];
  teams: unknown[][];
  game_columns: string[];
  games: unknown[][];
  opponent_names: Record<string, string>;
  bracket: CfbPlayoffSlot[];
  path: CfbBracketGame[];
  limitations: string[];
}
export interface CfbPlayoffForecast {
  teams: CfbPlayoffTeam[];
  games: CfbPlayoffGame[];
  names: Map<number, string>;
  byId: Map<number, CfbPlayoffTeam>;
}
// Each bye seed with the first-round game whose winner it hosts, as [home,
// away, bye]. The first two paths meet in one semifinal and the last two in the
// other.
export const CFB_BRACKET_PATHS = [
  [8, 9, 1],
  [5, 12, 4],
  [7, 10, 2],
  [6, 11, 3],
] as const;
export const CFB_ROUNDS = [
  "First round",
  "Quarterfinal",
  "Semifinal",
  "Championship",
] as const;
const ROUND_GAMES = [4, 4, 2, 1];

// The filled bracket by round, in path order: quarterfinal j hosts the winner of
// first-round game j, and semifinal k takes quarterfinals 2k and 2k + 1.
export function cfbBracketRounds(path: CfbBracketGame[]): CfbBracketGame[][] {
  return CFB_ROUNDS.map((round) => path.filter((g) => g.round === round));
}
// The stage a game's winner reaches, in bracket order.
const STAGES = ["quarterfinal", "semifinal", "final", "champion"] as const;
export type CfbStage = (typeof STAGES)[number];
const ROUND_STAGE = Object.fromEntries(
  CFB_ROUNDS.map((round, i) => [round, STAGES[i]]),
) as Record<CfbBracketGame["round"], CfbStage>;
// Whether completed games already decide a team's stage: "Yes" once it won its
// way there, "Out" once it lost before it, null while it is still open.
export function cfbSettledStage(
  path: CfbBracketGame[],
  team: number,
  stage: CfbStage,
): "Yes" | "Out" | null {
  for (const g of path) {
    if (!g.score || (g.home !== team && g.away !== team)) continue;
    const reached = STAGES.indexOf(ROUND_STAGE[g.round]);
    if (g.winner === team && reached === STAGES.indexOf(stage)) return "Yes";
    if (g.winner !== team && reached <= STAGES.indexOf(stage)) return "Out";
  }
  return null;
}
const TEAM_COLUMNS = [
  "id",
  "team",
  "conference",
  "ap_rank",
  "wins",
  "losses",
  "conference_wins",
  "conference_losses",
  "playoff",
  "bye",
  "champion",
  "conference_champion",
  "conference_title_game",
  "expected_wins",
  "expected_losses",
  "selection_sensitivity",
  "dependence_tiebreak_sensitivity",
  "quarterfinal",
  "semifinal",
  "final",
];
const GAME_COLUMNS = [
  "id",
  "home_id",
  "away_id",
  "date",
  "home_win_probability",
  "neutral",
  "provisional",
];
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("Expected an object");
  return value as Record<string, unknown>;
}
function string(value: unknown): string {
  if (typeof value !== "string" || !value.trim() || value.length > 1000)
    throw Error("Invalid text");
  return value;
}
function number(
  value: unknown,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  )
    throw Error("Invalid number");
  return value;
}
function integer(
  value: unknown,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
): number {
  const n = number(value, min, max);
  if (!Number.isSafeInteger(n)) throw Error("Invalid integer");
  return n;
}
function fail(what: string): never {
  throw Error(`Invalid ${what}`);
}
function boolean(value: unknown): boolean {
  if (typeof value !== "boolean") throw Error("Invalid flag");
  return value;
}
function date(value: unknown): string {
  const s = string(value);
  if (!Number.isFinite(Date.parse(s)) || !/(Z|[+-]\d\d:\d\d)$/.test(s))
    throw Error("Invalid date");
  return s;
}
function array(value: unknown, min: number, max: number): unknown[] {
  if (!Array.isArray(value) || value.length < min || value.length > max)
    throw Error("Invalid list");
  return value;
}
function rows(
  columns: unknown,
  values: unknown,
  expected: string[],
  min: number,
  max: number,
) {
  const keys = array(columns, expected.length, expected.length).map(string);
  if (
    new Set(keys).size !== keys.length ||
    expected.some((k) => !keys.includes(k))
  )
    throw Error("Invalid columns");
  return array(values, min, max).map((value) => {
    const row = array(value, keys.length, keys.length);
    return Object.fromEntries(keys.map((key, i) => [key, row[i]]));
  });
}
const probability = (n: unknown) => number(n, 0, 1);
function unique(ids: number[]) {
  if (new Set(ids).size !== ids.length) throw Error("Duplicate identity");
}
function mass(values: number[], target: number) {
  if (Math.abs(values.reduce((a, b) => a + b, 0) - target) > 1e-7)
    throw Error("Invalid probability total");
}

export function decodeCfbPlayoffs(
  payload: CfbPlayoffPayload,
): CfbPlayoffForecast {
  const teams: CfbPlayoffTeam[] = rows(
    payload.team_columns,
    payload.teams,
    TEAM_COLUMNS,
    12,
    200,
  ).map((t) => ({
    id: integer(t.id, 1),
    team: string(t.team),
    conference: string(t.conference),
    ap_rank: t.ap_rank === null ? null : integer(t.ap_rank, 1, 25),
    wins: integer(t.wins, 0, 20),
    losses: integer(t.losses, 0, 20),
    conference_wins: integer(t.conference_wins, 0, 20),
    conference_losses: integer(t.conference_losses, 0, 20),
    playoff: probability(t.playoff),
    bye: probability(t.bye),
    champion: probability(t.champion),
    conference_champion: probability(t.conference_champion),
    conference_title_game: probability(t.conference_title_game),
    expected_wins: number(t.expected_wins, 0, 20),
    expected_losses: number(t.expected_losses, 0, 20),
    selection_sensitivity: probability(t.selection_sensitivity),
    dependence_tiebreak_sensitivity: probability(
      t.dependence_tiebreak_sensitivity,
    ),
    quarterfinal: probability(t.quarterfinal),
    semifinal: probability(t.semifinal),
    final: probability(t.final),
  }));
  unique(teams.map((t) => t.id));
  const byId = new Map(teams.map((t) => [t.id, t]));
  const names = new Map(
    Object.entries(object(payload.opponent_names)).map(([id, name]) => [
      integer(Number(id), 1),
      string(name),
    ]),
  );
  for (const t of teams) {
    names.set(t.id, t.team);
    if (
      t.bye > t.quarterfinal ||
      t.quarterfinal > t.playoff ||
      t.semifinal > t.quarterfinal ||
      t.final > t.semifinal ||
      t.champion > t.final ||
      t.conference_champion > t.conference_title_game
    )
      throw Error("Inconsistent probabilities");
  }
  mass(
    teams.map((t) => t.playoff),
    12,
  );
  mass(
    teams.map((t) => t.bye),
    4,
  );
  for (const [key, total] of [
    ["quarterfinal", 8],
    ["semifinal", 4],
    ["final", 2],
    ["champion", 1],
  ] as const)
    mass(
      teams.map((t) => t[key]),
      total,
    );
  for (const conf of new Set(teams.map((t) => t.conference))) {
    const members = teams.filter((t) => t.conference === conf);
    mass(
      members.map((t) => t.conference_champion),
      conf === "Independent" ? 0 : 1,
    );
    mass(
      members.map((t) => t.conference_title_game),
      conf === "Independent" ? 0 : 2,
    );
  }
  const games: CfbPlayoffGame[] = rows(
    payload.game_columns,
    payload.games,
    GAME_COLUMNS,
    0,
    2000,
  ).map((g) => ({
    id: integer(g.id, 1),
    home_id: integer(g.home_id, 1),
    away_id: integer(g.away_id, 1),
    date: date(g.date),
    home_win_probability: probability(g.home_win_probability),
    neutral: boolean(g.neutral),
    provisional: boolean(g.provisional),
  }));
  unique(games.map((g) => g.id));
  for (const g of games)
    if (
      g.home_id === g.away_id ||
      !names.has(g.home_id) ||
      !names.has(g.away_id) ||
      (!byId.has(g.home_id) && !byId.has(g.away_id))
    )
      throw Error("Unknown matchup");
  games.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  unique(payload.bracket.map((s) => s.team_id));
  unique(payload.bracket.map((s) => s.seed));
  for (const s of payload.bracket)
    if (!byId.has(s.team_id)) throw Error("Unknown bracket team");
  checkPath(payload);
  // A completed game settles the next stage for both teams.
  for (const g of payload.path) {
    if (!g.score) continue;
    const loser = g.winner === g.home ? g.away : g.home;
    if (
      byId.get(g.winner)?.[ROUND_STAGE[g.round]] !== 1 ||
      byId.get(loser)?.[ROUND_STAGE[g.round]] !== 0
    )
      throw Error("Odds disagree with a completed playoff game");
  }
  if (
    payload.stage === "selected" &&
    teams.some(
      (t) => t.playoff !== (payload.bracket.some((s) => s.team_id === t.id) ? 1 : 0),
    )
  )
    throw Error("A selected field is certain");
  return { teams, games, names, byId };
}

function advancing(g: CfbBracketGame): number {
  if (!g.score) return g.home_win_probability >= 0.5 ? g.home : g.away;
  if (g.score.home === g.score.away) throw Error("Tied playoff game");
  return g.score.home > g.score.away ? g.home : g.away;
}

// Replay the filled bracket: pairings follow the seeds, completed games advance
// their winners and every other game its favorite.
function checkPath({ bracket, path }: CfbPlayoffPayload) {
  const team = new Map(bracket.map((s) => [s.seed, s.team_id]));
  const seed = new Map(bracket.map((s) => [s.team_id, s.seed]));
  const rounds = cfbBracketRounds(path);
  if (rounds.some((games, r) => games.length !== ROUND_GAMES[r]))
    throw Error("Incomplete bracket path");
  for (const g of path)
    if (
      g.home_seed !== seed.get(g.home) ||
      g.away_seed !== seed.get(g.away) ||
      g.home_seed >= g.away_seed ||
      g.winner !== advancing(g)
    )
      throw Error("Invalid bracket game");
  const [first, quarters, semis] = rounds.map((games) => games.map((g) => g.winner));
  const expected = [
    ...CFB_BRACKET_PATHS.map(([h, a]) => [team.get(h)!, team.get(a)!]),
    ...CFB_BRACKET_PATHS.map(([, , bye], j) => [team.get(bye)!, first[j]]),
    [quarters[0], quarters[1]],
    [quarters[2], quarters[3]],
    semis,
  ];
  const same = (a: number[], b: number[]) =>
    a.length === 2 && b.length === 2 && new Set([...a, ...b]).size === 2;
  if (
    rounds.flat().some((g, i) => !same([g.home, g.away], expected[i]))
  )
    throw Error("Bracket path does not follow the seeds");
}

// Keep the compact representation across the server/client boundary. Expanded
// schedules are derived in the viewer, never serialized once per team.
export function parseCfbPlayoffPayload(
  input: unknown,
): CfbPlayoffPayload | null {
  try {
    const p = object(input);
    if (p.schema_version !== 2) return null;
    const payload: CfbPlayoffPayload = {
      schema_version: 2,
      season: integer(p.season, 2026, 2100),
      status: string(p.status),
      stage: p.stage === "selected" ? "selected" : p.stage === "projected" ? "projected" : fail("stage"),
      model: string(p.model),
      model_as_of: date(p.model_as_of),
      results_as_of: date(p.results_as_of),
      ap_week: integer(p.ap_week, 1, 20),
      draws: integer(p.draws, 1000),
      team_columns: array(
        p.team_columns,
        TEAM_COLUMNS.length,
        TEAM_COLUMNS.length,
      ).map(string),
      teams: array(p.teams, 12, 200).map((r) =>
        array(r, TEAM_COLUMNS.length, TEAM_COLUMNS.length),
      ),
      game_columns: array(
        p.game_columns,
        GAME_COLUMNS.length,
        GAME_COLUMNS.length,
      ).map(string),
      games: array(p.games, 0, 2000).map((r) =>
        array(r, GAME_COLUMNS.length, GAME_COLUMNS.length),
      ),
      opponent_names: Object.fromEntries(
        Object.entries(object(p.opponent_names)).map(([id, name]) => [
          id,
          string(name),
        ]),
      ),
      bracket: array(p.bracket, 12, 12).map((value) => {
        const s = object(value);
        return {
          seed: integer(s.seed, 1, 12),
          team_id: integer(s.team_id, 1),
          conference_champion: boolean(s.conference_champion),
        };
      }),
      path: array(p.path, 11, 11).map((value) => {
        const g = object(value);
        const round = CFB_ROUNDS.find((r) => r === g.round);
        if (!round) throw Error("Invalid round");
        return {
          round,
          home: integer(g.home, 1),
          away: integer(g.away, 1),
          home_seed: integer(g.home_seed, 1, 12),
          away_seed: integer(g.away_seed, 1, 12),
          home_win_probability: probability(g.home_win_probability),
          winner: integer(g.winner, 1),
          score:
            g.home_points == null && g.away_points == null
              ? null
              : {
                  home: integer(g.home_points, 0, 200),
                  away: integer(g.away_points, 0, 200),
                },
        };
      }),
      limitations: array(p.limitations, 0, 30).map(string),
    };
    if (Date.parse(payload.model_as_of) > Date.parse(payload.results_as_of))
      return null;
    decodeCfbPlayoffs(payload);
    return payload;
  } catch {
    return null;
  }
}

// Record and AP rank ride on the playoff forecast, which carries them for
// every FBS team, keyed by team id as one short label.
export function cfbStandings(payload: CfbPlayoffPayload): Record<number, string> {
  return Object.fromEntries(
    decodeCfbPlayoffs(payload).teams.map((t) => [
      t.id,
      `${t.wins}-${t.losses}${t.ap_rank != null ? ` · AP ${t.ap_rank}` : ""}`,
    ]),
  );
}
