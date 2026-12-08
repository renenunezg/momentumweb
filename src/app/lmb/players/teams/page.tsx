import type { Metadata } from "next";
import { TeamListPage, teamListMetadata } from "@/components/team-rosters-page";
import { loadLmbRosters } from "./rosters";

// Every read here is expired by the revalidation webhook when its table is
// published, and nothing on the page depends on the clock, so the week is only
// a backstop.
export const revalidate = 604800;

export async function generateMetadata(): Promise<Metadata> {
  return teamListMetadata(await loadLmbRosters());
}

export default async function Page() {
  return <TeamListPage data={await loadLmbRosters()} />;
}
