import { formatSiteTimestamp } from "@/lib/site-time";
import type { ReactNode } from "react";
import { Notice } from "@/components/notice";
import {
  describeClosingSources,
  gapInterval,
  matchedErrors,
  type FootballLivePerformance,
  type FootballPerformanceCopy,
  type FootballPerformanceMetric,
  weeklyErrorPoints,
} from "@/lib/football-performance";
import type { CfbPredictionSource } from "@/lib/types";
import { describeGap, formatNumber, formatPct, formatSigned } from "@/lib/utils";
import { KpiCard } from "@/components/kpi-card";
import { HowGraded } from "@/components/how-graded";
import { CoverageTargets } from "@/components/coverage-targets";
import { WeeklyErrorChart } from "@/components/weekly-error-chart";
import { ErrorGap, PerformanceRate, PerformanceTable, WeekLabel } from "./performance-table";

function fmtDate(value: string | null): string {
  if (!value) return "unknown";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "unknown";
  return formatSiteTimestamp(value);
}

const SOURCE_LABELS: Record<CfbPredictionSource, string> = {
  pure_model: "Pure model",
  market_informed: "Published (market-informed)",
  closing_market: "Closing line",
};

function WeeklyMae({ row, side }: { row: FootballPerformanceMetric; side: "model" | "market" }) {
  const paired = matchedErrors(row);
  const partial = paired && paired.games !== row.games;
  const model = partial ? paired.model : row.margin_mae;
  const difference = paired ? Number(paired.gap.toFixed(2)) : 0;
  const lower = side === "model" ? difference < 0 : difference > 0;
  return (
    <>
      <span className="weekly-value" data-lower={lower ? side : undefined}>
        {formatNumber(side === "model" ? model : row.market_mae, 2)}
      </span>
      {partial && side === "model" && (
        <span className="block text-muted-foreground">All games {formatNumber(row.margin_mae, 2)}</span>
      )}
    </>
  );
}

function SegmentTable({
  title,
  rows,
}: {
  title: string;
  rows: FootballPerformanceMetric[];
}) {
  if (rows.length === 0) return null;
  const extent = Math.max(...rows.map(row => Math.abs(row.model_minus_market_mae ?? 0)));
  const weekly = rows[0].segment_kind === "week";
  const ordered = weekly ? [...rows].reverse() : rows;
  const latest = weekly ? ordered.find(m => (m.games ?? 0) > 0) : undefined;
  const games = {
    label: "Games",
    cell: (m: FootballPerformanceMetric) => <>
      {m.games ?? "–"}
      {weekly && m.games_with_market != null && m.games_with_market !== m.games && (
        <span className="block text-muted-foreground">{m.games_with_market} matched</span>
      )}
    </>,
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="type-subsection study-label">{title}</h3>
        <span className="type-meta text-muted-foreground">
          {weekly && rows.some(m => m.thin_sample) && "† Under 30 games. "}
          {weekly ? "Lower MAE highlighted. Gap = model − market." : "Negative gaps favor the model."}
        </span>
      </div>
      <PerformanceTable
        caption={title}
        rows={ordered}
        weekly={weekly}
        featured={latest}
        rowKey={m => `${m.segment_kind}-${m.segment}`}
        columns={[
          { label: weekly ? "Week" : "Segment", cell: m => weekly
            ? <WeekLabel label={`Week ${m.segment}`} latest={m === latest} thin={!!m.thin_sample} />
            : <>{m.segment}{m.thin_sample && <span className="sample-tag">Small sample</span>}</> },
          games,
          { label: "Model MAE", cell: m => weekly ? <WeeklyMae row={m} side="model" /> : formatNumber(m.margin_mae, 2) },
          { label: "Market MAE", cell: m => weekly ? <WeeklyMae row={m} side="market" /> : formatNumber(m.market_mae, 2) },
          { label: "Gap", cell: m => weekly && formatSigned(m.model_minus_market_mae, 2) === "0.00"
            ? <span className="error-gap inline-flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">Even</span>
                <span>0.00</span>
              </span>
            : <ErrorGap value={m.model_minus_market_mae} extent={extent} /> },
          { label: "Model closer", cell: m => <PerformanceRate value={m.closer_than_market_share} /> },
          { label: "Bias", cell: m => formatSigned(m.margin_bias, 2) },
        ]}
      />
    </div>
  );
}

