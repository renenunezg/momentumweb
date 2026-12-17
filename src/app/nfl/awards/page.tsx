import { PageDescription, PageHeader, PageSection, PageShell, PageTitle, PageMeta } from "@/components/page-layout";
import { NavigationLink } from "@/components/navigation-link";
import { DownloadCardLink } from "@/components/download-card-link";
import { NFL_PLAYER_SECTIONS, PlayerSectionTabs } from "@/components/player-section-tabs";
import type { Metadata } from "next";
import { AWARDS, type AwardKey } from "@/lib/nfl-awards-types";
import { fetchAwards, TRAJECTORY_LINES } from "@/lib/nfl-awards";
import { fetchGradeTeams } from "@/lib/nfl";
import { NflAwardsBoard } from "@/components/nfl-awards-board";
import { NflAwardsTrajectory } from "@/components/nfl-awards-trajectory";
import { PlayerHeadshot } from "@/components/player-headshot";
import { LastUpdated } from "@/components/last-updated";
import { HowGraded } from "@/components/how-graded";
import { KpiCard } from "@/components/kpi-card";
import { TAB_ITEM, TAB_LIST, TAB_OFF, TAB_ON } from "@/lib/tab-styles";
import { cn } from "@/lib/utils";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "NFL MVP and Awards Tracker",
  description: "Weekly forecasts for NFL MVP, Offensive and Defensive Player of the Year, Rookie of the Year, and Coach of the Year, with player performance and historical validation.",
};
const percent = (n: number | undefined) => n == null ? "Unavailable" : `${Math.round(n * 100)}%`;
const notice = "text-sm text-muted-foreground";

