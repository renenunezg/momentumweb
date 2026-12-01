// Display vocabulary for the position_traits tables of both football sports
// and the NHL. The names are what a fan reads on the card; the one-sentence
// explanations open from the info icon. The trait keys are the backends' and
// must stay in step with momentumcfb's and momentumnfl's position_traits_v1
// reports and momentumnhl's backend/players/pipeline.py.

export type GradeSport = "cfb" | "nfl" | "nhl";

// Football's groups, then hockey's: a page lists the ones its sport publishes.
export const POSITION_ORDER = ["QB", "RB", "WR", "TE", "OL", "DL", "LB", "DB", "P", "F", "D", "G"] as const;
export type PositionGroup = (typeof POSITION_ORDER)[number];

// A position whose code alone would not name it on the picker.
export const POSITION_LABELS: Partial<Record<PositionGroup, string>> = {
  F: "Forwards",
  D: "Defense",
  G: "Goalies",
};

const GRADE_TIP =
  "Projected talent on a 20 to 80 scale among qualified FBS players at the position this week. 50 is average; 10 points is one standard deviation. Quarterback, running back and defensive back grades include the talent level of the player's program. Early in the season, grades at every position except defensive back, offensive line and punter lean on last season's final grade, with a weight that fades to zero by week 13. The scale stops at 20 and 80. ± shows uncertainty. Scouts QB #5, say, is his rank among quarterbacks on the Scouting Grade big board for the next NFL draft, a scouts' view the grade does not use.";

const WAR_TIP =
  "Estimated wins above a replacement-level player at the position: points above replacement from opponent-adjusted play credit, at the league rate of about 50 points per win. Defensive value is understated because only tagged disruptions count.";

const NFL_GRADE_TIP =
  "Talent on a 20 to 80 scale among qualified NFL players at the position this week. 50 is average; 10 points is one standard deviation. The scale stops at 20 and 80. ± shows uncertainty.";

const NFL_WAR_TIP =
  "Estimated wins above a replacement-level player at the position, using opponent-adjusted credit on competitive plays and game leverage. Defensive plays are weighted by how closely each kind tracks a defender's on-field impact; coverage that never shows up on a tagged play is not counted.";

const NHL_GRADE_TIP =
  "Talent on a 20 to 80 scale among qualified NHL players at the position. Each player is placed by his rank there on a bell curve: 50 is the median and 10 points is one standard deviation, so about one player in six grades above 60 and one in forty above 70. Forwards, defensemen and goalies are each graded against their own position. A skater qualifies with 8 games this season (fewer in the opening weeks), a goalie with 4. The scale stops at 20 and 80. ± shows uncertainty, published for goalies only so far.";

export const NFL_VALUE_TIP =
  "What his projected wins are worth over the rest of his contract, in millions of this season's cap dollars, at the league's price of a win. A longer contract holds more value. ± is the range of the projection.";

export const NFL_SURPLUS_TIP =
  "His value minus the cash a team taking on his contract would still owe, cutting him in any later year where that is cheaper. Positive means the contract pays less than his wins are worth; it is colored only when the range clears zero. It is not a trade price: deadline buyers routinely pay picks for players with negative surplus.";

export const CFB_NIL_PRICE_TIP =
  "What landing him would cost in school revenue share for one season, from the College Sports Commission's 2026 pay at his position. Players are ranked by how strong a program the market would send them to: a portal entrant by his portal rating, everyone else by his production, which predicts it less well and is shown dimmed in the table and marked est. on the card. Third-party NIL comes on top. Above the 90th percentile of published pay the figure is extrapolated. ± is the range of where he would land.";

export const CFB_NIL_WORTH_TIP =
  "What his projected wins next season are worth: the same revenue-share pay, read at his rank in projected wins above replacement among quarterbacks. Quarterbacks only; at other positions the projection did not beat portal ratings.";

export const CFB_SCOUTS_TIP =
  "His rank among prospects at his position on the Scouting Grade big board for the next NFL draft: what scouts who watch him think, which the grade does not use. Only draft-eligible players on the board have one.";

