"use client";

import { ChevronRight } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { GradeBar } from "./grade-bar";
import { InfoTip } from "@/components/info-tip";
import { IntentLink } from "@/components/navigation-link";
import { TeamLogo } from "@/components/team-logo";
import type { TeamRostersCopy, TeamSummary } from "@/lib/team-rosters";
import { EMPTY, cn, foldSearch, formatNumber, formatSigned } from "@/lib/utils";

const ALL = "all";
const ROW = "grid grid-cols-[1.4rem_minmax(0,1fr)_3.5rem_1rem] items-center gap-1 sm:grid-cols-[2rem_minmax(0,1fr)_5rem_10rem_1rem] sm:gap-3";
const WITH_WAR = "grid-cols-[1.4rem_minmax(0,1fr)_3.5rem_3.5rem_1rem] sm:grid-cols-[2rem_minmax(0,1fr)_5rem_10rem_6rem_1rem]";

// The By team list: every team ranked by its score, each row linking to the
// team's page. Links prefetch only on intent, so a list of 138 programs does
// not build every team page it shows.
export function TeamList({ teams, copy }: { teams: TeamSummary[]; copy: TeamRostersCopy }) {
  const [group, setGroup] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  const search = useDeferredValue(foldSearch(query.trim()));
  const noun = copy.noun ?? "team";
  const Noun = noun[0].toUpperCase() + noun.slice(1);
  const row = cn(ROW, copy.warLabel && WITH_WAR, "px-2 sm:px-4");

  const groups = useMemo(
    () => [...new Set(teams.flatMap((t) => (t.group ? [t.group] : [])))].sort(),
    [teams],
  );
  // The rank is the team's place in the whole league, kept when a filter narrows the list.
  const ranked = useMemo(() => teams.map((team, i) => ({ team, rank: i + 1 })), [teams]);
  const visible = ranked.filter(
    ({ team }) =>
      (group === ALL || team.group === group) &&
      (!search || foldSearch(team.name).includes(search) || foldSearch(team.team).includes(search)),
  );

  return (
    <div className="space-y-3">
      <div className="board-tools">
        {copy.groupLabel && groups.length > 0 && (
          <select
            aria-label={copy.groupLabel}
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            className="h-10 flex-1 text-sm sm:flex-none"
          >
            <option value={ALL}>{copy.groupLabel}</option>
            {groups.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        )}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${noun}`}
          aria-label={`Search ${noun}`}
          className="h-10 w-1/2 flex-1 text-sm sm:max-w-64"
        />
        <p role="status" className="w-full text-xs text-muted-foreground sm:ml-auto sm:w-auto">
        {visible.length === teams.length ? `All ${teams.length} ${noun}s` : `${visible.length} of ${teams.length} ${noun}s`}, ranked by {copy.warLabel ?? "average grade"}
        </p>
      </div>
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">No {noun}s match.</p>
      ) : (
        <div className="forward-panel overflow-hidden">
          <div className={cn(row, "board-heading type-eyebrow py-2 text-muted-foreground")}>
            <span>#</span>
            <span>{Noun}</span>
            <span className="hidden text-center sm:block">Players</span>
            <span className="inline-flex items-center justify-center gap-1 text-center">
              Avg grade <InfoTip text={copy.gradeTip} label="What is the average grade?" />
            </span>
            {copy.warLabel && (
              <span className="inline-flex items-center justify-center gap-1 text-center">
                {copy.warLabel}
                {copy.warTip && <InfoTip text={copy.warTip} label={`What is ${noun} ${copy.warLabel}?`} />}
              </span>
            )}
            <span aria-hidden="true" />
          </div>
          <ol className="board-list">
            {visible.map(({ team, rank }) => (
              <li key={team.team}>
                <IntentLink
                  href={team.href}
                  className={cn(row, "group py-2 hover:bg-muted/60 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring")}
                >
                  <span className="font-mono text-xs text-muted-foreground">{rank}</span>
                  <span className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <TeamLogo team={team.logo} name={team.name} className="size-6 sm:size-8" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-tight group-hover:text-primary sm:text-base">{team.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        <span className="sm:hidden">{team.size} player{team.size === 1 ? "" : "s"}{team.group && " · "}</span>
                        {team.group}
                      </span>
                    </span>
                  </span>
                  <span className="hidden text-center text-sm tabular-nums sm:block">{team.size}</span>
                  <span className={cn("flex items-center justify-center gap-2 text-sm tabular-nums", !copy.warLabel && "font-bold text-primary")}>
                    <span className="w-8 text-center">{team.averageGrade == null ? EMPTY : formatNumber(team.averageGrade, 1)}</span>
                    <span className="hidden sm:inline-flex"><GradeBar grade={team.averageGrade} /></span>
                  </span>
                  {copy.warLabel && (
                    <span className="text-center font-mono text-sm font-bold tabular-nums text-primary">
                      {team.war == null ? EMPTY : formatSigned(team.war, 1)}
                    </span>
                  )}
                  <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
                </IntentLink>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
