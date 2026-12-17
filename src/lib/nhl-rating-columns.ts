export const NHL_RATING_COLUMNS = [
  { key: "rating", label: "Rating", short: "Rtg", digits: 3, lowerIsBetter: false,
    tip: "Twice attack minus twice defense. Zero is league average, and higher is better." },
  // Since nhl-poisson-v2.0 strengths pool both venues, so the away columns
  // repeat the home ones.
  { key: "home_attack", label: "Attack", short: "Att", digits: 3, lowerIsBetter: false,
    tip: "Scoring strength as a ratio to the league average: 1.000 is average, higher scores more." },
  { key: "home_defense", label: "Defense", short: "Def", digits: 3, lowerIsBetter: true,
    tip: "Goals allowed as a ratio to the league average: 1.000 is average, below 1.000 allows fewer." },
  { key: "home_xgf", label: "Home xGF", short: null, digits: 2, lowerIsBetter: false,
    tip: "Expected goals for per game at home against an average opponent." },
  { key: "home_xga", label: "Home xGA", short: null, digits: 2, lowerIsBetter: true,
    tip: "Expected goals against per game at home against an average opponent. Lower is better." },
  { key: "away_xgf", label: "Away xGF", short: null, digits: 2, lowerIsBetter: false,
    tip: "Expected goals for per game on the road against an average opponent." },
  { key: "away_xga", label: "Away xGA", short: null, digits: 2, lowerIsBetter: true,
    tip: "Expected goals against per game on the road against an average opponent. Lower is better." },
] as const;
