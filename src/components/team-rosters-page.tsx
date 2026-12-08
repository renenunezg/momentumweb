import { Fragment } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PageDescription, PageHeader, PageShell, PageTitle, PageMeta } from "@/components/page-layout";
import { PlayerSectionTabs } from "@/components/player-section-tabs";
import { LastUpdated } from "@/components/last-updated";
import { IntentLink } from "@/components/navigation-link";
import { PlayerHeadshot } from "@/components/player-headshot";
import { TeamList } from "@/components/team-rosters";
import { TeamLogo, type TeamLogoSource } from "@/components/team-logo";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatGrade } from "@/lib/position-grades";
import { POSITION_LABELS, type PositionGroup } from "@/lib/position-traits";
import { cfbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { teamSlug, teamSummaries, type RosterPlayer, type TeamRostersData } from "@/lib/team-rosters";
import { EMPTY, formatNumber, formatSigned } from "@/lib/utils";

// The By team list and team pages of every sport's Player Grades. Each sport's
// routes pass the data its loader read; the team pages render on first visit
// and are refreshed by the same webhook as the list.

function nounOf(data: TeamRostersData): string {
  return data.copy.noun ?? "team";
}

function capitalized(word: string): string {
  return word[0].toUpperCase() + word.slice(1);
}

export function teamListMetadata(data: TeamRostersData): Metadata {
  return {
    title: `${data.league} Player Grades by ${capitalized(nounOf(data))} ${data.seasonLabel}`,
    description: data.listDescription,
  };
}

function findTeam(data: TeamRostersData, slug: string) {
  const rank = data.teams.findIndex((t) => teamSlug(t.team) === slug);
  return rank === -1 ? null : { team: data.teams[rank], rank: rank + 1, name: data.names[data.teams[rank].team] ?? data.teams[rank].team };
}

export function teamPageMetadata(data: TeamRostersData, slug: string): Metadata {
  const found = findTeam(data, slug);
  if (!found) return {};
  const { warLabel } = data.copy;
  return {
    title: `${found.name} Player Grades ${data.seasonLabel}`,
    description: `${found.name}'s graded players in ${data.seasonLabel}, with each player's grade${warLabel ? ` and ${warLabel}` : ""} and the roster's ${warLabel ? `total ${warLabel}` : "average grade"}.`,
  };
}

function Unpublished({ data }: { data: TeamRostersData }) {
  return (
    <PageShell>
      <PageTitle>Player Grades</PageTitle>
      <PlayerSectionTabs sections={data.sections} />
      <p className="text-muted-foreground">No player grades have been published yet.</p>
    </PageShell>
  );
}

export function TeamListPage({ data }: { data: TeamRostersData }) {
  if (data.teams.length === 0) return <Unpublished data={data} />;
  const noun = nounOf(data);
  return (
    <PageShell>
      <PageHeader>
        <div>
          <PageTitle>Player Grades</PageTitle>
          <PageMeta>
            <PageDescription className="type-eyebrow">{data.eyebrow}</PageDescription>
            <LastUpdated timestamp={data.asOf} schedule={data.schedule} />
          </PageMeta>
        </div>
      </PageHeader>
      <PlayerSectionTabs sections={data.sections} />

      <p className="max-w-4xl text-sm text-muted-foreground leading-relaxed">
        Every {noun}&apos;s graded players, best roster first.
      </p>

      <TeamList teams={teamSummaries(data)} copy={data.copy} />
    </PageShell>
  );
}

function Stat({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div>
      <dt className="type-eyebrow text-muted-foreground">{label}</dt>
      <dd className={strong ? "font-mono text-2xl font-bold tabular-nums text-primary" : "font-mono text-2xl tabular-nums"}>{value}</dd>
    </div>
  );
}

function PlayerName({ player, logo }: { player: RosterPlayer; logo: TeamLogoSource | undefined }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {player.unit ? (
        <TeamLogo team={logo} name={player.team} className="h-8 w-8" />
      ) : (
        <PlayerHeadshot name={player.name} src={player.headshotUrl ?? cfbPlayerHeadshotUrl(player.id)} className="h-8 w-8" />
      )}
      <span className="truncate font-medium">{player.name}</span>
    </span>
  );
}

// Consecutive runs of one position: the roster arrives in position order.
function byPosition(players: RosterPlayer[]): { position: string; players: RosterPlayer[] }[] {
  const out: { position: string; players: RosterPlayer[] }[] = [];
  for (const player of players) {
    const last = out.at(-1);
    if (last?.position === player.position) last.players.push(player);
    else out.push({ position: player.position, players: [player] });
  }
  return out;
}

export function TeamPage({ data, slug }: { data: TeamRostersData; slug: string }) {
  const found = findTeam(data, slug);
  if (!found) notFound();
  const { team, rank, name } = found;
  const { copy } = data;
  const noun = nounOf(data);
  const logo = data.logos[team.team];
  const columns = copy.warLabel ? 3 : 2;

  return (
    <PageShell>
      <PageHeader>
        <div>
          <IntentLink
            href={data.basePath}
            className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft aria-hidden="true" className="size-3.5" />
            All {noun}s
          </IntentLink>
          <PageTitle className="flex items-center gap-3">
            <TeamLogo team={logo} name={name} className="h-10 w-10" />
            <span className="min-w-0">{name}</span>
          </PageTitle>
          <PageMeta>
            <PageDescription className="type-eyebrow">
              {data.eyebrow}
              {team.group ? ` · ${team.group}` : ""}
            </PageDescription>
            <LastUpdated timestamp={data.asOf} schedule={data.schedule} />
          </PageMeta>
        </div>
      </PageHeader>
      <PlayerSectionTabs sections={data.sections} />

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Rank" value={`${rank} of ${data.teams.length}`} />
        {copy.warLabel && <Stat label={copy.warLabel} value={team.war == null ? EMPTY : formatSigned(team.war, 1)} strong />}
        <Stat label="Avg grade" value={team.averageGrade == null ? EMPTY : formatNumber(team.averageGrade, 1)} strong={!copy.warLabel} />
        <Stat label="Players" value={String(team.players.length)} />
      </dl>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Player</TableHead>
            <TableHead className="w-20 text-center">Grade</TableHead>
            {copy.warLabel && <TableHead className="w-24 text-center">{copy.warLabel}</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {byPosition(team.players).map(({ position, players }) => (
            <Fragment key={position}>
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns} className="type-eyebrow pt-5 text-muted-foreground">
                  {POSITION_LABELS[position as PositionGroup] ?? position}
                </TableCell>
              </TableRow>
              {players.map((player) => (
                <TableRow key={player.id}>
                  <TableCell>
                    <PlayerName player={player} logo={logo} />
                  </TableCell>
                  <TableCell className="text-center font-mono tabular-nums">{formatGrade(player.grade)}</TableCell>
                  {copy.warLabel && (
                    <TableCell className="text-center font-mono tabular-nums">
                      {player.war == null ? EMPTY : formatSigned(player.war, copy.warDigits)}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </PageShell>
  );
}
