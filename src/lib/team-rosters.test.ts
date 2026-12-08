import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTeamRosters, teamSlug, type RosterPlayer } from "./team-rosters.ts";

const player = (id: string, team: string, position: string, grade: number | null, war: number | null): RosterPlayer => ({
  id, name: id, team, position, headshotUrl: null, grade, war,
});

const ORDER = ["QB", "WR", "OL"];

test("team WAR sums every listed player and the average covers graded players only", () => {
  const [team] = buildTeamRosters(
    [player("a", "KC", "QB", 70, 1.5), player("b", "KC", "WR", null, 0.25), player("c", "KC", "OL", 50, null)],
    { positionOrder: ORDER, rankBy: "war" },
  );
  assert.equal(team.war, 1.75);
  assert.equal(team.averageGrade, 60);
  assert.equal(team.graded, 2);
  assert.deepEqual(team.players.map((p) => p.id), ["a", "b", "c"]);
});

test("a team with no WAR has null WAR, and players without a team are left out", () => {
  const teams = buildTeamRosters(
    [player("a", "SEA", "OL", 55, null), player("fa", "", "QB", 80, 3)],
    { positionOrder: ORDER, rankBy: "war" },
  );
  assert.equal(teams.length, 1);
  assert.equal(teams[0].war, null);
});

test("teams rank by WAR or by average grade, nulls last", () => {
  const players = [
    player("a", "A", "QB", 75, 0.5),
    player("b", "B", "QB", 55, 2),
    player("c", "C", "QB", null, null),
  ];
  assert.deepEqual(buildTeamRosters(players, { positionOrder: ORDER, rankBy: "war" }).map((t) => t.team), ["B", "A", "C"]);
  assert.deepEqual(buildTeamRosters(players, { positionOrder: ORDER, rankBy: "grade" }).map((t) => t.team), ["A", "B", "C"]);
});

test("within a position, best grade first, then WAR", () => {
  const [team] = buildTeamRosters(
    [player("low", "T", "WR", 45, 1), player("none", "T", "WR", null, 2), player("high", "T", "WR", 65, 0)],
    { positionOrder: ORDER, rankBy: "war" },
  );
  assert.deepEqual(team.players.map((p) => p.id), ["high", "low", "none"]);
});

test("team slugs drop accents and punctuation", () => {
  assert.equal(teamSlug("San José State"), "san-jose-state");
  assert.equal(teamSlug("Texas A&M"), "texas-a-m");
  assert.equal(teamSlug("SF"), "sf");
});
