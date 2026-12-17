"use client";

import { useMemo, useState } from "react";
import type {
  CfbTeamIdentity,
  CfbTeamRating,
  CfbTeamUnitRating,
} from "@/lib/types";
import type { ComparisonProjections } from "@/lib/football-comparison";
import { replaceLocation, useLocationSearch } from "@/lib/use-location-search";
import { GroupRatings } from "@/components/group-ratings";
import {
  PowerRatingsTable,
  type LimitedDataRule,
  type RatingChange,
} from "@/components/power-ratings-table";
import { ToggleGroup } from "@/components/toggle-group";
import { FootballTeamComparison } from "@/components/football-team-comparison";
import { FOOTBALL_UNIT_COLUMNS as UNIT_COLUMNS, type Quarterback } from "@/lib/football-units";
import { UnitProfile, UnitRatingsTable } from "@/components/unit-ratings-table";
import { ViewTabPanel, ViewTabs } from "@/components/view-tabs";
import { DownloadCardLink } from "@/components/download-card-link";
import { slug } from "@/lib/utils";

const TOP_25 = 25;

const VIEWS = [
  { key: "top25", label: "Top 25" },
  { key: "fbs", label: "FBS" },
  { key: "fcs", label: "FCS" },
  { key: "conference", label: "Conference" },
  { key: "units", label: "Units" },
  { key: "compare", label: "Compare" },
] as const;

type View = (typeof VIEWS)[number]["key"];

const CLASSES = [
  { key: "fbs", label: "FBS" },
  { key: "fcs", label: "FCS" },
  { key: "all", label: "All D1" },
] as const;

type ClassKey = (typeof CLASSES)[number]["key"];

const marketStrength = (row: CfbTeamRating) => ({
  rating: row.market_rating,
  sd: row.market_rating_sd,
  games: row.market_rating_games,
  asOf: row.as_of,
});

const LIMITED: LimitedDataRule = {
  isLimited: (r) => r.missing_input_count != null && r.missing_input_count >= 4,
  rowNote:
    "Several rating inputs are unavailable for this team, so treat the rating as degraded.",
  allNote:
    "Several rating inputs are unavailable for every team here, so treat these ratings as degraded.",
};

const rowKey = (r: { team_id: number }) => r.team_id;
const RATING_TIP =
  "Points above an average FBS team on a neutral field: the fitted rating moved part of the way toward the team's market-history rating.";

export default function CfbRatings({
  ratings,
  units,
  projections,
  teams,
  prior,
  standings,
}: {
  ratings: CfbTeamRating[];
  units: (CfbTeamUnitRating & { qb?: Quarterback })[];
  projections: ComparisonProjections;
  teams: CfbTeamIdentity[];
  prior: { week: number | null; ratings: Record<number, number> };
  standings: Record<number, string>;
}) {
  // Search params are read in the browser without opting the server page into
  // dynamic rendering. The server snapshot uses the default view, then deep
  // links switch locally after hydration without a refetch.
  const search = useLocationSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const requestedView = params.get("class");
  const view: View =
    VIEWS.find((option) => option.key === requestedView)?.key ?? "top25";
  const initialConference = params.get("conf") ?? undefined;

  const teamById = useMemo(
    () => new Map(teams.map((t) => [t.team_id, t])),
    [teams]
  );
  const logo = (r: { team_id: number }) => teamById.get(r.team_id);
  const profile = (team: CfbTeamRating) => (
    <UnitProfile units={units} columns={UNIT_COLUMNS} selected={units.find(u => rowKey(u) === rowKey(team))} />
  );
  const standing = (r: { team_id: number }) => standings[r.team_id] ?? null;

  const change = useMemo<RatingChange<CfbTeamRating> | undefined>(
    () =>
      prior.week == null
        ? undefined
        : {
            label: `Change in model rating since week ${prior.week}`,
            short: `Since wk ${prior.week}`,
            value: (r) => {
              const before = prior.ratings[r.team_id];
              return before == null ? null : r.power_rating - before;
            },
          },
    [prior]
  );

  // Every view is a slice of the ratings already in the browser, so switching
  // only updates the URL-backed client view: no navigation, no refetch.
  const visible = useMemo(() => {
    if (view === "fbs" || view === "fcs")
      return ratings.filter((r) => r.classification === view);
    // Top 25 ranks across all of D1; today that is every FBS team, but an FCS
    // team good enough to crack it should show up rather than be filtered out.
    return ratings.slice(0, TOP_25);
  }, [ratings, view]);

  function select(next: View) {
    const url = new URL(window.location.href);
    if (next === "top25") url.searchParams.delete("class");
    else url.searchParams.set("class", next);
    if (next !== "conference") url.searchParams.delete("conf");
    replaceLocation(url);
  }

  function selectConference(name: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("class", "conference");
    url.searchParams.set("conf", name);
    replaceLocation(url);
  }

  // The top 25 has a post-sized image, saved from the tab row; a conference
  // has one at its own heading, and the units view two beside its table, with
  // a label each. FBS and FCS are too long for one.
  const hasCard = view === "top25";
  const { season, week } = ratings[0];
  const card = (name: string) => ({
    href: `/cfb/ratings/card/${name}`,
    filename: `cfb-ratings-${name}-${season}-week-${week}.png`,
  });

  return (
    <ViewTabs
      label="Ratings view"
      options={VIEWS}
      value={view}
      onValueChange={select}
      aside={hasCard && <DownloadCardLink {...card(view)} />}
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
            sport="cfb"
          />
        ) : view === "conference" ? (
          <GroupRatings
            profile={profile}
            compareParam="class"
            ratings={ratings}
            rowKey={rowKey}
            logo={logo}
            ratingTip={RATING_TIP}
            groupOf={(r) => r.conference ?? "Independent"}
            tierOf={(r) => r.classification ?? "fbs"}
            tiers={["fbs", "fcs"]}
            label="Conference"
            overallRankLabel="D1 Rk"
            initialGroup={initialConference}
            onSelect={selectConference}
            action={(conference) => <DownloadCardLink {...card(slug(conference))} />}
            market={marketStrength}
            limited={LIMITED}
            change={change}
            standing={standing}
          />
        ) : view === "units" ? (
          <CfbUnitRatings units={units} ratings={ratings} logo={logo} card={card} />
        ) : (
          <PowerRatingsTable
            profile={profile}
            compareParam="class"
            rows={visible}
            cardPageSize={TOP_25}
            heatmapRows={ratings}
            searchRows={view === "top25" ? ratings : undefined}
            searchScope={view === "top25" ? "Search includes all D1 teams" : undefined}
            rowKey={rowKey}
            logo={logo}
            ratingTip={RATING_TIP}
            caption={`${VIEWS.find((v) => v.key === view)?.label} power ratings`}
            group={{ label: "Conference", value: (r) => r.conference }}
            market={marketStrength}
            tag={(r) =>
              view === "top25" && r.classification !== "fbs" ? (
                <span className="type-eyebrow ml-2 text-muted-foreground">
                  {r.classification ?? "?"}
                </span>
              ) : null
            }
            limited={LIMITED}
            change={change}
            standing={standing}
          />
        )}
      </ViewTabPanel>
    </ViewTabs>
  );
}

