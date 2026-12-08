import type { Metadata } from "next";
import { TeamPage, teamPageMetadata } from "@/components/team-rosters-page";
import { loadLmbRosters } from "../rosters";

// Every read here is expired by the revalidation webhook when its table is
// published, and nothing on the page depends on the clock, so the week is only
// a backstop.
export const revalidate = 604800;

// No team page is built ahead: each renders on its first visit, so a deploy
// does not read the database once per team.
export function generateStaticParams(): { team: string }[] {
  return [];
}

type Props = { params: Promise<{ team: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return teamPageMetadata(await loadLmbRosters(), (await params).team);
}

export default async function Page({ params }: Props) {
  return <TeamPage data={await loadLmbRosters()} slug={(await params).team} />;
}