export const CFB_EFFICIENCY_TIP =
  "Opponent-adjusted EPA per play he was credited on: the per-play side of what WAR adds up, so a high-volume offense does not raise it. Quarterbacks, running backs and receivers only.";

interface FormCopy {
  tip: string;
  sub: string;
}

const FOOTBALL_FORM: FormCopy = {
  tip: "Opponent-adjusted EPA per game over his last three games, less his per-game average for the season. Positive means a hot stretch. Needs at least four games.",
  sub: "last 3 vs season",
};

// Skater form is the raw per-game on-ice part of the grade: the grade itself
// comes from a two-season shift fit and cannot be split by game.
const SKATER_FORM: FormCopy = {
  tip: "Expected goals for minus against while he is on the ice at 5 on 5, per 60 minutes, over his last 10 games less the same for his season. Positive means a hot stretch. Needs at least 11 games.",
  sub: "xG +/- per 60, last 10 vs season",
};

const GOALIE_FORM: FormCopy = {
  tip: "Goals saved above expected per 60 minutes over his last 5 appearances less the same for his season. Positive means a hot stretch. Needs at least 6 appearances.",
  sub: "GSAx per 60, last 5 vs season",
};

export const CFB_NIL_SURPLUS_TIP =
  "Worth minus price. Positive means his projected wins are worth more than the market's read of him would cost.";

export const NFL_POSITION_RANK_TIP =
  "His place by grade among every graded player at his position this week, across the league and whatever filter is on.";

export const CFB_SPREAD_TIP =
  "Point spread rating: the points the model's line moves against his team if he is ruled out of a regular-season game. 0.36 plus 0.72 for each point per game his play adds over a replacement, times his share of the team's games, fit to closing lines on 2020 to 2023 starter absences. Each team's starting quarterback only: the market did not move on other positions' absences.";

export const NFL_SPREAD_TIP =
  "Point spread rating: the points the model's line for his team's next game gives up if he is ruled out. A quarterback is priced as the switch to the passer the forecast would start in his place; other players by their opponent-adjusted play credit above a replacement times their share of the team's recent games. The published line, half market, moves about half as far. Offensive linemen are priced only as a unit and have none, and kickers and punters are left out.";

// Copy that differs between the sports: who the percentile pool is, and how
// the grade and WAR explain themselves. A sport that publishes no WAR has no
// tip for it and the page shows no WAR. `tableTraits` names the trait columns
// of the desktop table where the first rows of the card are not the ones to show.
export const SPORT_COPY: Record<GradeSport, {
  pool: string;
  gradeTip: string;
  warTip: string | null;
  // A sport that publishes no PSR has no tip for it and the page shows none.
  spreadTip: string | null;
  // Likewise for form: the card shows it only where the model publishes it,
  // labelled with the window of the player's position.
  form: ((positionGroup: string) => FormCopy) | null;
  apiPath: string;
  groupLabel: string;
  tableTraits?: readonly string[];
}> = {
  cfb: { pool: "qualified FBS players", gradeTip: GRADE_TIP, warTip: WAR_TIP, spreadTip: CFB_SPREAD_TIP, form: () => FOOTBALL_FORM, apiPath: "/cfb/api/player-traits", groupLabel: "Conference" },
  nfl: { pool: "qualified NFL players", gradeTip: NFL_GRADE_TIP, warTip: NFL_WAR_TIP, spreadTip: NFL_SPREAD_TIP, form: () => FOOTBALL_FORM, apiPath: "/nfl/api/player-traits", groupLabel: "Division" },
  nhl: {
    pool: "qualified NHL players",
    gradeTip: NHL_GRADE_TIP,
    warTip: null,
    spreadTip: null,
    form: (positionGroup) => (positionGroup === "G" ? GOALIE_FORM : SKATER_FORM),
    apiPath: "/nhl/api/player-traits",
    groupLabel: "Division",
    tableTraits: ["offense", "defense"],
  },
};