function CfbUnitRatings({
  units,
  ratings,
  logo,
  card,
}: {
  units: CfbTeamUnitRating[];
  ratings: CfbTeamRating[];
  logo: (r: { team_id: number }) => CfbTeamIdentity | undefined;
  card: (name: string) => { href: string; filename: string };
}) {
  const [classification, setClassification] = useState<ClassKey>("fbs");
  const powerRank = useMemo(
    () => new Map<string | number, number>(ratings.map((r, i) => [r.team_id, i + 1])),
    [ratings]
  );
  const ratingsSeason = ratings[0]?.season ?? null;
  const sourceSeasons = useMemo(
    () =>
      [...new Set(units.map((u) => u.source_season).filter((s) => s != null))].sort(
        (a, b) => a - b
      ),
    [units]
  );
  const shown = useMemo(
    () =>
      units.filter(
        (u) => classification === "all" || u.classification === classification
      ),
    [units, classification]
  );

  if (units.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Unit ratings have not been published for this ratings snapshot.
      </p>
    );
  }

  return (
    <UnitRatingsTable
      units={shown}
      heatmapUnits={units}
      columns={UNIT_COLUMNS}
      defaultSort="pass_offense"
      rowKey={rowKey}
      logo={logo}
      powerRank={powerRank}
      caption={`${CLASSES.find((c) => c.key === classification)?.label} unit ratings`}
      intro={
        <>
          Opponent-adjusted PPA per game above an average FBS team. Positive is
          better in every column.
          {sourceSeasons.length === 1 &&
            (ratingsSeason != null && sourceSeasons[0] < ratingsSeason ? (
              <> Preseason unit ratings use {sourceSeasons[0]} game history.</>
            ) : (
              <> Unit ratings use {sourceSeasons[0]} games played so far.</>
            ))}
        </>
      }
      action={(key) => (
        <>
          Rank
          <DownloadCardLink
            {...card(`${key}-${classification}`)}
            label={`${UNIT_COLUMNS.find((column) => column.key === key)?.label} ranking`}
          />
          Top 5
          <DownloadCardLink {...card("units")} label="FBS top 5 by unit" />
        </>
      )}
      controls={
        <ToggleGroup
          label="Classification"
          options={CLASSES}
          value={classification}
          onChange={setClassification}
          className="shrink-0"
        />
      }
      badge={(u) =>
        u.unit_history_missing
          ? {
              label: "No history",
              note: "No prior-season unit history is available, so all unit values use the neutral fallback.",
            }
          : null
      }
    />
  );
}
