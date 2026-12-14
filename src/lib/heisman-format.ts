import type { CfbHeismanBoardRow } from "./types";
import { EMPTY, formatNumber } from "./utils";

// A Heisman candidate's season line in parts, the biggest yardage first, so a
// receiver leads with receiving and a quarterback with passing.
export function heismanStatParts(row: CfbHeismanBoardRow): string[] {
  const parts: { yards: number; text: string }[] = [];
  if ((row.pass_yards ?? 0) > 0) {
    parts.push({
      yards: row.pass_yards!,
      text: `${formatNumber(row.pass_yards, 0)} pass yds, ${formatNumber(row.pass_touchdowns, 0)} TD, ${formatNumber(row.interceptions, 0)} INT`,
    });
  }
  if ((row.rush_yards ?? 0) > 0) {
    parts.push({ yards: row.rush_yards!, text: `${formatNumber(row.rush_yards, 0)} rush yds, ${formatNumber(row.rush_touchdowns, 0)} TD` });
  }
  if ((row.receiving_yards ?? 0) > 0) {
    parts.push({
      yards: row.receiving_yards!,
      text: `${formatNumber(row.receiving_yards, 0)} rec yds, ${formatNumber(row.receiving_touchdowns, 0)} TD`,
    });
  }
  // A quarterback's tackle after an interception is not a season line.
  if (parts.length === 0 && (row.tackles ?? 0) > 0) {
    return [`${formatNumber(row.tackles, 0)} tkl, ${formatNumber(row.sacks, 1)} sacks, ${formatNumber(row.defensive_interceptions, 0)} INT`];
  }
  return parts.sort((a, b) => b.yards - a.yards).map((part) => part.text);
}

// The whole season line, shared by the board and its image.
export function heismanStatLine(row: CfbHeismanBoardRow): string {
  return heismanStatParts(row).join(" · ") || EMPTY;
}