export const TRAIT_LABELS: Record<string, { label: string; tip: string }> = {
  "epa.credit": {
    label: "EPA credit",
    tip: "Opponent-adjusted expected points added (EPA) credited to the player per game, with small samples pulled toward the position average.",
  },
  "qb.drive_engine": {
    label: "Late-down conversions",
    tip: "Conversions above expectation on third/fourth down and inside two minutes, adjusted for the defense.",
  },
  "qb.explosive": {
    label: "Deep completions",
    tip: "Completions of 20+ yards per dropback, adjusted for the defense.",
  },
  "qb.ball_security": {
    label: "Ball security",
    tip: "Turnovers risked per pass and run: every fumble whoever recovered it, and interceptions plus passes defenders got a hand on, each counted at the rate such plays become turnovers. Adjusted for the defense.",
  },
  "qb.sack_ball_security": {
    label: "Ball security when sacked",
    tip: "Fumbles per sack taken, whoever recovered them, adjusted for the defense.",
  },
  "qb.floor": {
    label: "Bad-game floor",
    tip: "20th-percentile game in adjusted EPA per dropback: performance on a bad day.",
  },
  "qb.legs": {
    label: "Rushing",
    tip: "Rushing success above situational expectation, adjusted for the defense.",
  },
  "qb.pressure_handling": {
    label: "Sack avoidance",
    tip: "Sack rate relative to teammates behind the same line, or the league if no teammate is available. Inferred.",
  },
  "qb.receiver_independence": {
    label: "Beyond his receivers",
    tip: "Value per target above the same receivers with other passers. Inferred; requires shared receivers.",
  },
  "rb.yards_over_expected": {
    label: "Yards over expected",
    tip: "Yards per carry above expectation for the situation and run defense.",
  },
  "rb.stuff_avoidance": {
    label: "Stuff avoidance",
    tip: "No-gain carries compared with teammates behind the same line in the same games. Inferred.",
  },
  "rb.breakaway": {
    label: "Breakaway runs",
    tip: "Share of carries gaining 10+ yards, adjusted for the defense.",
  },
  "rb.short_yardage": {
    label: "Short yardage",
    tip: "Conversions above expectation on third/fourth-and-2 or shorter, or inside the three-yard line.",
  },
  "rb.receiving": { label: "Receiving", tip: "Adjusted EPA per target when thrown to." },
  "rb.ball_security": {
    label: "Ball security",
    tip: "Win probability lost to fumbles per touch. Zero is best.",
  },
  "rb.line_independence": {
    label: "Beyond his line",
    tip: "EPA per carry compared with teammates in the same games. Inferred; helps account for blocking and scheme.",
  },
  "rec.target_share": {
    label: "Target share",
    tip: "Share of team targets in games played. Uses reception share when target data is incomplete.",
  },
  "rec.value_per_target": {
    label: "Value per target",
    tip: "Opponent-adjusted EPA per target; per catch when only receptions are available.",
  },
  "rec.explosive": {
    label: "Big catches",
    tip: "Catches of 20+ yards per target, adjusted for the defense.",
  },
  "rec.late_down": {
    label: "Late-down conversions",
    tip: "Third/fourth-down conversions per target above expectation, adjusted for the defense.",
  },
  "rec.qb_independence": {
    label: "Beyond his quarterback",
    tip: "Value per target compared with the same passer’s other targets in the same games. Inferred.",
  },
  "rec.room": {
    label: "Receiver room",
    tip: "Adjusted receiving EPA per game of his wide receiver and tight end teammates. Inferred; a target share earned beside strong receivers counts for more.",
  },
  "team.talent": {
    label: "Program talent",
    tip: "The roster talent composite of his program this season. Inferred; it describes the team, not the player. At quarterback, running back and defensive back, players on more talented rosters did better the next season than their production alone predicted.",
  },
  "def.havoc": {
    label: "Havoc",
    tip: "Tackles for loss, forced fumbles, breakups and interceptions per game, adjusted for the offense.",
  },
  "def.pass_rush": {
    label: "Pass rush",
    tip: "Win-probability value of sacks plus league-priced hurries, per game.",
  },
  "def.finishing": {
    label: "Finishing",
    tip: "Sacks divided by sacks plus hurries: how often pressure becomes a sack.",
  },
  "def.run_stop": {
    label: "Run stops",
    tip: "Non-sack tackles for loss per game, adjusted for the offense.",
  },
  "def.every_week": {
    label: "Every week",
    tip: "Share of games with a tackle for loss, sack, breakup, interception or forced fumble.",
  },
  "def.tackle_share": {
    label: "Tackle share",
    tip: "Share of team tackles in games played.",
  },
  "def.coverage": {
    label: "Coverage plays",
    tip: "Pass breakups and interceptions per game, adjusted for the offense.",
  },
  "def.ball_production": {
    label: "Ball production",
    tip: "Interceptions and pass breakups per game, adjusted for the offense.",
  },
  "def.run_support": {
    label: "Run support tackles",
    tip: "Solo tackles per game. More can mean more catches allowed; higher is not necessarily better.",
  },
  "def.impact": {
    label: "With vs without",
    tip: "Opponent-adjusted points allowed per play with vs without him, pulled toward zero. Inferred; requires a missed game.",
  },
  "def.pass_impact": {
    label: "Pass defense with vs without",
    tip: "Opponent-adjusted points allowed per pass play with vs without him. Inferred; requires a missed game.",
  },
  "ol.protection": {
    label: "Protection",
    tip: "Sacks allowed relative to league expectation for the unit’s dropbacks, adjusted for the defense. Unit measure.",
  },
  "ol.stuff_rate": {
    label: "Stuffs allowed",
    tip: "Opponent-adjusted share of carries held to no gain. Unit measure; higher means fewer stops.",
  },
  "ol.short_yardage": {
    label: "Short yardage",
    tip: "Short-yardage carries converted above expectation. Unit rating.",
  },
  "ol.line_yards": {
    label: "Line yards",
    tip: "Blocking’s estimated share of yards per carry, adjusted for the defense. Unit measure.",
  },
  "p.punt_average": {
    label: "Punt distance",
    tip: "Yards per punt above the league average through the previous week.",
  },
  "p.net": {
    label: "Net punting",
    tip: "Gross yards less return yards and 20 for each touchback, per punt.",
  },
  "p.fair_catch_share": {
    label: "Fair catches",
    tip: "Share of punts fair caught; a rough proxy for hang time.",
  },
  "p.no_return_share": {
    label: "No return",
    tip: "Share of punts with no return, including fair catches, downed punts, out-of-bounds punts and touchbacks.",
  },
};

