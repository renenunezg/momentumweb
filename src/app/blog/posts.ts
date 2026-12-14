export type Post = {
  slug: string;
  date: string;       // "YYYY-MM-DD"
  title: string;
  summary: string;
  body: string;       // GitHub-flavored markdown, rendered with react-markdown + remark-gfm
  methodNotes?: string; // Optional markdown rendered in a collapsed details block below the post
};

// Newest first: the home page shows the top two and /blog lists them all.
export const posts: Post[] = [
  {
    slug: "pricing-nfl-timeouts",
    date: "2026-12-14",
    title: "Pricing NFL Timeouts",
    summary:
      "Grading NFL coaches by play-calling after timeouts produces mostly noise. Pricing timeouts instead as expiring clock options shows that hoarding accounts for 30% of lost win probability, a team's first two timeouts cost far less than a Delay of Game penalty, and the real gap between the best and worst coaches is under a tenth of a win per season.",
    body: `One common way to grade timeout management is to measure how well teams execute on the play or drive immediately after a stoppage. In the NFL, that approach runs straight into sample noise. Across 11 completed seasons (2015 to 2025, roughly 379,000 scrimmage plays and 21,700 non-challenge coach timeouts), mid-game timeouts called with more than five minutes left in a half add no statistically reliable lift on the next play once down is controlled for: offenses gain +0.03 EPA/play after offensive timeouts (SE 0.03, n = 3,376) and +0.04 EPA/play after defensive timeouts (SE 0.05, n = 1,242). On that same mid-game offensive set (>5:00 remaining), odd-week and even-week down-adjusted EPA across the 30 coaches with at least 40 plays (averaging 80 each) correlate at r = +0.08 (SE ~0.19). Broadening to all roughly 6,600 non-clock offensive after-timeout plays across 47 long-tenured coaches (averaging 140 each) gives r = -0.15 (SE ~0.15; year-to-year r = -0.16), showing no detectable coach-level repeatability. Coaches call only about 17 non-clock offensive timeouts a season, and single-play EPA is too noisy to separate skill on that sample.

What does repeat from season to season is timeout timing and volume. Non-clock offensive timeout rates repeat year to year at r = 0.58, defensive rates at r = 0.43, and unused timeouts left at halftime at r = 0.37.

Setting aside play-calling noise, a timeout physically does one thing: it stops a running clock from burning roughly 20 to 33 seconds between snaps (or up to the Two-Minute Warning). Every unused timeout expires worthless at 0:00 of the second and fourth quarters. Public win-probability models do not fit this task: ESPN and Next Gen Stats are proprietary and unavailable across 12 seasons, while nflverse's tree-based \`vegas_wp\` already encodes timeout counts in its splits and produces jagged jumps when shifting the clock by 25 seconds. This analysis fits its own smooth win-probability model on 2015 to 2021 play-by-play and solves for timeout values by backward induction. Tested out of sample on unseen 2022 to 2025 games, the Half-2 curve matches \`vegas_wp\` (0.3776 vs. 0.3780 LogLoss across 82,414 snaps), the Half-1 points model edges nflverse \`ep\` inside the final five minutes (3.63 vs. 3.76 points RMSE), and realized call-vs-hold outcome checks (detailed in Method notes) point in the same direction.

## Where timeout value is lost

Across 2015 to 2025, timeout mistakes cost the average NFL team 1.33% win probability per game, or about 0.23 wins over a 17-game season. That loss splits across three buckets: operational burns (calling a timeout when the clock is already stopped, bailing out a stalling play clock, or icing a kicker) account for 39% (-0.51% WP/game), bad clock-stop calls (stopping a running clock too early or right before the Two-Minute Warning) account for 31% (-0.42%), and hoarding (letting the clock bleed inside the final five minutes when calling timeout was worth more than holding it) accounts for 30% (-0.40%).

![Timeout regret splits across operational burns, bad clock-stops, and hoarding](/blog/figures/timeout-cost-breakdown)

Broadcasts spend most of their airtime on early operational burns, which are easy to spot live. Leaving value on the table by hoarding timeouts inside five minutes is nearly as costly and rarely gets called out. Hoarding cost here is measured as model regret from skipping positive-value clock stops inside the final five minutes. An unused timeout left at halftime costs nothing on its own if no positive-value spot came up. Even so, unused halftime counts show how conservative baseline habits are: 67% of NFL first halves end with 1 to 3 timeouts left over (36% with 2 or 3 untouched), and coaches do not get more aggressive before halftime even when scheduled to receive the second-half kickoff (1.17 unused timeouts vs. 1.13 when kicking off to start Q3).

Todd Bowles is the clearest example of how hoarding hides behind a clean early-game record. From 2022 to 2025, Bowles had the 3rd-lowest operational burn rate in the league at 0.88 offensive and defensive burns per game (-0.36% WP/game including kicker icing), yet finished 26th of 36 coaches overall because he led the NFL in hoarding cost (-0.92% WP/game total, including -0.64% in the second half vs. the -0.24% league average) as well as unused halftime timeouts (1.67 per game). In Week 12 of 2022 at Cleveland, tied 17-17 with 32 seconds left and all three timeouts, Tom Brady threw a 1-yard checkdown inbounds on 1st down and Tampa Bay let 17 seconds run down to 0:15 before snapping again. After a 26-yard gain to the Cleveland 48, Bowles called his first timeout at 0:08, Tampa Bay threw two rushed incompletions, and the Bucs went to overtime with two timeouts left and lost. In the 2024 Wild Card loss to Washington, tied 20-20 with 1:41 left and two timeouts on defense, Bowles let 42 seconds burn off after Washington ran on 1st down to the Bucs 19 before stopping the clock after 2nd down. Washington ran the clock down to 0:03 for the game-winning field goal.

## Taking a Delay of Game is usually worse than burning timeout #1 or #2

A common rule of thumb is to eat a 5-yard Delay of Game penalty and save an early timeout. In the first half, that rule treats all three timeouts as equal, when their value is heavily concentrated in the last one.

Because two-thirds of first halves end with at least one timeout left over, a team's first timeout is mostly surplus, while its last timeout is the one that preserves a two-minute drill or a half-ending field goal. To compare both options on identical game states, the model evaluates each timeout's clock value on the exact same 656 snaps where offenses took a Downs 1 to 3 Delay of Game penalty with more than five minutes remaining (excluding intentional 4th-down punt delays). In Half 1 (n = 302 snaps), eating the 5-yard penalty costs -1.40% WP on average, whereas burning timeout #1 on those same snaps costs -0.35% WP and burning timeout #2 costs -0.49% WP. Only burning the last timeout (-1.70% WP, median -1.92%) costs more than taking 5 yards.

In Half 2 (n = 354 snaps), the penalty averages -1.18% WP (rising to -2.00% WP on 3rd-and-1-to-3 across all clocks, n = 66), compared with -0.36% WP for timeout #1, -0.41% for timeout #2, and -0.63% for the last timeout. Even the last timeout in Q3 or early Q4 costs less than a Delay of Game penalty (-1.02% vs. -1.96% when trailing by 1 to 8 points). The last first-half timeout is worth more on average than the last second-half timeout at >5:00 remaining because second quarters almost always end with both teams playing a live drive for points where one timeout saves a field-goal attempt, whereas the Half-2 sample includes teams already leading (41%) or in two-score games (29%), and trailing fourth-quarter teams spread value more evenly across all three timeouts.

![A team's first two timeouts are far cheaper than eating a 5-yard Delay of Game](/blog/figures/timeout-delay-of-game-curve)

One fair objection is that a clock-only pricing model ignores operational insurance: the risk that burning an early timeout leaves a team with zero timeouts when another play-clock crisis or 12-men substitution hits later in the half. Across all 6,046 team-halves from 2015 to 2025, however, offenses took a Downs 1 to 3 Delay of Game with zero timeouts left in just 0.43% of Q2 halves (26 times in 11 seasons) and 0.55% of Q4 halves (33 times), while zero-timeout 12-men penalties happened 6 times total. At roughly 0.5% odds times a ~2% WP hit, operational insurance adds about 0.01% WP.

Once the play clock is about to hit zero on 1st through 3rd down, burning the first or second timeout is 25% to 35% of the cost of eating 5 yards. Across all 875 Downs 1 to 3 offensive Delay of Game penalties from 2015 to 2025 (at any point in the game), offenses still had all three timeouts on 65% of them (566 of 875). Across 67 coaches with 32+ games, early offensive timeout burns and Downs 1 to 3 Delay of Game penalties correlate positively (r = +0.24), consistent with shared pre-snap operational friction.

## The 2:01 to 2:15 defensive dead zone

Defenses call about 82 clock-stopping timeouts a season league-wide between 2:01 and 2:40 left in a half (n = 899 from 2015 to 2025). Overall, 80% lose win probability, and calls right above the Two-Minute Warning are almost always net-negative:

![92% of defensive timeouts between 2:01 and 2:15 lose value](/blog/figures/timeout-dead-zone)

Because the Two-Minute Warning stops the clock for free the first time it crosses 2:00, calling a defensive timeout at 2:07 buys seven seconds and still lets the next play run straight into 2:00 (or end incomplete). Calling timeout around 2:35 with three timeouts can occasionally pay off if the defense forces a punt before 2:00 and keeps the Two-Minute Warning for its own offense. Thirty percent of calls in 2:31 to 2:40 come out positive. Inside 2:01 to 2:15, a punt starting at 2:03 crosses 2:00 during the kick and consumes the Two-Minute Warning anyway. In that 15-second window, 92% of calls from 2015 to 2025 lost value (+0.34% WP gained vs. -0.95% WP spent, netting -0.62% WP). Through Week 13 of 2026, coaches are 0 for 13 in 2:01 to 2:15.

Week 16 of 2024 (Eagles at Commanders) is a clean example: trailing 30-28 with 2:12 left after a 2nd-down completion, Dan Quinn called timeout at 2:07, seven seconds before the Two-Minute Warning. Philadelphia threw incomplete on 3rd down and kicked a field goal at 2:02 to lead 33-28, so Washington traded a timeout worth 2.17% WP for 7 seconds (+0.46% WP), netting -1.70% WP. Washington still drove for a touchdown and two-point conversion to win 36-33 (having to spike the ball at 0:11 with zero timeouts remaining). Timeout value is priced before the outcome. Three weeks earlier on Black Friday against Kansas City, Antonio Pierce called Timeout #2 at 2:13 and Timeout #3 at 2:09 on consecutive runs, spending both remaining timeouts before the Two-Minute Warning arrived. The Chiefs punted at 2:03, the fair catch at 1:56 burned the Two-Minute Warning on a dead ball, and Las Vegas took over at its own 8 with zero timeouts left.

## Who ends up where, and why the real gap is small

Separating coaching habits from season-to-season noise shows that operational burns are the most repeatable part of timeout management: offensive burn rates carry over from 2015-21 to 2022-25 at r = +0.63 and defensive burn rates at r = +0.59, whereas late-game clock mistakes and hoarding take well over 100 games to stabilize and icing the kicker shows no repeatable coach skill.

Weighting each component by how reliably it repeats produces a combined ranking that predicts unseen 2022 to 2025 coach performance at r = +0.40 (beating raw totals). Plotting model-priced operational burn cost against hoarding cost separates low-burn operators on the left from high-cost burners on the right. Several top-10 coaches sit above the 0.42% hoarding average (including Shane Steichen at -0.66%), while Todd Bowles stands out at the top of the hoarding axis (-0.92% WP/game):

![Coach timeout archetypes (2022 to 2025, 36 coaches with 32+ games)](/blog/figures/timeout-coach-archetypes)

### Top 10 (2022 to 2025 holdout, 32+ games)

| Rk | Coach | G | WP/g | Op Burn | Hoard | Op TO/g |
|---:|:---|---:|---:|---:|---:|---:|
| 1 | DeMeco Ryans | 57 | +0.2% | -0.32% | -0.32% | 1.30 |
| 2 | Jonathan Gannon | 51 | +0.2% | -0.18% | -0.46% | 0.71 |
| 3 | Dan Campbell | 72 | +0.2% | -0.32% | -0.45% | 1.15 |
| 4 | Mike Vrabel | 55 | +0.2% | -0.37% | -0.27% | 1.45 |
| 5 | Mike McCarthy | 54 | +0.2% | -0.28% | -0.32% | 1.43 |
| 6 | Brian Daboll | 70 | +0.2% | -0.29% | -0.35% | 1.21 |
| 7 | Shane Steichen | 51 | +0.2% | -0.17% | -0.66% | 0.80 |
| 8 | John Harbaugh | 73 | +0.2% | -0.29% | -0.50% | 1.37 |
| 9 | Dave Canales | 35 | +0.1% | -0.34% | -0.21% | 1.31 |
| 10 | Doug Pederson | 53 | +0.1% | -0.35% | -0.36% | 1.19 |

### Bottom 10 (2022 to 2025 holdout, 32+ games)

| Rk | Coach | G | WP/g | Op Burn | Hoard | Op TO/g |
|---:|:---|---:|---:|---:|---:|---:|
| 27 | Sean McVay | 74 | -0.1% | -0.65% | -0.35% | 2.26 |
| 28 | Ron Rivera | 34 | -0.1% | -0.43% | -0.61% | 1.12 |
| 29 | Dennis Allen | 51 | -0.1% | -0.62% | -0.65% | 1.51 |
| 30 | Pete Carroll | 52 | -0.1% | -0.66% | -0.21% | 1.60 |
| 31 | Zac Taylor | 70 | -0.2% | -0.57% | -0.35% | 1.99 |
| 32 | Andy Reid | 78 | -0.2% | -0.56% | -0.38% | 1.32 |
| 33 | Mike Tomlin | 71 | -0.2% | -0.77% | -0.43% | 1.92 |
| 34 | Matt LaFleur | 72 | -0.2% | -0.70% | -0.44% | 2.24 |
| 35 | Mike McDaniel | 70 | -0.2% | -0.82% | -0.27% | 1.86 |
| 36 | Sean Payton | 54 | -0.3% | -0.75% | -0.40% | 2.11 |

*\`WP/g\` is the reliability-weighted, Empirical Bayes shrunk estimate relative to an average coach (posterior standard errors 0.10% to 0.12%, rounded to one decimal), so it does not equal the raw sum of \`Op Burn\` and \`Hoard\`. Because offensive operational burns stabilize quickly (16-game half-life) while hoarding takes 126 games to stabilize, \`WP/g\` weights operational burns far more heavily than raw hoarding totals, so high-burn coaches such as Mike McDaniel (-0.82% burn) and Sean Payton (-0.75%) rank below coaches with heavier raw hoarding (such as Dennis Allen or Todd Bowles). Adjacent ranks sit inside noise. The gap between the top and bottom tiers is what holds up. \`Op Burn\` is total operational burn cost (offense, defense, and kicker icing) per game. \`Op TO/g\` counts offensive plus defensive non-clock operational timeouts per game (excluding icing), and \`Hoard\` is combined Half-1 and Half-2 omission cost inside 5:00.*

Five of the bottom six are prominent offensive play-callers (Zac Taylor, Andy Reid, Matt LaFleur, Mike McDaniel, and Sean Payton), alongside Mike Tomlin, with Sean McVay right above them at #27 (and across 2015 to 2025, Kyle Shanahan sits in the same operational-burn tier). Reid averages fewer offensive and defensive operational timeouts per game than the league mean (1.32 vs. 1.48), yet ranks 32nd because his burns land in higher-leverage spots, costing 0.41% WP per timeout vs. 0.28% league-wide (-0.56% WP/game total including icing). The 2022 Wild Card game in Buffalo (34-31) shows how operational burns compound late: McDaniel burned five offensive operational timeouts, spending his last second-half timeout at 4:13 of the fourth quarter after an incomplete pass. Two minutes later, on 4th-and-1 at the Miami 48 down 3, Miami had no timeouts left, took a Delay of Game to back up to 4th-and-5, and threw incomplete to end its season.

The total coaching gap is still small. Across the 36-coach sample, the repeatable spread between top-decile and bottom-decile timeout coaches is about 0.40% to 0.45% win probability per game, or roughly 0.07 to 0.08 wins over a 17-game season (about one win every 12 to 15 years). Payton, McDaniel, and LaFleur give back only about three to five hundredths of a win per year relative to an average coach on timeouts alone (separate from fourth-down decisions, tempo, or end-of-game kneels).

That small drag makes it plausible, though not directly tested in this dataset, that offensive play-callers willingly live with extra operational timeouts if late pre-snap checks or complex personnel groupings add even +0.005 EPA/snap (roughly five points, or ~0.15 wins, over 1,000 offensive snaps).

### 2026 prospective check (Weeks 1 to 13)

Scoring the first 13 weeks of 2026 (193 games) with the frozen 2015 to 2021 model shows the same league-wide total regret (-1.33% WP/game), though the mix shifted: operational burns dropped to -0.41% WP/game while bad clock-stop calls rose to -0.53%, with hoarding steady at -0.39% (30%). Sixty percent of first halves ended with unused timeouts, and all 13 defensive timeouts called between 2:01 and 2:15 came out net-negative. Twelve games sits below the 16-game reliability half-life for offensive burns, so individual 2026 coach rankings are omitted here.`,
    methodNotes: `- **Data hygiene:** All nflverse play-by-play files (2015 to 2026) were sorted by \`order_sequence\` rather than \`play_id\`. Starting in 2022, roughly 1,950 timeout rows per season carry higher \`play_id\` values than the snap they immediately precede; sorting by \`play_id\` puts them after the play and breaks sequence-based checks. Failed replay challenges are excluded from coach timeout decisions while still decrementing remaining timeouts.
- **Value models and option pricing:** Half 1 models remaining first-half net points via ridge regression on primitive field, down, distance, clock, and spread state (six field-position spline knots, field-goal range curve, punt-likelihood interactions, excluding nflverse \`ep\` to avoid clock leakage; 2022 to 2025 last-5-min RMSE 3.63 vs. \`ep\` 3.76 pts), converted to WP via a fitted halftime logistic slope (4.16% WP/pt in a tie game). Half 2 fits a smooth time-pure logistic WP model (2022 to 2025 LogLoss 0.3776 across 82,414 snaps vs. \`vegas_wp\` 0.3780). Continuation values for 1, 2, or 3 timeouts were solved via Bellman / Longstaff-Schwartz backward induction on 2015 to 2021 trajectories only, respecting the 120-second Two-Minute Warning boundary.
- **Holdout policy checks (2022 to 2025):** On unseen 2022 to 2025 games, in Half-1 running-clock spots where the policy favored calling timeout by more than 0.2% WP, coaches who called outperformed coaches who held by +0.29 realized first-half points above baseline (SE 0.13, p < 0.03; n = 1,379 calls vs. 617 holds). In Half-2 running-clock spots where the policy favored calling timeout by more than 0.5% WP, coaches who called outperformed coaches who held by +4.2% realized win probability above baseline (SE 2.4%; n = 620 calls vs. 387 holds; predicted average advantage across those snaps was +4.1%). Both checks are observational rather than randomized, and coaches who called faced higher average predicted advantages than coaches who held.
- **Football sanity exclusions:** Scoring excludes clock-stop omission penalties with >5:00 remaining in a half (where no-huddle hurry-up is free), offenses hurrying up inside field-goal range in the final 45 seconds to preserve their final timeout or milking clock for a walk-off kick, and late Half-2 defensive timeouts on tied-game own-territory punts or when leading against an offense already in field-goal range.
- **Coach rankings:** Component variances were estimated via one-way random-effects ANOVA on 2015 to 2021 only (50% reliability half-lives: 16 games for offensive burns, 73 for defensive burns, 126 for Half-2 hoarding, 157 for clock-stop commission, infinite for icing) and combined with Empirical Bayes shrinkage.`,
  },
  {
    slug: "totals-problem",
    date: "2026-05-27",
    title: "The Totals Problem",
    summary: "In an in-sample backtest v2 scored ahead of v1 on moneyline and run line, but totals kept bleeding. I tried three fixes from inside the same modeling frame, none of them moved the number, and that raised a question I probably should have asked earlier.",
    body: `*Editor's note, October 29, 2026: the v1 vs v2 table below scored v2 in sample (its skill model had been fit on data that included these games) against v1's live picks, so it shows how well v2 fit the season. The out-of-sample record, live since May 12, is on the [performance page](/mlb/performance). The numbers are quoted to more decimals than 542 games support.*

When I built v1, I wrapped the whole thing around one output: expected runs per team. The reasoning was that expected runs gives you all three markets at once, which is clean if it works. If team A projects to 6.5 and team B to 3.5, a distribution over those gives you win probabilities for moneyline, the spread of the distributions gives you the runline (a moneyline derivative), and the sum gives you totals. 6.5 + 3.5 = 10, total line is 8, that's two runs of edge, flag the over. That way one number covers all three markets.

v1 ran okay on moneyline, but totals were rough. Variance ran too high, runs were overdispersed, and the totals book was eating us alive while ML kind of held its own. I rebuilt it as v2 on a different premise. v1 predicted an aggregate number and assumed a distribution around it. v2 simulates the actual game pitch by pitch, PA by PA, baserunners and bullpen and the whole flow, and lets the run totals fall out of that. Moneyline got noticeably better under v2. Totals got noticeably worse, which was not what I'd hoped for.

The backtest ran from 2026-03-26 to 2026-05-09, v1 vs v2 on the same games:

| metric | v1 | v2 |
|---|---|---|
| Brier (ML) | 0.2570 | 0.2393 |
| Log-loss (ML) | 0.7244 | 0.6713 |
| Max calibration gap | 41.92% | 3.20% |
| ROI ML (flagged) | +15.82% | +26.25% |
| ROI RL (flagged) | +5.04% | +14.96% |
| ROI Totals (flagged) | -12.83% | -7.58% |

Totals improved on paper but were still bleeding, and once v2 went live they got worse. The other clue was the sim's run-distribution shape at the game level, which I'd been measuring against actual 2025 games with a 200-game variance gate:

| | sim | actual | diff |
|---|---|---|---|
| runs/team-game mean | 4.59 | 4.38 | +4.86% |
| runs/team-game variance | 9.72 | 10.32 | -5.86% |

The mean clears the 5% gate, but the variance is short by about 6%, so the tails are too thin and the distribution is underdispersed at the game level. That underdispersion should hurt totals more than moneyline, because totals lives in the tails (Over by 3, Under by 4) while moneyline only cares which side of zero the run differential lands on.

Before giving up on totals I tried three things to widen or correct the distribution. None of them landed.

First was teaching the simulator about ground-ball matchups. When the sim records an out with runners on, it picks the subtype, double play vs force out vs sac fly vs productive groundout, from a league-average table keyed only on (state, outs), and the batter and pitcher don't enter the equation at all. I stratified the table by batter GB% quartile and pitcher GB% quartile, on the theory that a heavy ground-ball hitter facing a heavy ground-ball pitcher should be seeing more double plays than the league average. Statistically it worked, the direction test passed cleanly, but the variance gap was basically unmoved, 6.0% vs the 5.86% baseline. Out-subtype just turns out to be a weak lever on game-level variance.

Second was bumping the number of posterior draws. v2 samples K=30 random posterior realizations per game and concatenates the resulting run distributions, and I figured more draws would widen the band. The opposite happened, because more draws pull each game toward its posterior mean. Variance got worse, ended up at -6.3%, and I reverted it.

Third was weather, and this is the one I was most excited about going in. Plenty of sharps will tell you wind and temperature are the biggest unpriced inputs in baseball, so I built the whole thing out, pulling per-game temp/wind from the MLB Stats API live feed (the official scorer records it in the boxscore weather block) and fitting coefficients on 363k PAs with park, batter-rate, and pitcher-rate controls. Wind blowing out lifted HR rate, warm air lifted HR and 2B, and the coefficients came out clean and significant (HR-wind +0.0105, p<.001; HR-temp +0.0103, p<.001). I wired it into the simulator and reran the backtest. Moneyline ticked up a hair, totals cratered. On a 16-day window they went from -19% to -41%, which is too small a window to mean much by itself (39 predictions), but on the full window weather's effect on totals was about zero anyway, -19.0% vs -18.2%. The most physically motivated input I had did nothing for totals.

That's three serious attempts from inside the same modeling frame, and none of them moved the number. The thing that finally made the situation clear was the edge-bucket diagnostic, where you grade every candidate prediction by the model's edge and bucket the outcomes. ML and RL come out cleanly edge-monotonic, meaning more model edge correlates with more ROI, the shape you'd want from a working model. Totals don't do that at all. Every bucket loses, and there's no relationship between the model's edge and the actual outcome. A different threshold or selection rule would not fix that. The run distribution is structurally wrong for the totals market.

The question I probably should have asked earlier is whether modeling totals as a mathematical distribution over expected runs is the wrong frame for that market. Maybe totals needs its own model, separate from the engine that prices the other two. Or maybe baseball's run distribution is too clustered and sequence-dependent for any aggregate-runs approach to find a real edge on a totals book in the first place. A 2.4-run MAE on game totals is a fine baseball number in the abstract, but it's useless for a market set at 8.5 where the line moves on half a run and you're off by five times that.

I don't have an answer yet. Totals are off for now, \`TOTALS_ENABLED = False\`, one boolean in \`backend/strategy.py\`, and they stay off until a fix holds up on more than a 39-prediction window.`,
  },
  {
    slug: "v2-coming",
    date: "2026-05-03",
    title: "A Month of XGBoost and Why V2 Goes Bayesian",
    summary: "One month of live predictions with a 14-feature XGBoost regressor, and why v2 moves to a hierarchical Bayesian model.",
    body: `*Editor's note, October 29, 2026: v2 went live on May 12, 2026. The comparison that justified the switch was scored in sample for v2; its out-of-sample record, including calibration, is on the [performance page](/mlb/performance).*

When I started this project, I was operating on a personal hypothesis I'd had for a couple of years while modeling sports: since baseball has the highest variance of any major sport, introducing overly complex modeling techniques would likely lead to overfitting and, ultimately, worse performance.

I chose expected runs as the main output metric for two reasons: A) expected runs translate naturally via distributions like Poisson or negative binomial into win probabilities, making the model easier to evaluate, and B) they can also directly inform totals (over/under) predictions.

After seeing some success using tree-based models, specifically XGBoost, to predict xR-type outputs in other sports (mainly hockey), I decided to apply the same approach to baseball (my favorite sport), handpicking the features I considered most informative.

Even though I was aiming for a relatively simple approach, there were still two problems to solve: deriving win probabilities correctly, and calibration, since XGBoost is notoriously uncalibrated out of the box.

For win probabilities I used a negative binomial distribution. Poisson assumes that variance equals mean, while real baseball scoring environments are heavily overdispersed and tend to cluster.

As for calibration, I was looking to achieve reasonable alignment between the model's confidence and actual win percentages. In other words, if the home team has a 60% win probability, then it should win roughly 60% of the time.

After a bit of research this brought me to isotonic regression, since it maps predicted probabilities to real observed frequencies and is non-parametric (we don't have to commit to a functional form).

![Calibration curve](/blog/calibration.png)

I later regretted this decision somewhat, since isotonic regression can overfit aggressively on smaller samples.

After testing on the first month of the season and evaluating against sharp sportsbook markets, the initial prediction results looked encouraging:

![Accuracy over time](/blog/accuracy_over_time.png)

ROI was positive across several segments, particularly underdogs and run lines:

| Category | ROI | Record |
|----------|-----|--------|
| Favorites | +4.2% | 29-23 |
| Underdogs | +22.0% | 63-59 |
| Run Line | +10.0% | 110-67 |
| Overs | -1.6% | 43-47 |
| Unders | -23.2% | 28-41 |

**Average line on underdog predictions: +111**

![ROI by segment](/blog/roi_by_segment.png)

However, prediction results over a one-month sample are extremely noisy and easy to misinterpret. Positive ROI alone does not show that the underlying probability estimates are strong.

The probability metrics mattered more.

![Brier score over time](/blog/brier_over_time.png)

![MAE over time](/blog/mae_over_time.png)

Despite some positive prediction results, the model's probability predictions were only marginally better than random.

Brier score, which measures calibration quality, suggested that the model outputs were only negligibly better than coin-flip probabilities. Meanwhile, MAE settled around 2.4 runs of average error, which is a respectable baseline for baseball scoring prediction.

The bigger issue was that the whole setup is locked to a point estimate, so even when the model predicts the right side of a line, it has nothing to say about how the run distribution is shaped. That matters most on totals, where the line is asking a distributional question and a single number can't answer it.

That realization pushed me toward a simulation-based Bayesian framework for v2.

## The Beauty of Bayes

Back when I was an undergrad with a growing interest in probability and statistics, looking for alternatives to the limitations of frequentist modeling, I was drawn to the way Bayesian methods formalize how a rational mind should update its beliefs as new data comes in. I also liked that Bayes' theorem corrects itself and handles thin early data gracefully. Hence, hierarchical Bayesian.

Bayesian modeling in one paragraph:

Instead of finding a single best parameter value, we treat parameters as random variables and estimate their posterior distribution given the observed data. We start with a prior (what we believe before seeing data), combine it with the likelihood (how well different parameter values explain the observed outcomes), and arrive at a posterior (what we believe after observing the data). The posterior gives us a point estimate and an explicit measure of uncertainty.

"Hierarchical" means parameters are nested. Each individual batter has their own skill profile, but those skills are drawn from a shared population distribution. This gives us partial pooling: a rookie with 50 plate appearances gets shrunk heavily toward the league average because we do not yet trust the sample, while a veteran with 5,000 plate appearances barely shrinks at all because the observed data dominates the prior. XGBoost has no equivalent mechanism. It treats each observation independently.

Concretely, v2 models each plate appearance as a probabilistic interaction between batter skill, pitcher skill, platoon effects, and park context.

The model itself is a hierarchical multinomial-logit over eight outcome cells per plate appearance: strikeout, walk, hit-by-pitch, single, double, triple, home run, and out-in-play. (An earlier version of this post called it a Dirichlet-Multinomial, which was wrong. The actor effects are Normal on the logit scale, which makes the outcome probabilities logistic-normal, and no Dirichlet prior is involved.)

For each batter, we estimate a seven-dimensional vector of additive logit offsets (with "out" as the reference category). Pitchers receive the same treatment, with separate variance structures for starters and relievers. The model also includes platoon split adjustments and park-level residual effects on wOBA.

When a specific batter faces a specific pitcher, the outcome probabilities are generated by softmaxing the sum of:

- League-average logits (the intercept)
- Batter logit offsets for the relevant platoon split
- Pitcher logit offsets
- Park effects

## The Simulator: Per-Plate-Appearance Monte Carlo

Once we have posterior estimates for batter skill, pitcher skill, and park effects, the simulator plays out each game one plate appearance at a time, running 10,000+ simulations per matchup.

The output is a full joint distribution over (home_runs, away_runs), from which moneyline, run line, and totals probabilities can be derived directly.

This removes the manually imposed negative binomial assumption and the unrealistic independence between teams. Scoring correlation comes out of the interaction between lineups, pitchers, bullpen usage, and game context.

## Why This Is Better Than V1

A few concrete things v2 can do that v1 could not:

- v1 relied on team-level batting splits, so a team with its full starting lineup got nearly the same prediction as a banged-up or resting lineup. v2 puts the actual posted lineup into the simulation.

- v1 produced point estimates and assumed run distributions afterward. v2 generates the scoring distribution itself through simulation.

- The posterior distributions provide credible intervals for each modeled quantity.

- Weather effects, umpire tendencies, or batter-pitcher interaction terms go into the generative model directly, with no new feature-engineered pipeline.

- Baseball games are sequential, interaction-heavy processes, and modeling them one plate appearance at a time is closer to how runs get scored.`,
  },
];
