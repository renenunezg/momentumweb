import { formatNumber } from "@/lib/utils";
import { PageDescription, PageHeader, PageShell, PageTitle, PageMeta } from "@/components/page-layout";
import type { Metadata } from "next";
import {
  fetchLatestRatings,
  fetchPriorWeekRatings,
  fetchTeams,
  fetchUnitRatings,
} from "@/lib/nfl";
import { keepLastGood } from "@/lib/keep-last-good";
import { fetchComparisonProjections } from "@/lib/football-comparison.server";
import { fetchQuarterbacks } from "@/lib/football-quarterbacks.server";
import { LastUpdated } from "@/components/last-updated";
import NflRatings from "@/components/nfl-ratings";
import { HowGraded } from "@/components/how-graded";

// Every read here is expired by the revalidation webhook when its table is
// published, and nothing on the page depends on the clock, so the week is only
// a backstop.
export const revalidate = 604800;

export async function generateMetadata(): Promise<Metadata> {
  const { season, week } = await fetchLatestRatings();
  const year = season ?? new Date().getFullYear();
  return {
    title: `NFL Power Ratings ${year}`,
    description: `Bayesian power ratings for all 32 NFL teams${week != null ? ` through week ${week}` : ""} of the ${year} season, built from drive-level EPA with offense, defense, and unit splits.`,
  };
}

export default async function RatingsPage() {
  const [{ ratings, season, week }, teams] = await Promise.all([
    fetchLatestRatings(),
    fetchTeams(),
  ]);
  const [units, projections, prior, quarterbacks] =
    season != null && week != null
      ? await Promise.all([
          fetchUnitRatings(season, week),
          fetchComparisonProjections("nfl", season, week),
          fetchPriorWeekRatings(season, week),
          fetchQuarterbacks("nfl", season, week),
        ])
      : [[], { games: [], unavailable: false }, { week: null, ratings: {} }, null];
  keepLastGood("NFL ratings projections", projections.unavailable);

  if (ratings.length === 0) {
    return (
      <PageShell>
        <PageTitle>NFL Power Ratings</PageTitle>
        <p className="text-muted-foreground">
          No ratings published yet.
        </p>
      </PageShell>
    );
  }

  const lastUpdated = ratings[0]?.as_of ?? null;
  const sds = ratings.flatMap((r) => r.power_rating_sd ?? []);
  const typicalSd = sds.length
    ? sds.reduce((sum, sd) => sum + sd, 0) / sds.length
    : null;
  const weekLabel =
    season != null && week != null ? `${season} · Week ${week}` : "";

  return (
    <PageShell>
      <PageHeader>
        <div>
          <PageTitle>
            NFL Power Ratings
          </PageTitle>
          <PageMeta>
            {weekLabel && (
              <PageDescription className="type-eyebrow">
                {weekLabel}
              </PageDescription>
            )}
            <LastUpdated timestamp={lastUpdated} schedule="Updates when a new forecast is published" />
          </PageMeta>
          <div className="mt-2">
            <HowGraded
              label="How this works"
              lead="A team's rating is its expected scoring margin against an average opponent on a neutral field."
            >
              <p>
                Ratings are refit each week from drive-level EPA and split into
                offense and defense points per game. The coming week&apos;s
                matchups have no effect on them.
              </p>
              <p>
                Off and Def are points per game above an average opponent, and Rating
                is their sum. Pure − market is the fitted model rating, before the market
                blend, minus market-implied strength from earlier closing spreads.
                {typicalSd != null && (
                  <>
                    {" "}A team&apos;s rating carries about {formatNumber(typicalSd)}{" "}
                    points of uncertainty (one standard deviation).
                  </>
                )}
                {prior.week != null && (
                  <>
                    {" "}Chg is the change in rating since the week {prior.week}{" "}
                    ratings.
                  </>
                )}
              </p>
            </HowGraded>
          </div>
        </div>
      </PageHeader>

      <NflRatings
        ratings={ratings}
        units={units.map(unit => ({ ...unit, qb: quarterbacks?.get(unit.team_abbr) }))}
        projections={projections}
        teams={[...teams.values()]}
        prior={prior}
      />
    </PageShell>
  );
}