// NFL-only traits, and NFL wording where the same trait is built from a
// different feed (quarterback hits rather than hurries, no player value v4).
const NFL_TRAIT_LABELS: Record<string, { label: string; tip: string }> = {
  "epa.credit": {
    label: "EPA credit",
    tip: "Opponent-adjusted EPA credited per game on competitive plays. Passers and receivers split passes; rushers own carries; tagged defenders share defensive credit.",
  },
  "qb.accuracy": {
    label: "Accuracy",
    tip: "Completion percentage above expectation for each throw, adjusted for the defense.",
  },
  "qb.legs": {
    label: "Rushing",
    tip: "Rushing success above situational expectation, adjusted for the defense.",
  },
  "qb.ball_security": {
    label: "Ball security",
    tip: "Win probability lost to interceptions and fumbles per dropback. Zero is best.",
  },
  "rec.yac_over_expected": {
    label: "Yards after catch",
    tip: "Yards after catch above expectation per reception, adjusted for the defense.",
  },
  "rec.target_share": {
    label: "Target share",
    tip: "Share of team targets on competitive plays in games played.",
  },
  "rec.value_per_target": { label: "Value per target", tip: "Adjusted EPA per target." },
  "def.havoc": {
    label: "Havoc",
    tip: "Tackles for loss, forced fumbles, passes defended and interceptions per game, adjusted for the offense.",
  },
  "def.pass_rush": {
    label: "Pass rush",
    tip: "Win-probability value of sacks plus quarterback hits valued at the median sack, per game.",
  },
  "def.finishing": {
    label: "Finishing",
    tip: "Sacks divided by sacks plus quarterback hits: how often pressure becomes a sack.",
  },
  "def.stops": {
    label: "Stops",
    tip: "Tackles, tackles for loss and sacks on plays that cost the offense expected points, per game. Opponent-adjusted.",
  },
  "def.coverage": {
    label: "Coverage plays",
    tip: "Passes defended and interceptions per game, adjusted for the offense.",
  },
  "def.ball_production": {
    label: "Ball production",
    tip: "Interceptions and passes defended per game, adjusted for the offense.",
  },
  "def.impact": {
    label: "With vs without",
    tip: "Expected points allowed per play with vs without him, pulled toward zero. Inferred; requires a missed game.",
  },
  "ol.protection": {
    label: "Protection",
    tip: "Sacks and QB hits allowed relative to league expectation for the unit’s dropbacks, adjusted for the defense. Unit measure.",
  },
  "p.punt_epa": {
    label: "Punt value",
    tip: "Expected points added per punt above the league average through the previous week. Credits pinning the opponent and charges return yards.",
  },
};

