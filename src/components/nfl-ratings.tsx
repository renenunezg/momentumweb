"use client";

import { useMemo } from "react";
import type {
  NflTeamIdentity,
  NflTeamRating,
  NflTeamUnitRating,
} from "@/lib/types";
import type { ComparisonProjections } from "@/lib/football-comparison";
import { replaceLocation, useLocationSearch } from "@/lib/use-location-search";
import { GroupRatings } from "@/components/group-ratings";
import {
  PowerRatingsTable,
  type LimitedDataRule,
  type RatingChange,
  type RatingGap,
} from "@/components/power-ratings-table";
import { FootballTeamComparison } from "@/components/football-team-comparison";
import { NFL_UNIT_COLUMNS as UNIT_COLUMNS, type Quarterback } from "@/lib/football-units";
import { nflPureMinusMarket } from "@/lib/rating-gap";
import { UnitProfile, UnitRatingsTable } from "@/components/unit-ratings-table";
import { ViewTabPanel, ViewTabs } from "@/components/view-tabs";
import { DownloadCardLink } from "@/components/download-card-link";

const VIEWS = [
  { key: "all", label: "All" },
  { key: "afc", label: "AFC" },
  { key: "nfc", label: "NFC" },
  { key: "division", label: "Division" },
  { key: "units", label: "Units" },
  { key: "compare", label: "Compare" },
] as const;

type View = (typeof VIEWS)[number]["key"];

const LIMITED: LimitedDataRule = {
  isLimited: (r) => r.missing_input_count != null && r.missing_input_count >= 1,
  rowNote:
    "A preseason rating input is unavailable for this team, so treat the rating as degraded.",
  allNote:
    "A preseason rating input is unavailable for every team here, so treat these ratings as degraded.",
};

const rowKey = (r: { team_abbr: string }) => r.team_abbr;
const RATING_TIP =
  "Expected scoring margin against an average opponent on a neutral field, in points.";

const PURE_MINUS_MARKET: RatingGap<NflTeamRating> = {
  label: "Pure − market",
  title:
    "Fitted model rating, before the market blend, minus market-implied strength from earlier closing spreads, in points. It shows where the model and market disagree about a team and is not a betting edge on a game.",
  value: nflPureMinusMarket,
};

