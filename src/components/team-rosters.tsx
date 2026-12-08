"use client";

import { Accordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { InfoTip } from "@/components/info-tip";
import { PlayerHeadshot } from "@/components/player-headshot";
import { TeamLogo, type TeamLogoSource } from "@/components/team-logo";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatGrade } from "@/lib/position-grades";
import { cfbPlayerHeadshotUrl } from "@/lib/player-headshots";
import type { RosterPlayer, TeamRoster, TeamRostersCopy } from "@/lib/team-rosters";
import { EMPTY, cn, foldSearch, formatNumber, formatSigned } from "@/lib/utils";

const ALL = "all";
const ROW_WAR = "grid grid-cols-[1.5rem_minmax(0,1fr)_3.5rem_4rem_1rem] items-center gap-2 sm:grid-cols-[2rem_minmax(0,1fr)_5rem_5rem_1rem] sm:gap-3";
const ROW_GRADE = "grid grid-cols-[1.5rem_minmax(0,1fr)_4rem_1rem] items-center gap-2 sm:grid-cols-[2rem_minmax(0,1fr)_5rem_1rem] sm:gap-3";

function RosterHeadshot({ player, logo }: { player: RosterPlayer; logo: TeamLogoSource | undefined }) {
  if (player.unit) return <TeamLogo team={logo} name={player.team} className="h-8 w-8" />;
  return <PlayerHeadshot name={player.name} src={player.headshotUrl ?? cfbPlayerHeadshotUrl(player.id)} className="h-8 w-8" />;
}

function Roster({ team, logo, copy }: { team: TeamRoster; logo: TeamLogoSource | undefined; copy: TeamRostersCopy }) {
  return (
    <Table className="min-w-0">
      <TableHeader>
        <TableRow>
          <TableHead>Player</TableHead>
          <TableHead className="w-14 text-center">Pos</TableHead>
          <TableHead className="w-16 text-center">Grade</TableHead>
          {copy.warLabel && <TableHead className="w-20 text-center">{copy.warLabel}</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {team.players.map((player) => (
          <TableRow key={player.id}>
            <TableCell>
              <span className="flex min-w-0 items-center gap-2.5">
                <RosterHeadshot player={player} logo={logo} />
                <span className="truncate font-medium">{player.name}</span>
              </span>
            </TableCell>
            <TableCell className="text-center font-mono text-xs text-muted-foreground">{player.position}</TableCell>
            <TableCell className="text-center font-mono tabular-nums">{formatGrade(player.grade)}</TableCell>
            {copy.warLabel && (
              <TableCell className="text-center font-mono tabular-nums">
                {player.war == null ? EMPTY : formatSigned(player.war, copy.warDigits)}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function TeamRosters({
  teams,
  logos,
  names = {},
  copy,
}: {
  teams: TeamRoster[];
  logos: Record<string, TeamLogoSource>;
  // Display names where the roster key is a code (LMB clubs).
  names?: Record<string, string>;
  copy: TeamRostersCopy;
}) {
  const [group, setGroup] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  const search = useDeferredValue(foldSearch(query.trim()));
  const nameOf = (team: string) => names[team] ?? team;

  const groups = useMemo(
    () => [...new Set(teams.flatMap((t) => (t.group ? [t.group] : [])))].sort(),
    [teams],
  );
  // The rank is the team's place in the whole league, kept when a filter narrows the list.
  const ranked = useMemo(() => teams.map((team, i) => ({ team, rank: i + 1 })), [teams]);
  const visible = ranked.filter(
    ({ team }) =>
      (group === ALL || team.group === group) &&
      (!search || foldSearch(team.team).includes(search) || foldSearch(names[team.team] ?? "").includes(search)),
  );
  const rankedBy = copy.warLabel ?? "average grade";
  const noun = copy.noun ?? "team";
  const Noun = noun[0].toUpperCase() + noun.slice(1);
  const row = copy.warLabel ? ROW_WAR : ROW_GRADE;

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
        {visible.length === teams.length ? `All ${teams.length} ${noun}s` : `${visible.length} of ${teams.length} ${noun}s`}, ranked by {rankedBy}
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
          <Accordion.Root multiple>
            {visible.map(({ team, rank }) => (
              <Accordion.Item key={team.team} value={team.team} className="border-b border-border">
                <Accordion.Header>
                  <Accordion.Trigger
                    className={cn(
                      row,
                      "group w-full px-1 py-2.5 text-left hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring",
                    )}
                  >
                    <span className="font-mono text-xs text-muted-foreground">{rank}</span>
                    <span className="flex min-w-0 items-center gap-2.5">
                      <TeamLogo team={logos[team.team]} name={nameOf(team.team)} className="h-8 w-8" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{nameOf(team.team)}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {team.players.length} player{team.players.length === 1 ? "" : "s"}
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
                    <ChevronDown
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-transform group-data-[panel-open]:rotate-180"
                    />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Panel className="pb-4">
                  <Roster team={team} logo={logos[team.team]} copy={copy} />
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      )}
    </div>
  );
}