// The fitted ratings (NFL quarterbacks and running backs, version 2). Each
// measure's tip says how it is calculated; the card adds its measured
// reliability. Kinds: quality predicts future production, processing is what
// the passer does when the first read, the blitz or the pocket goes wrong,
// role is how much the coaching staff uses him, style repeats season to
// season but says nothing about production, noise does not repeat.
export const KIND_ORDER = ["quality", "processing", "role", "style", "noise"] as const;
export type MeasureKind = (typeof KIND_ORDER)[number];

export const KIND_LABELS: Record<MeasureKind, { label: string; tip: string }> = {
  quality: {
    label: "Quality",
    tip: "Repeatable measures that predict future production. Those marked grade contribute to the rating.",
  },
  processing: {
    label: "Processing",
    tip: "How the quarterback handles later reads, checkdowns and blitzes, from charted throws.",
  },
  role: {
    label: "Role",
    tip: "How much the player is used. Workload drives most of the running back rating.",
  },
  style: {
    label: "Style",
    tip: "How a player plays, not how well. A higher percentile does not mean better performance.",
  },
  noise: {
    label: "Noise",
    tip: "Swings from game to game more than it repeats, and does not help forecast the rest of the season, so it is shown but not graded.",
  },
};

// CFB publishes whether a trait contributes to the grade, but does not publish
// the NFL charting-based quality, processing, role, style and noise taxonomy.
export const CFB_SECTION_ORDER = ["grade_inputs", "context"] as const;

// A skater's value splits into the goals he adds and the goals he prevents.
// Each trait is in goals per 82 games above an average skater at his position
// and sits in its section in the order listed here; a goalie has one trait and
// no section. `short` is the name under the section's heading, which already
// says offense or defense.
const NHL_SECTION_ORDER = ["offense", "defense"] as const;
type NhlSection = (typeof NHL_SECTION_ORDER)[number];

const NHL_TRAITS: Record<string, { label: string; short?: string; tip: string; section: NhlSection | null }> = {
  offense: {
    label: "Offense",
    short: "Overall",
    tip: "Goals he adds per 82 games above an average skater at his position: even strength, power play and finishing together.",
    section: "offense",
  },
  even_strength_offense: {
    label: "Even-strength offense",
    short: "Even strength",
    tip: "His effect on his team's expected goals at 5-on-5 with linemates and opponents held constant, combined with his shot and point rates, times the 5-on-5 ice time he is getting. Goals per 82 games.",
    section: "offense",
  },
  power_play: {
    label: "Power play",
    tip: "His effect on his team's expected goals with the man advantage, times the power-play time he is getting. Goals per 82 games.",
    section: "offense",
  },
  shooting: {
    label: "Finishing",
    tip: "Goals his own shooting adds beyond the expected goals of his shots, from his finishing over his last three seasons pulled toward average. Goals per 82 games.",
    section: "offense",
  },
  defense: {
    label: "Defense",
    short: "Overall",
    tip: "Goals he prevents per 82 games above an average skater at his position: even strength and penalty kill together.",
    section: "defense",
  },
  even_strength_defense: {
    label: "Even-strength defense",
    short: "Even strength",
    tip: "His effect on opponents' expected goals at 5-on-5 with linemates and opponents held constant, times the 5-on-5 ice time he is getting. Goals prevented per 82 games.",
    section: "defense",
  },
  penalty_kill: {
    label: "Penalty kill",
    tip: "His effect on opponents' expected goals while shorthanded, times the penalty-kill time he is getting. Goals prevented per 82 games.",
    section: "defense",
  },
  goals_saved: {
    label: "Goals saved above expected",
    tip: "Goals saved per 60 minutes above what the shots he faced were expected to yield, weighted toward recent games, pulled toward average by how little he has played, and adjusted for age.",
    section: null,
  },
};
const NHL_TRAIT_ORDER = Object.keys(NHL_TRAITS);