export default function NflRatings({
  ratings,
  units,
  projections,
  teams,
  prior,
}: {
  ratings: NflTeamRating[];
  units: (NflTeamUnitRating & { qb?: Quarterback })[];
  projections: ComparisonProjections;
  teams: NflTeamIdentity[];
  prior: { week: number | null; ratings: Record<string, number> };
}) {
  // Search params are read in the browser without opting the server page into
  // dynamic rendering. The server snapshot uses the default view, then deep
  // links switch locally after hydration without a refetch.
  const search = useLocationSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const requestedView = params.get("view");
  const view: View =
    VIEWS.find((option) => option.key === requestedView)?.key ?? "all";
  const initialDivision = params.get("division") ?? undefined;

  const teamByAbbr = useMemo(
    () => new Map(teams.map((t) => [t.team_abbr, t])),
    [teams]
  );
  const logo = (r: { team_abbr: string }) => teamByAbbr.get(r.team_abbr);
  const profile = (team: NflTeamRating) => (
    <UnitProfile units={units} columns={UNIT_COLUMNS} selected={units.find(u => rowKey(u) === rowKey(team))} />
  );

  const change = useMemo<RatingChange<NflTeamRating> | undefined>(
    () =>
      prior.week == null
        ? undefined
        : {
            label: `Change in rating since week ${prior.week}`,
            short: `Since wk ${prior.week}`,
            value: (r) => {
              const before = prior.ratings[r.team_abbr];
              return before == null ? null : r.power_rating - before;
            },
          },
    [prior]
  );

  // Weeks published before the market rating existed have nothing to show.
  const gap = ratings.some((r) => r.market_rating != null)
    ? PURE_MINUS_MARKET
    : undefined;

  const visible = useMemo(() => {
    if (view === "afc" || view === "nfc")
      return ratings.filter((r) => r.conference?.toLowerCase() === view);
    return ratings;
  }, [ratings, view]);

  const powerRank = useMemo(
    () => new Map<string | number, number>(ratings.map((r, i) => [r.team_abbr, i + 1])),
    [ratings]
  );

  function select(next: View) {
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("view");
    else url.searchParams.set("view", next);
    if (next !== "division") url.searchParams.delete("division");
    replaceLocation(url);
  }

  function selectDivision(name: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("view", "division");
    url.searchParams.set("division", name);
    replaceLocation(url);
  }

  // Every table view has one post-sized image, saved from the tab row. The
  // units view has two, so they sit by its table with a label each.
  const hasCard = view !== "compare" && view !== "units";
  const { season, week } = ratings[0];

  return (
    <ViewTabs
      label="Ratings view"
      options={VIEWS}
      value={view}
      onValueChange={select}
      aside={
        hasCard && (
          <DownloadCardLink
            href={`/nfl/ratings/card/${view}`}
            filename={`nfl-ratings-${view}-${season}-week-${week}.png`}
          />
        )
      }
    >
      <ViewTabPanel value={view}>
        {view === "compare" ? (
          <FootballTeamComparison
            ratings={ratings}
            units={units}
            projections={projections}
            rowKey={rowKey}
            unitKey={rowKey}
            logo={logo}
            limited={LIMITED}
            sport="nfl"
          />
        ) : view === "division" ? (
          <GroupRatings
            profile={profile}
            compareParam="view"
            ratings={ratings}
            rowKey={rowKey}
            logo={logo}
            shortName={rowKey}
            ratingTip={RATING_TIP}
            groupOf={(r) => r.division ?? "Unknown"}
            tierOf={(r) => r.conference ?? "AFC"}
            tiers={["AFC", "NFC"]}
            label="Division"
            overallRankLabel="NFL Rk"
            initialGroup={initialDivision}
            onSelect={selectDivision}
            limited={LIMITED}
            gap={gap}
            change={change}
          />
        ) : view === "units" ? (
          units.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Unit ratings appear once the season has played games. The
              preseason forecast publishes team ratings only.
            </p>
          ) : (
            <UnitRatingsTable
              units={units}
              columns={UNIT_COLUMNS}
              defaultSort="pass_offense"
              rowKey={rowKey}
              logo={logo}
              shortName={rowKey}
              powerRank={powerRank}
              caption="NFL unit ratings"
              action={(key) => (
                <>
                  Rank
                  <DownloadCardLink
                    href={`/nfl/ratings/card/${key}`}
                    filename={`nfl-ratings-${key}-${season}-week-${week}.png`}
                    label={`${UNIT_COLUMNS.find((column) => column.key === key)?.label} ranking`}
                  />
                  Top 5
                  <DownloadCardLink
                    href="/nfl/ratings/card/units"
                    filename={`nfl-ratings-units-${season}-week-${week}.png`}
                    label="Top 5 by unit"
                  />
                </>
              )}
              intro="Points per game above league average, opponent adjusted. They sit beside the power ratings and do not sum to Off and Def. The line ratings attribute outcomes without snap-level film data."
            />
          )
        ) : (
          <PowerRatingsTable
            profile={profile}
            compareParam="view"
            rows={visible}
            heatmapRows={ratings}
            rowKey={rowKey}
            logo={logo}
            shortName={rowKey}
            ratingTip={RATING_TIP}
            caption={`${VIEWS.find((v) => v.key === view)?.label} power ratings`}
            group={{ label: "Division", value: (r) => r.division }}
            limited={LIMITED}
            gap={gap}
            change={change}
          />
        )}
      </ViewTabPanel>
    </ViewTabs>
  );
}
