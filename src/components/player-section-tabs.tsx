"use client";

import { usePathname } from "next/navigation";
import { NavigationLink as Link } from "@/components/navigation-link";
import { cn } from "@/lib/utils";
import { TAB_ITEM, TAB_LIST, TAB_OFF, TAB_ON } from "@/lib/tab-styles";

// The player pages under one Players nav entry. Links rather than a tablist:
// each is its own route with its own data and metadata.
export const CFB_PLAYER_SECTIONS = [
  { href: "/cfb/players", label: "Grades" },
  { href: "/cfb/players/programs", label: "By program" },
  { href: "/cfb/heisman", label: "Heisman" },
  { href: "/cfb/draft", label: "Draft" },
] as const;
export const NFL_PLAYER_SECTIONS = [
  { href: "/nfl/players", label: "Grades" },
  { href: "/nfl/players/teams", label: "By team" },
  { href: "/nfl/awards", label: "Awards" },
] as const;
export const MLB_PLAYER_SECTIONS = [
  { href: "/mlb/players", label: "Grades" },
  { href: "/mlb/players/teams", label: "By team" },
  { href: "/mlb/pitching-value", label: "Pitching value" },
  { href: "/mlb/batting-value", label: "Batting value" },
  { href: "/mlb/xwar", label: "xWAR" },
] as const;
export const NHL_PLAYER_SECTIONS = [
  { href: "/nhl/players", label: "Grades" },
  { href: "/nhl/players/teams", label: "By team" },
] as const;
export const LMB_PLAYER_SECTIONS = [
  { href: "/lmb/players", label: "Grades" },
  { href: "/lmb/players/teams", label: "By team" },
] as const;
// The carry study and its lab share the MLB Swing Lab nav entry.
export const MLB_SWING_SECTIONS = [
  { href: "/mlb/swing-lab", label: "Swing lab" },
  { href: "/mlb/carry", label: "Carry study" },
] as const;

export function PlayerSectionTabs({
  sections = CFB_PLAYER_SECTIONS,
  label = "Player pages",
  className,
}: {
  sections?: readonly { href: string; label: string }[];
  label?: string;
  className?: string;
}) {
  const pathname = usePathname();
  // The longest matching href wins, so a section nested under another
  // (/nfl/players/teams under /nfl/players) does not light both.
  const current = sections
    .filter((section) => pathname === section.href || pathname.startsWith(`${section.href}/`))
    .reduce<string | null>((best, section) => (best == null || section.href.length > best.length ? section.href : best), null);
  return (
    <nav
      aria-label={label}
      className={cn(TAB_LIST, className)}
    >
      {sections.map((section) => {
        const active = section.href === current;
        return (
          <Link
            key={section.href}
            href={section.href}
            aria-current={active ? "page" : undefined}
            className={cn(TAB_ITEM, active ? TAB_ON : TAB_OFF)}
          >
            {section.label}
          </Link>
        );
      })}
    </nav>
  );
}