export type TraitSection = MeasureKind | (typeof CFB_SECTION_ORDER)[number] | NhlSection;

export const SECTION_ORDER: Record<GradeSport, readonly TraitSection[]> = {
  cfb: CFB_SECTION_ORDER,
  nfl: KIND_ORDER,
  nhl: NHL_SECTION_ORDER,
};

// The section a trait sits in on the card: CFB splits grade inputs from
// context, the NFL publishes a kind for each fitted measure, and hockey's
// sections are the two halves of a skater's value.
export function traitSection(
  sport: GradeSport,
  trait: string,
  inGrade: boolean,
  kind: string | null | undefined
): TraitSection | null {
  if (sport === "cfb") return inGrade ? "grade_inputs" : "context";
  if (sport === "nhl") return NHL_TRAITS[trait]?.section ?? null;
  return isMeasureKind(kind) ? kind : null;
}

// A trait's place within its section where the sport fixes one; traits without
// a fixed place tie, and the card orders them by reliability and name.
export function traitRank(trait: string): number {
  return NHL_TRAIT_ORDER.indexOf(trait);
}

export const TRAIT_SECTION_LABELS: Record<TraitSection, { label: string; tip: string }> = {
  ...KIND_LABELS,
  offense: {
    label: "Offense",
    tip: "The goals he adds. Each bar is his percentile at the position in goals per 82 games above an average skater there.",
  },
  defense: {
    label: "Defense",
    tip: "The goals he prevents. Each bar is his percentile at the position in goals per 82 games above an average skater there; higher is better.",
  },
  grade_inputs: {
    label: "Grade inputs",
    tip: "Traits used in this position’s published grade.",
  },
  context: {
    label: "More context",
    tip: "Additional stats that do not contribute to this position’s grade. Not being graded does not by itself mean a stat is unreliable.",
  },
};

const NHL_SKATER_RATING = {
  label: "Impact",
  unit: "goals per 82 games",
  tip: "Goals he is worth per 82 games above an average skater at his position, offense plus defense. The grade places this number among qualified players at the position.",
  digits: 1,
};

// The number a rated position's grade ranks, shown beside it in its own units
// (to two decimals unless `digits` says otherwise).
export const RATING_LABELS: Record<string, { label: string; unit: string; tip: string; digits?: number }> = {
  F: NHL_SKATER_RATING,
  D: NHL_SKATER_RATING,
  G: {
    label: "Impact",
    unit: "goals saved per 60 min",
    tip: "Goals saved per 60 minutes above what the shots he faced were expected to yield, weighted toward recent games, pulled toward average by how little he has played, and adjusted for age. The grade places this number among qualified goalies. A goalie's results repeat less than a skater's, so his grade is the least certain on the page.",
  },
  QB: {
    label: "Forecast",
    unit: "EPA per dropback",
    tip: "Projected EPA per dropback for the rest of the season. The grade places that forecast among qualified QBs, bunched by the share of it that is still sample noise, with 50 set at the 32nd best: the fringe of a starting job. Grade ± is that uncertainty; the range is how far the rest-of-season result typically lands from the forecast.",
  },
  RB: {
    label: "Forecast",
    unit: "EPA over replacement per game",
    tip: "Projected EPA over a replacement back per game for the rest of the season: forecast efficiency per touch times his touches per game. Each efficiency measure pools his three previous seasons, weighted down steeply by age, and is pulled toward the league average until his sample supports it. The grade sets 50 at the 32nd best back. Efficiency repeats poorly, so the range is wide.",
  },
};