// The live-season section shared by the football performance pages. The
// sport supplies its copy and its historical backtest section; the metric
// rows come straight from the sport's performance_metrics table.
export function FootballForecastPerformance({
  live,
  copy,
  backtest,
}: {
  live: FootballLivePerformance;
  copy: FootballPerformanceCopy;
  backtest: ReactNode;
}) {
  const overallBySource = new Map(
    live.metrics
      .filter((m) => m.segment_kind === "overall")
      .map((m) => [m.prediction_source, m]),
  );
  const livePure = overallBySource.get("pure_model") ?? null;
  // The headline grades the line the site published; intervals and win
  // probabilities are only frozen for the pure model.
  const livePublished = overallBySource.get("market_informed") ?? livePure;
  const liveClosing = overallBySource.get("closing_market") ?? null;
  const liveSources = (
    ["pure_model", "market_informed", "closing_market"] as CfbPredictionSource[]
  )
    .map((source) => overallBySource.get(source))
    .filter((m): m is FootballPerformanceMetric => m != null);
  // Segments grade the published line, like the headline.
  const publishedSource = livePublished?.prediction_source ?? "pure_model";
  const composition = copy.compositionKind
    ? live.metrics.filter(
        (m) => m.segment_kind === copy.compositionKind && m.prediction_source === "market_informed",
      )
    : [];
  // Published by the model repo once per version that forecast a live game;
  // until then the sport's copy names them.
  const versionRows = live.metrics.filter(
    (m) => m.segment_kind === "model_version" && m.prediction_source === publishedSource,
  );
  const headlineGap = livePublished ? gapInterval(livePublished) : null;
  const headlineVerdict = livePublished?.model_minus_market_mae != null
    ? describeGap(livePublished.model_minus_market_mae, headlineGap?.[0] ?? null, headlineGap?.[1] ?? null)
    : null;
  const publishedSegments = live.metrics.filter(
    (m) =>
      m.prediction_source === publishedSource && m.segment_kind !== "overall" && m.segment_kind !== "model_version",
  );
  const segmentRows = (kind: string) =>
    publishedSegments.filter((m) => m.segment_kind === kind);
  const weekly = weeklyErrorPoints(live.metrics, publishedSource);

  return (
    <div className="space-y-8">
      <section className="space-y-section">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-4">
            <h2 className="type-section shrink-0">{live.season ?? "Live"} season</h2>
            <div className="text-right type-meta text-muted-foreground">
              <div>
                Last graded:{" "}
                {live.lastGradedAt ? fmtDate(live.lastGradedAt) : "no games yet"}
              </div>
              <div>{copy.cadence}</div>
            </div>
          </div>
          <HowGraded
            lead={<>Each game is graded on the forecast published before kickoff, against the closing line and the final score.</>}
          >
            <p>
              Each row is a frozen record of the projection published before
              kickoff, {copy.closingLine}, and the final score. Results are
              graded without re-fitting or re-pricing. The closing line is the
              benchmark, and the model never reads it.{" "}
              {versionRows.length > 0
                ? "Each game is graded on the model version published before its kickoff, and the by-version table lists them."
                : copy.versions}
            </p>
            {!live.unavailable && livePure && (
              <p>
                {live.closingSources && Object.values(live.closingSources).some((games) => games > 0) ? (
                  <>
                    Closing-line feeds across the{" "}
                    {Object.values(live.closingSources).reduce((sum, games) => sum + games, 0)} graded
                    forecast and result pairs: {describeClosingSources(live.closingSources)}. A close captured
                    before kickoff is one quote held in memory by the live worker
                    and frozen when the game starts. A value recorded after the game
                    is the provider&apos;s final number with no timestamp. Where both
                    exist the captured close is used.
                  </>
                ) : (
                  "Which closing-line feed stands behind each graded game is published with the next grading run."
                )}
              </p>
            )}
            {composition.length > 0 && (
              <p>
                The headline pools every graded game. By opponent classification:{" "}
                {composition.map((m, i) => (
                  <span key={m.segment}>
                    {i > 0 && "; "}
                    {m.segment} {m.games} games, gap {describeGap(m.model_minus_market_mae ?? 0, gapInterval(m)?.[0] ?? null, gapInterval(m)?.[1] ?? null).text}
                  </span>
                ))}
                . An FCS closing line is usually a single sportsbook&apos;s number.
                {composition.some((m) => gapInterval(m)) ? " Ranges are 95 percent paired bootstrap intervals." : " No interval is published for these gaps yet."}
              </p>
            )}
          </HowGraded>
        </div>

        {live.unavailable ? (
          <Notice role="status">Live grading is temporarily unavailable.</Notice>
        ) : !livePure ? (
          <p className="text-sm text-muted-foreground">
            No completed {live.season ?? "2026"} games have been graded yet.
            Live performance appears here once the first week is final.
          </p>
        ) : (
          <>
            {livePure.thin_sample && (
              <Notice className="bg-muted/40 text-xs text-muted-foreground">
                {livePure.games} games graded through{" "}
                {fmtDate(live.latestKickoff)}. Fewer than 30 games describe the
                season so far and are too few to measure model skill.
              </Notice>
            )}

            <div className="record-metrics grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
              <KpiCard
                label="Games graded"
                value={String(livePure.games ?? 0)}
                sub={`${livePure.games_with_market ?? 0} with a closing line`}
                tooltip="Finished games with a pregame forecast. The smaller count shows those with a closing spread."
              />
              <KpiCard
                label="Model MAE"
                value={formatNumber(livePublished?.margin_mae, 2)}
                sub="points"
                tooltip="Average error of the published, market-informed home margin, in points. Lower is better."
              />
              <KpiCard
                label="Market MAE"
                value={formatNumber(liveClosing?.margin_mae, 2)}
                sub="points"
                tooltip="Average closing-spread error in points, for games with a closing line. Lower is better."
              />
              <KpiCard
                label="Gap to market"
                value={formatSigned(livePublished?.model_minus_market_mae, 2)}
                sub={headlineGap ? `${formatSigned(headlineGap[0], 2)} to ${formatSigned(headlineGap[1], 2)}, ${headlineVerdict?.verdict === "clear of zero" ? "market ahead, clear of zero" : headlineVerdict?.verdict === "behind, clear of zero" ? "model ahead, clear of zero" : "within noise"}` : "points, no interval published yet"}
                tooltip="Model error minus closing-spread error on the same games. Positive means the market was more accurate. The range is a 95 percent paired bootstrap interval over games."
              />
              <KpiCard
                label="Model closer"
                value={formatPct(livePublished?.closer_than_market_share)}
                tooltip="Share of games where the published margin was closer to the actual margin than the closing spread. A tie counts as not closer."
              />
              <KpiCard
                label="80% coverage"
                value={formatPct(livePublished?.coverage_80, 0)}
                sub="target 80%"
                tooltip="Share of results inside the published 80% range. Target: 80%. Much higher suggests the ranges are too wide, and much lower that they are too narrow."
              />
            </div>

            {(weekly.length > 1 || livePublished?.coverage_80 != null) && (
              <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                {weekly.length > 1 && (
                  <div className="min-w-0 space-y-2">
                    <WeeklyErrorChart data={weekly} season={live.season} />
                  </div>
                )}
                {livePublished?.coverage_80 != null && (
                  <div className="forward-panel flex flex-col gap-4 p-4 sm:p-5">
                    <h3 className="type-subsection">Prediction interval coverage</h3>
                    <p className="text-sm text-muted-foreground">How often did the final margin fall inside each predicted range?</p>
                    <CoverageTargets
                      rows={[
                        { nominal: 0.5, observed: livePublished.coverage_50 },
                        { nominal: 0.8, observed: livePublished.coverage_80 },
                        { nominal: 0.9, observed: livePublished.coverage_90 },
                      ]}
                      note={`The dot shows observed coverage across ${livePublished.games} games. The dashed mark shows the target.`}
                    />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <h3 className="type-subsection study-label">By prediction source</h3>
              <PerformanceTable
                caption="Live season accuracy by prediction source"
                rows={liveSources}
                rowKey={m => m.prediction_source}
                columns={[
                  { label: "Source", cell: m => SOURCE_LABELS[m.prediction_source] },
                  { label: "Games", cell: m => m.games },
                  { label: "MAE", cell: m => formatNumber(m.margin_mae, 2) },
                  { label: "RMSE", cell: m => formatNumber(m.margin_rmse, 2) },
                  { label: "Bias", cell: m => formatSigned(m.margin_bias, 2) },
                  { label: "Total MAE", cell: m => m.total_games ? formatNumber(m.total_mae, 2) : "–" },
                  { label: "Coverage 50 / 80 / 90", cell: m => m.coverage_80 == null
                    ? "–"
                    : [m.coverage_50, m.coverage_80, m.coverage_90].map(value => formatPct(value, 0)).join(" / ") },
                  { label: "Brier / log loss", cell: m => m.brier_score == null
                    ? "–"
                    : `${formatNumber(m.brier_score, 3)} / ${formatNumber(m.log_loss, 3)}` },
                  { label: "Gap", cell: m => {
                    const interval = gapInterval(m);
                    return m.model_minus_market_mae == null ? "–" :
                      describeGap(m.model_minus_market_mae, interval?.[0] ?? null, interval?.[1] ?? null).text;
                  } },
                  { label: "Closer", cell: m => formatPct(m.closer_than_market_share) },
                ]}
              />
              <HowGraded label="What the sources mean">
                <p>
                  Published is the market-informed line, total and scores the
                  site shows, the pure margin mixed with the pregame market spread
                  the model saw when it published. Pure model is the independent
                  projection behind it. Closing line is the benchmark graded on
                  its own. Coverage is the share of results inside each
                  source&apos;s 50, 80, and 90 percent intervals, using the pure
                  model&apos;s frozen intervals and, for the published line, the
                  dispersion predictions are priced with. The published total is graded
                  only for games published since it existed, so its Total MAE rests on
                  fewer games than the other two rows.
                  {livePublished?.probability_games ? (
                    <>
                      {" "}
                      Home win probability from the published pregame line scores
                      Brier {formatNumber(livePublished.brier_score, 3)} and log
                      loss {formatNumber(livePublished.log_loss, 3)} over{" "}
                      {livePublished.probability_games} games
                      {liveClosing?.brier_score != null
                        ? <>. The closing line, priced on the same scale over the same games, scores {formatNumber(liveClosing.brier_score, 3)} and {formatNumber(liveClosing.log_loss, 3)}.</>
                        : ". The closing line's Brier on the same games is not published yet."}
                    </>
                  ) : null}
                  {" "}Gap ranges, where shown, are 95 percent paired bootstrap intervals over games.
                </p>
              </HowGraded>
            </div>

            <SegmentTable title="By model version" rows={versionRows} />

            {copy.segments.map((segment) => (
              <SegmentTable
                key={segment.kind}
                title={segment.title}
                rows={segmentRows(segment.kind)}
              />
            ))}
            <details className="forward-panel space-y-4 p-4">
              <summary className="cursor-pointer text-sm font-medium">
                Data and model diagnostics
              </summary>
              <p className="text-xs text-muted-foreground">
                {copy.diagnostics.note}
              </p>
              {copy.diagnostics.segments.map((segment) => (
                <SegmentTable
                  key={segment.kind}
                  title={segment.title}
                  rows={segmentRows(segment.kind)}
                />
              ))}
            </details>
            <HowGraded label="About these tables">
              <p>
                Segments grade the published line. Market columns use only the games in
                that segment with a closing spread. A segment marked thin has
                fewer than 30 games. The graded games behind this tab are on the{" "}
                <a href="/data" className="underline underline-offset-4">data page</a> as CSV.
              </p>
            </HowGraded>
          </>
        )}
      </section>

      {backtest}
    </div>
  );
}
