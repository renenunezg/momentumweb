import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PageDescription, PageHeader, PageShell, PageTitle, PageMeta } from "@/components/page-layout";
import { PlayerSectionTabs } from "@/components/player-section-tabs";
import { LastUpdated } from "@/components/last-updated";
import { IntentLink } from "@/components/navigation-link";
import { Table } from "@/components/ui/table";
import { PlayerHeadshot } from "@/components/player-headshot";
import { GradeBar } from "./grade-bar";
import { TeamList } from "@/components/team-rosters";
import { TeamLogo, type TeamLogoSource } from "@/components/team-logo";
import { formatGrade } from "@/lib/position-grades";
import { POSITION_LABELS, type PositionGroup } from "@/lib/position-traits";
import { cfbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { leagueAverageScore, teamSlug, teamSummaries, unitStandings, type RosterPlayer, type TeamRostersData, type UnitStanding } from "@/lib/team-rosters";
import { EMPTY, cn, formatNumber, formatSigned, ordinal } from "@/lib/utils";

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

function Stat({ label, value, detail, strong = false }: { label: string; value: string; detail: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="type-eyebrow text-muted-foreground">{label}</dt>
      <dd className={cn("my-1 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl", strong && "font-bold text-primary")}>{value}</dd>
      <dd className="text-xs text-muted-foreground">{detail}</dd>
    </div>
  );
}

function PlayerName({ player, logo }: { player: RosterPlayer; logo: TeamLogoSource | undefined }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {player.unit ? (
        <TeamLogo team={logo} name={player.team} className="size-8" />
      ) : (
        <PlayerHeadshot name={player.name} src={player.headshotUrl ?? cfbPlayerHeadshotUrl(player.id)} className="size-8" />
      )}
      <span className="font-medium leading-tight">{player.name}</span>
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

// Kickers and punters are ranked on their cards but never named a team's
// strongest or weakest unit.
const SPECIALISTS = new Set(["K", "P"]);

function positionLabel(position: string): string {
  return POSITION_LABELS[position as PositionGroup] ?? position;
}

function unitValue(unit: UnitStanding, warLabel: string | null, digits: number): string {
  return unit.metric === "war" ? `${formatSigned(unit.value, digits)} ${warLabel ?? "WAR"}` : `${formatNumber(unit.value, 1)} avg grade`;
}

export function TeamPage({ data, slug }: { data: TeamRostersData; slug: string }) {
  const found = findTeam(data, slug);
  if (!found) notFound();
  const { team, rank, name } = found;
  const { copy } = data;
  const noun = nounOf(data);
  const logo = data.logos[team.team];
  const rankBy = copy.warLabel ? "war" : "grade";
  const units = unitStandings(data.teams, rankBy).get(team.team) ?? [];
  const unitOf = new Map(units.map((u) => [u.position, u] as const));
  const callouts = units
    .filter((u) => !SPECIALISTS.has(u.position))
    .sort((a, b) => a.rank / a.of - b.rank / b.of);
  const strongest = callouts.at(0);
  const weakest = callouts.length > 1 ? callouts.at(-1) : undefined;
  const league = leagueAverageScore(data.teams, rankBy);
  const score = copy.warLabel ? team.war : team.averageGrade;
  const formatScore = (v: number | null) => (v == null ? EMPTY : copy.warLabel ? formatSigned(v, 1) : formatNumber(v, 1));
  const unitDetail = (u: UnitStanding | undefined) =>
    u ? `${ordinal(u.rank)} of ${u.of} · ${unitValue(u, copy.warLabel, 1)}` : EMPTY;

  const groups = byPosition(team.players);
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

      <dl className="forward-panel board-metrics">
        <Stat label="Rank" value={ordinal(rank)} detail={`of ${data.teams.length} ${noun}s`} />
        <Stat
          label={copy.warLabel ?? "Avg grade"}
          value={formatScore(score)}
          detail={`League avg ${formatScore(league)} · ${team.players.length} players`}
          strong
        />
        <Stat label="Strongest unit" value={strongest ? positionLabel(strongest.position) : EMPTY} detail={unitDetail(strongest)} />
        <Stat label="Weakest unit" value={weakest ? positionLabel(weakest.position) : EMPTY} detail={unitDetail(weakest)} />
      </dl>

      <nav aria-label="Roster positions" className="flex flex-wrap gap-1.5">
        {groups.map(({ position, players }) => (
          <a key={position} href={`#position-${position}`}
            className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-sm font-semibold hover:text-primary">
            {positionLabel(position)}
            <span className="text-xs tabular-nums text-muted-foreground">{players.length}</span>
          </a>
        ))}
      </nav>
      <div className="gap-4 md:columns-2 xl:columns-3">
        {groups.map(({ position, players }) => {
          const unit = unitOf.get(position);
          return (
            // Padding, not margin: browsers carry a card's bottom margin across a column break and push the next column's first card down.
            <div key={position} className="break-inside-avoid pb-4">
              <section id={`position-${position}`} className="forward-panel scroll-mt-4 overflow-hidden target:ring-2 target:ring-primary">
                <header className="board-heading flex flex-wrap items-baseline justify-between gap-1 px-3 py-2">
                  <h2 className="font-semibold">{positionLabel(position)}</h2>
                  {unit && (
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {ordinal(unit.rank)} of {unit.of} · {unitValue(unit, copy.warLabel, copy.warDigits)}
                    </span>
                  )}
                </header>
                <Table className="table-fixed">
                  <thead>
                    <tr className="type-eyebrow text-muted-foreground">
                      <th className="px-3 pt-2 pb-1 text-left font-normal">Player</th>
                      <th className={cn("w-12 pt-2 pb-1 text-right font-normal lg:w-28", !copy.warLabel && "pr-3")}>Grade</th>
                      {copy.warLabel && <th className="w-20 whitespace-nowrap px-3 pt-2 pb-1 text-right font-normal">{copy.warLabel}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {players.map((player) => (
                      <tr key={player.id}>
                        <td className="py-1.5 pl-3 pr-1">
                          <PlayerName player={player} logo={logo} />
                        </td>
                        <td className={cn("py-1.5 text-right font-semibold", !copy.warLabel && "pr-3")}>
                          <span className="mr-2 hidden lg:inline"><GradeBar grade={player.grade} /></span>
                          {formatGrade(player.grade)}
                        </td>
                        {copy.warLabel && (
                          <td className="px-3 py-1.5 text-right font-mono tabular-nums text-muted-foreground">
                            {player.war == null ? EMPTY : formatSigned(player.war, copy.warDigits)}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </section>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}