const RATED_MEASURE_LABELS: Record<string, { label: string; tip: string }> = {
  // Quarterback quality
  epa_db: { label: "EPA per dropback", tip: "Expected points added per competitive dropback, including passes, sacks and scrambles." },
  success_db: { label: "Success rate", tip: "Share of dropbacks that gain expected points." },
  cpoe: { label: "Completion over expected", tip: "Completion percentage above nflfastR’s expectation for each throw’s distance, location and situation." },
  anya: { label: "Adjusted net yards per attempt", tip: "Pass yards plus 20 per touchdown minus 45 per interception, divided by pass plays including sacks." },
  sack_rate: { label: "Sack rate", tip: "Sacks taken per dropback. Reflects both the passer and his protection." },
  pfr_pressure_to_sack: { label: "Pressure to sack", tip: "Share of pressured dropbacks ending in a sack, from Pro Football Reference charting." },
  late_down_conv: { label: "Late-down conversions", tip: "Conversions above situational expectation on third/fourth down and inside two minutes." },
  epa_in_pocket: { label: "EPA in the pocket", tip: "EPA per dropback on plays FTN charts as thrown from the pocket." },
  epa_no_play_action: { label: "EPA without play action", tip: "EPA per dropback without a play fake." },
  catchable_rate: { label: "Catchable ball rate", tip: "Share of his attempts FTN charts as catchable." },
  // Quarterback processing
  beyond_first_read_rate: { label: "Throws past the first read", tip: "Share of charted throws to later reads, checkdowns or scramble drills. Higher is not necessarily better." },
  success_beyond_first: { label: "Success past the first read", tip: "Share of throws past the first read that gain expected points." },
  epa_beyond_first: { label: "EPA past the first read", tip: "EPA per throw past the first read." },
  checkdown_rate: { label: "Checkdown rate", tip: "Share of his charted throws that were checkdowns. Lower is better in the rating." },
  blitz_sack_rate: { label: "Sacked when blitzed", tip: "Share of blitzed dropbacks ending in a sack, from FTN charting." },
  blitz_success: { label: "Success when blitzed", tip: "Success rate on dropbacks against a blitz." },
  int_worthy_beyond_first: { label: "Int-worthy past the first read", tip: "Interception-worthy throws (FTN) per throw past the first read." },
  // Quarterback style
  ngs_time_to_throw: { label: "Time to throw", tip: "Average seconds from snap to throw, from Next Gen tracking." },
  scramble_rate: { label: "Scramble rate", tip: "Scrambles per dropback." },
  out_of_pocket_rate: { label: "Out of pocket", tip: "Share of dropbacks FTN charts as out of the pocket." },
  play_action_rate: { label: "Play-action rate", tip: "Share of dropbacks with a play fake. Mostly the scheme's choice." },
  adot: { label: "Depth of target", tip: "Average air yards per attempt." },
  deep_rate: { label: "Deep throw rate", tip: "Attempts of 20 or more air yards per attempt." },
  ngs_aggressiveness: { label: "Aggressiveness", tip: "Share of throws with a defender within one yard of the receiver, from Next Gen tracking." },
  throwaway_rate: { label: "Throwaway rate", tip: "Throwaways per attempt (FTN)." },
  motion_rate: { label: "Motion rate", tip: "Share of dropbacks with pre-snap motion. Reflects scheme, not quarterback quality." },
  rpo_rate: { label: "RPO rate", tip: "Share of dropbacks that were run-pass options (FTN)." },
  screen_rate: { label: "Screen rate", tip: "Share of dropbacks that were screens (FTN)." },
  pfr_pressure_rate: { label: "Pressure rate faced", tip: "Share of dropbacks under pressure, from Pro Football Reference charting." },
  // Quarterback noise
  int_rate: { label: "Interception rate", tip: "Interceptions per attempt. Highly variable between games." },
  int_worthy_rate: { label: "Int-worthy throw rate", tip: "Share of throws charted as interception-worthy by FTN. Highly variable between games." },
  turnover_wpa_db: { label: "Turnover cost", tip: "Win probability given away on his interceptions and fumbles, per dropback." },
  explosive_rate: { label: "Explosive completions", tip: "Completions of 20 or more yards per dropback." },
  scramble_epa: { label: "Scramble EPA", tip: "EPA per scramble." },
  // Running back
  // Weeks scored before the RB rating counted value over replacement.
  epa_oe_game: { label: "EPA over average per game", tip: "His rushing EPA plus half the EPA of his targets, less what an average back would add on the same touches, per game." },
  epa_or_game: { label: "EPA over replacement per game", tip: "His rushing EPA plus half the EPA of his targets, less what a replacement back (a team's third option or lower) would add on the same touches, per game." },
  epa_game: { label: "EPA per game", tip: "His rushing EPA plus half the EPA of his targets, per game." },
  epa_touch: { label: "EPA per touch", tip: "Rushing EPA plus half the EPA on targets, divided by carries plus targets." },
  first_down_rate: { label: "First-down rate", tip: "Share of carries that gain a first down." },
  success_carry: { label: "Success rate", tip: "Carries that gained expected points, per carry." },
  stuff_rate: { label: "Stuff rate", tip: "Carries held to no gain or a loss, per carry. Lower is better." },
  yac_rec: { label: "Yards after catch", tip: "Yards after the catch per reception." },
  ngs_ryoe_att: { label: "Rush yards over expected", tip: "Yards per carry above Next Gen’s expectation from defender positions at handoff. Highly variable within a season." },
  pfr_yac_carry: { label: "Yards after contact", tip: "Yards after first contact per carry (Pro Football Reference)." },
  pfr_broken_tackle_rate: { label: "Broken tackles", tip: "Broken tackles per touch (Pro Football Reference)." },
  carry_share: { label: "Carry share", tip: "Share of team running back carries in games played." },
  touches_game: { label: "Touches per game", tip: "Carries plus targets per game." },
  target_rate: { label: "Target rate", tip: "Targets divided by carries plus targets." },
  ngs_eight_box_rate: { label: "Stacked boxes faced", tip: "Share of carries against eight or more defenders in the box (Next Gen)." },
  pfr_ybc_carry: { label: "Yards before contact", tip: "Yards before first contact per carry: mostly the line's work." },
  ngs_expected_ypc: { label: "Expected yards per carry", tip: "Expected yards per carry from defender positions at handoff, per Next Gen tracking." },
  epa_carry: { label: "EPA per carry", tip: "Expected points added per carry. Highly variable between games." },
  ypc: { label: "Yards per carry", tip: "Rushing yards per carry." },
  yoe_carry: { label: "Yards over expected", tip: "Yards per carry above what the down, distance and field position usually allow." },
  rec_epa_target: { label: "EPA per target", tip: "Half the play's EPA per target." },
  fumble_rate: { label: "Fumble rate", tip: "Fumbles per touch." },
  short_yardage_conv: { label: "Short-yardage conversions", tip: "Share of third/fourth-and-2 or shorter carries that convert." },
  ngs_efficiency: { label: "Efficiency", tip: "Next Gen's yards travelled per yard gained; lower means a straighter runner." },
};

export function traitLabel(trait: string, sport: GradeSport = "cfb"): { label: string; short?: string; tip: string } {
  if (sport === "nhl") return NHL_TRAITS[trait] ?? { label: trait, tip: "" };
  const base = TRAIT_LABELS[trait] ?? { label: trait, tip: "" };
  if (sport !== "nfl") return base;
  return RATED_MEASURE_LABELS[trait] ?? NFL_TRAIT_LABELS[trait] ?? base;
}

export function isMeasureKind(kind: string | null | undefined): kind is MeasureKind {
  return KIND_ORDER.includes(kind as MeasureKind);
}

export const UNIT_PREFIX = "unit:";

export function isUnitRow(athleteId: string): boolean {
  return athleteId.startsWith(UNIT_PREFIX);
}
