"use client";

import { ChevronRight } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { InfoTip } from "@/components/info-tip";
import { IntentLink } from "@/components/navigation-link";
import { TeamLogo } from "@/components/team-logo";
import type { TeamRostersCopy, TeamSummary } from "@/lib/team-rosters";
import { EMPTY, cn, foldSearch, formatNumber, formatSigned } from "@/lib/utils";

const ALL = "all";
const ROW_WAR = "grid grid-cols-[1.5rem_minmax(0,1fr)_3.5rem_4rem_1rem] items-center gap-2 sm:grid-cols-[2rem_minmax(0,1fr)_5rem_5rem_1rem] sm:gap-3";
const ROW_GRADE = "grid grid-cols-[1.5rem_minmax(0,1fr)_4rem_1rem] items-center gap-2 sm:grid-cols-[2rem_minmax(0,1fr)_5rem_1rem] sm:gap-3";

// The By team list: every team ranked by its score, each row linking to the
// team's page. Links prefetch only on intent, so a list of 138 programs does
// not build every team page it shows.
export function TeamList({ teams, copy }: { teams: TeamSummary[]; copy: TeamRostersCopy }) {
  const [group, setGroup] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  const search = useDeferredValue(foldSearch(query.trim()));
  const noun = copy.noun ?? "team";
  const Noun = noun[0].toUpperCase() + noun.slice(1);
  const row = copy.warLabel ? ROW_WAR : ROW_GRADE;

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
    <div className="space-y-section">
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
        {copy.groupLabel && groups.length > 0 && (
          <select
            aria-label={copy.groupLabel}
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            className="h-10 min-w-0 rounded-md border border-input bg-background px-2 text-sm"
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
          className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm sm:w-56"
        />
      </div>
      <p className="font-mono text-xs text-muted-foreground">
        {visible.length === teams.length ? `All ${teams.length} ${noun}s` : `${visible.length} of ${teams.length} ${noun}s`}, ranked by {copy.warLabel ?? "average grade"}
      </p>
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">No {noun}s match.</p>
      ) : (
        <div>
          <div className={cn(row, "type-eyebrow border-y border-rule-strong px-1 py-2 text-muted-foreground")}>
            <span>#</span>
            <span>{Noun}</span>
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
          <ol>
            {visible.map(({ team, rank }) => (
              <li key={team.team} className="border-b border-border">
                <IntentLink
                  href={team.href}
                  className={cn(row, "px-1 py-2.5 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring")}
                >
                  <span className="font-mono text-xs text-muted-foreground">{rank}</span>
                  <span className="flex min-w-0 items-center gap-2.5">
                    <TeamLogo team={team.logo} name={team.name} className="h-8 w-8" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{team.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {team.size} player{team.size === 1 ? "" : "s"}
                        {team.group ? ` · ${team.group}` : ""}
                      </span>
                    </span>
                  </span>
                  <span className={cn("text-center font-mono text-sm tabular-nums", !copy.warLabel && "font-bold text-primary")}>
                    {team.averageGrade == null ? EMPTY : formatNumber(team.averageGrade, 1)}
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