export default async function AwardsPage({ searchParams }: {
  searchParams: Promise<{ award?: string; season?: string; week?: string }>;
}) {
  const params = await searchParams;
  const award: AwardKey = params.award && Object.hasOwn(AWARDS, params.award) ? params.award as AwardKey : "MVP";
  const season = params.season && /^\d{4}$/.test(params.season) ? Number(params.season) : undefined;
  const week = params.week && /^\d{1,2}$/.test(params.week) ? Number(params.week) : undefined;
  const [{ snapshots, meta, board, history, trajectory, unavailable }, teams] = await Promise.all([
    fetchAwards(award, season, week),
    fetchGradeTeams(),
  ]);
  const query = (a: AwardKey, s?: number, w?: number) => `/nfl/awards?${new URLSearchParams({ award: a,
    ...(s == null ? {} : { season: String(s) }), ...(w == null ? {} : { week: String(w) }) })}`;
  const leader = board[0];
  return <PageShell>
    <PageHeader><div>
      <PageTitle>NFL MVP and Awards Tracker</PageTitle>
      {meta && <PageMeta>
        <PageDescription className="type-eyebrow">{meta.season} · Through week {meta.week}</PageDescription>
        <LastUpdated timestamp={meta.as_of} schedule="Updates after completed weekly games" />
      </PageMeta>}
    </div></PageHeader>
    <PlayerSectionTabs sections={NFL_PLAYER_SECTIONS} />

    <HowGraded label="How this works" lead={<>A weekly forecast of each award winner, fitted on earlier seasons.</>}>
      <p>Each award has a separate regularized model trained on earlier seasons only. Candidates come from statistics available at the selected cutoff. Missing winners count as misses. The model predicts award winners and does not estimate ballot share.</p>
      <p>Remaining-season player totals shrink toward prior-season rates with a four-game prior. Team records use a beta prior. Coach forecasts compare projected wins with a preseason baseline formed from the prior season record. These projections assume continued availability and do not yet model future injury risk. Full-game production informs the award forecast, and competitive-drive EPA is a separate performance measure. Awards do not change team ratings.</p>
      <p>Historical results use reconstructed source files and a 24-hour result-availability assumption. Previously inspected years count as retrospective validation. CPOY training excludes seasons before the 2024 criteria change.</p>
      {meta && <p>Winner hit rate: {percent(meta.validation.winner_hit_rate)}. Winner coverage: {percent(meta.validation.winner_pool_coverage)}. Log loss: {meta.validation.log_loss?.toFixed(2) ?? "unavailable"}. Brier score: {meta.validation.brier?.toFixed(2) ?? "unavailable"}.</p>}
      <p>Precise probabilities require at least eight validation seasons, complete winner coverage, better log loss than a uniform baseline, and a leader-confidence gap of at most ten percentage points. Until then, rankings remain experimental.</p>
      <p>Sources: <a className="underline" href="https://nflreadpy.nflverse.com/api/load_functions/">nflverse player and schedule data</a>, <a className="underline" href="https://static.clubs.nfl.com/image/upload/saints/bvaqvsl0fwdhlxu6wnw2.pdf">NFL Record and Fact Book</a>, and <a className="underline" href="https://amp.nfl.com/news/list-of-nfl-honors-award-winners-from-2025-nfl-season">NFL Honors results</a>.</p>
    </HowGraded>

    <nav aria-label="NFL awards" className={TAB_LIST}>
      {(Object.keys(AWARDS) as AwardKey[]).map((key) => <NavigationLink prefetch={true} scroll={false} key={key} href={query(key, season, week)}
        aria-current={award === key ? "page" : undefined} title={AWARDS[key]}
        className={cn(TAB_ITEM, award === key ? TAB_ON : TAB_OFF)}>{key}</NavigationLink>)}
    </nav>

    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="type-section">{AWARDS[award]}</h2>
      {!unavailable && meta?.status === "ready" && (
        <DownloadCardLink href={`/nfl/awards/card/${award.toLowerCase()}`} filename={`nfl-${award.toLowerCase()}-top-10.png`} label="Top 10 PNG" />
      )}
    </div>
    {unavailable ? <p role="status" className={notice}>Awards data is temporarily unavailable. Please try again later.</p>
      : !meta ? <p className={notice}>No snapshot has been published for this selection yet. Forecasts appear after completed regular-season games.</p>
      : <>
        {meta.status === "watchlist" ? <PageSection>
          <p className={notice}>Injury-return candidates, listed alphabetically: there is too little comparable history under the revised criteria to forecast CPOY.</p>
          <ul className="grid gap-x-8 sm:grid-cols-2">{[...board].sort((a, b) => a.candidate_name.localeCompare(b.candidate_name)).map((row) => <li className="border-b border-border py-3" key={row.candidate_id}>
            <div className="flex items-center gap-2.5"><PlayerHeadshot name={row.candidate_name} src={row.headshot_url} className="h-9 w-9" /><div><h3 className="font-medium">{row.candidate_name}</h3><p className="text-xs text-muted-foreground">{row.team} · {row.position}</p></div></div>
            <p className="mt-2 text-sm text-muted-foreground">{row.context_reason}</p>{row.context_source?.startsWith("https://") && <a className="mt-1 inline-block text-xs underline" href={row.context_source}>Source context</a>}
          </li>)}</ul>
        </PageSection> : meta.status !== "ready" ? <p className={notice}>{meta.status === "missing_comeback_context"
          ? "Comeback forecasts need dated, sourced eligibility context. This award has not passed that data check yet."
          : meta.status === "insufficient_history" ? "There is not enough eligible historical data to fit this award model yet."
          : "Waiting for completed regular-season games before building this award board."}</p>
          : <>
            <NflAwardsTrajectory publishable={meta.validation.probabilities_publishable} points={trajectory} leaders={board.slice(0, TRAJECTORY_LINES)} />
            <div className="grid grid-cols-2 gap-4 border-y border-rule-strong py-4 sm:grid-cols-3">
              <div className="flex min-w-0 items-center gap-3">
                {leader && <PlayerHeadshot name={leader.candidate_name} src={leader.headshot_url} className="h-12 w-12" />}
                <KpiCard label="Forecast leader" value={leader?.candidate_name ?? "–"} sub={leader ? `${leader.team} · ${leader.position}` : undefined}
                  tooltip="The candidate ranked first by this week's award forecast." />
              </div>
              <KpiCard label="Top-three hit rate" value={percent(meta.validation.top_three_rate)} sub={`${meta.validation.seasons} validation seasons`}
                tooltip="How often the eventual winner sat in the forecast's top three at this point of the season, across retrospective validation seasons." />
              <KpiCard label="Forecast status" value={meta.validation.probabilities_publishable ? "Validated" : "Experimental"}
                sub={meta.validation.probabilities_publishable ? "win probabilities shown" : "win probabilities withheld"}
                tooltip="Win probabilities appear once the model passes its validation checks; until then the board is a ranking." />
            </div>
            <NflAwardsBoard rows={board} award={award} teams={teams} />
          </>}
        {history.length > 0 && <PageSection>
          <h2 className="type-section">Weekly leaders</h2>
          <ol className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-rule-strong py-4 sm:grid-cols-4 lg:grid-cols-6">
            {history.map((row) => {
              const current = row.season === meta.season && row.week === meta.week;
              return <li key={row.week} className="min-w-0">
                <NavigationLink prefetch={true} scroll={false} href={query(award, row.season, row.week)} aria-current={current ? "page" : undefined}
                  className="group block min-w-0 focus-visible:outline-2 focus-visible:outline-ring">
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className={cn("type-eyebrow", current ? "text-primary" : "text-muted-foreground")}>Week {row.week}</span>
                    <span className="flex min-w-0 items-center gap-2">
                      <PlayerHeadshot name={row.candidate_name} src={row.headshot_url} className="h-9 w-9" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-medium group-hover:underline">{row.candidate_name}</span>
                        <span className="type-meta text-muted-foreground">{row.team}</span>
                      </span>
                    </span>
                  </span>
                </NavigationLink>
              </li>;
            })}
          </ol>
        </PageSection>}
        {snapshots.length > 1 && <HowGraded label="Every snapshot">
          <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">{snapshots.map((s) => {
            const current = s.season === meta.season && s.week === meta.week;
            return <NavigationLink prefetch={true} scroll={false} key={`${s.season}-${s.week}`} href={query(award, s.season, s.week)} aria-current={current ? "page" : undefined}
              className={cn("rounded-md border px-2 py-1 font-mono text-xs tabular-nums hover:bg-muted", current ? "border-primary text-foreground" : "border-border")}>{s.season} · W{s.week}</NavigationLink>;
          })}</div>
        </HowGraded>}
      </>}
  </PageShell>;
}
