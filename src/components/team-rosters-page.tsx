import type { ReactNode } from "react";
import { PageDescription, PageHeader, PageShell, PageTitle, PageMeta } from "@/components/page-layout";
import { PlayerSectionTabs } from "@/components/player-section-tabs";
import { LastUpdated } from "@/components/last-updated";
import { TeamRosters } from "@/components/team-rosters";
import type { TeamLogoSource } from "@/components/team-logo";
import type { TeamRoster, TeamRostersCopy } from "@/lib/team-rosters";

// The By team tab of every sport's Player Grades page. Each sport's route
// reads and maps its own rosters; an empty list renders the unpublished state.
export function TeamRostersPage({
  sections,
  eyebrow,
  asOf,
  schedule,
  teams,
  logos,
  names,
  copy,
}: {
  sections: readonly { href: string; label: string }[];
  eyebrow: ReactNode;
  asOf: string | null;
  schedule: string;
  teams: TeamRoster[];
  logos: Record<string, TeamLogoSource>;
  names?: Record<string, string>;
  copy: TeamRostersCopy;
}) {
  const noun = copy.noun ?? "team";
  if (teams.length === 0) {
    return (
      <PageShell>
        <PageTitle>Player Grades</PageTitle>
        <PlayerSectionTabs sections={sections} />
        <p className="text-muted-foreground">No player grades have been published yet.</p>
      </PageShell>
    );
  }
  return (
    <PageShell>
      <PageHeader>
        <div>
          <PageTitle>Player Grades</PageTitle>
          <PageMeta>
            <PageDescription className="type-eyebrow">{eyebrow}</PageDescription>
            <LastUpdated timestamp={asOf} schedule={schedule} />
          </PageMeta>
        </div>
      </PageHeader>
      <PlayerSectionTabs sections={sections} />

      <p className="max-w-4xl text-sm text-muted-foreground leading-relaxed">
        Every {noun}&apos;s graded players. Open a {noun} for its roster.
      </p>

      <TeamRosters teams={teams} logos={logos} names={names} copy={copy} />
    </PageShell>
  );
}
