"use client";
import { useMemo, useState } from "react";
import { DownloadCardLink } from "@/components/download-card-link";
import { ViewTabPanel, ViewTabs } from "@/components/view-tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PlayoffMetric as Metric, PlayoffTeamFilter, type PlayoffFilter } from "./football-playoff-summary";
import { TeamLogo } from "@/components/team-logo";
import { HowGraded } from "@/components/how-graded";
import {
  CfbPlayoffBracket,
  type PlayoffIdentities,
} from "./cfb-playoff-bracket";
import { CfbPlayoffTeamDialog } from "./cfb-playoff-team-dialog";
import {
  cfbBracketRounds,
  cfbSettledStage,
  decodeCfbPlayoffs,
  type CfbBracketGame,
  type CfbPlayoffPayload,
  type CfbPlayoffTeam,
} from "@/lib/cfb-playoffs";
import { playoffDate, playoffPercent } from "@/lib/football-playoff-format";

function TeamButton({
  team,
  identities,
  onTeam,
}: {
  team: CfbPlayoffTeam;
  identities: PlayoffIdentities;
  onTeam: (id: number) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onTeam(team.id)}
      className="flex max-w-full items-center gap-1.5 text-left font-semibold hover:text-primary focus-visible:outline-2 focus-visible:outline-ring sm:gap-2"
    >
      <TeamLogo team={identities[team.id]} name={team.team} className="size-4 sm:size-5" />
      <span>
        {team.ap_rank && (
          <span className="mr-1 type-meta text-muted-foreground">
            #{team.ap_rank}
          </span>
        )}
        {team.team}
      </span>
    </button>
  );
}
const rate = (w: number, l: number) => (w + l ? w / (w + l) : 0);
// Uppercase eyebrow headers would force the four-number conference table
// wider than a phone, so they may wrap below sm.
const numHead = "whitespace-normal text-right sm:whitespace-nowrap";
// Team table columns before and after the committee announces the field.
const PROJECT = [
  ["Make CFP", "playoff"],
  ["Bye", "bye"],
  ["Win title", "champion"],
] as const;
const ADVANCE = [
  ["Win title", "champion"],
  ["Final", "final"],
  ["Semifinal", "semifinal"],
  ["Quarterfinal", "quarterfinal"],
] as const;
const VIEWS = [
  { key: "bracket", label: "Playoff bracket" },
  { key: "conferences", label: "Conferences" },
] as const;

export function CfbPlayoffViewer({
  payload,
  identities,
}: {
  payload: CfbPlayoffPayload;
  identities: PlayoffIdentities;
}) {
  const forecast = useMemo(() => decodeCfbPlayoffs(payload), [payload]);
  const [query, setQuery] = useState("");
  const selectedField = payload.stage === "selected";
  const [filter, setFilter] = useState<PlayoffFilter>(
    selectedField ? "field" : "contenders",
  );
  const [conference, setConference] = useState("SEC");
  const [selected, setSelected] = useState<number | null>(null);
  const [view, setView] = useState<(typeof VIEWS)[number]["key"]>("bracket");
  const field = new Set(payload.bracket.map((s) => s.team_id));
  const teams = forecast.teams;
  const conferences = [...new Set(teams.map((t) => t.conference))].sort();
  const actualConference = conferences.includes(conference)
    ? conference
    : conferences[0];
  const members = teams
    .filter((t) => t.conference === actualConference)
    .sort(
      (a, b) =>
        rate(b.conference_wins, b.conference_losses) -
          rate(a.conference_wins, a.conference_losses) ||
        rate(b.wins, b.losses) - rate(a.wins, a.losses) ||
        a.team.localeCompare(b.team),
    );
  const independent = actualConference === "Independent";
  const best = (
    group: CfbPlayoffTeam[],
    key: "playoff" | "bye" | "champion" | "conference_champion",
  ) => group.reduce((a, b) => (a[key] > b[key] ? a : b));
  const name = (id: number) => forecast.byId.get(id)!.team;
  const lean = (g: CfbBracketGame) =>
    Math.max(g.home_win_probability, 1 - g.home_win_probability);
  // The headline numbers follow the earliest round with games left to play.
  const rounds = cfbBracketRounds(payload.path);
  const next = rounds.findIndex((r) => r.some((g) => !g.score));
  const open = next < 0 ? [] : rounds[next].filter((g) => !g.score);
  const round = ["first-round", "quarterfinal", "semifinal", "title"][next];
  const surest = open.reduce((a, b) => (lean(a) > lean(b) ? a : b), open[0]);
  const closest = open.reduce((a, b) => (lean(a) < lean(b) ? a : b), open[0]);
  const title = payload.path[payload.path.length - 1];
  const titleLoser = title.winner === title.home ? title.away : title.home;
  const seed = (id: number) =>
    `Seed ${payload.bracket.find((s) => s.team_id === id)!.seed}`;
  const headline: Parameters<typeof Metric>[0][] =
    next < 0
      ? [
          {
            label: "National champion",
            detail: name(title.winner),
            identity: identities[title.winner],
            value: seed(title.winner),
          },
          {
            label: "Runner-up",
            detail: name(titleLoser),
            identity: identities[titleLoser],
            value: seed(titleLoser),
          },
          {
            label: "Title game",
            detail: `${name(title.home)} vs. ${name(title.away)}`,
            value: `${title.score!.home}-${title.score!.away}`,
          },
        ]
      : [
          {
            label: "Title favorite",
            detail: best(teams, "champion").team,
            identity: identities[best(teams, "champion").id],
            value: playoffPercent(best(teams, "champion").champion),
          },
          ...(open.length > 1
            ? [
                {
                  label: `Surest ${round} pick`,
                  detail: name(surest.winner),
                  identity: identities[surest.winner],
                  value: playoffPercent(lean(surest)),
                },
              ]
            : []),
          {
            label: `${open.length > 1 ? "Closest" : "Next"} ${round} game`,
            detail: `${name(closest.home)} vs. ${name(closest.away)}`,
            value: playoffPercent(lean(closest)),
          },
        ];
  // After selection these are facts, not simulated chances.
  const fact = (value: number) => (value ? "Yes" : "No");
  const champion = independent ? null : best(members, "conference_champion");
  const chance = selectedField ? "champion" : "playoff";
  const bestChance = best(members, chance);
  const shown = teams.filter(
    (t) =>
      (filter === "all" ||
        (filter === "field" && field.has(t.id)) ||
        (filter === "contenders" &&
          (t.playoff >= 0.01 || t.ap_rank !== null))) &&
      t.team.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (selectedField) shown.sort((a, b) => b.champion - a.champion);
  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 type-meta text-muted-foreground">
        <span>
          Results: {playoffDate(payload.results_as_of)} ·{" "}
          {new Date(payload.results_as_of).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            timeZone: "America/Los_Angeles",
          })}{" "}
          PT
        </span>
        <span>
          Model: {playoffDate(payload.model_as_of)} · AP Week {payload.ap_week}
        </span>
        <span>
          {payload.draws.toLocaleString("en-US")} simulated{" "}
          {selectedField ? "brackets" : "seasons"}
        </span>
        {payload.status === "local_preview" && (
          <span className="type-eyebrow rounded border border-border px-2 py-0.5">
            Local preview
          </span>
        )}
      </div>
      <HowGraded label="How this works">
        {selectedField ? (
          <p>
            The selection committee announced the field and seeds. Momentum
            plays every game of the bracket with its weekly model: first-round
            games at the higher seed, later rounds at neutral sites. Finished
            games keep their real winners. The bracket advances the favorite
            in each game still to be played, and the round probabilities come
            from simulating every outcome.
          </p>
        ) : (
          <>
            <p>
              Momentum simulates the remaining schedule, conference championships,
              and every playoff round. The fitted schedule-adjusted-record
              selector chooses the field under the{" "}
              <a
                className="text-primary underline"
                href="https://collegefootballplayoff.com/sports/2024/5/29/12-team-format"
                target="_blank"
                rel="noopener noreferrer"
              >
                2026 CFP rules
              </a>
              . The displayed bracket is one legal simulated field.
            </p>
            <p>
              On the 2024 and 2025 twelve-team fields the record-based selector and
              a learned committee model scored about the same (Brier 0.034 against
              0.035, each ahead in one season). That was a retrospective comparison
              on the seasons used to choose the selector. Championship odds have no
              separate historical calibration check.
            </p>
          </>
        )}
        <ul className="list-disc space-y-1 pl-5">
          {payload.limitations.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        <p>
          Probabilities below 0.1% include outcomes not observed in these
          simulations, so they do not mean impossible. Conference standings are
          ordered by conference win percentage, then overall win percentage.
          Ties are not shown in official tiebreak order.
        </p>
      </HowGraded>
      <ViewTabs
        label="Playoff views"
        options={VIEWS}
        value={view}
        onValueChange={setView}
        className="min-w-0"
      >
        <ViewTabPanel value="bracket" className="min-w-0 space-y-8">
          <CfbPlayoffBracket
            payload={payload}
            teams={forecast.byId}
            identities={identities}
            onTeam={setSelected}
            action={
              <DownloadCardLink
                compact
                className="shrink-0"
                href="/cfb/playoffs/card"
                landscapeHref="/cfb/playoffs/card/landscape"
                filename={`cfb-${selectedField ? "" : "projected-"}bracket-${payload.results_as_of.slice(0, 10)}.png`}
              />
            }
          />
          <div className="grid grid-cols-3 gap-3 border-y border-rule-strong sm:gap-4">
            {selectedField ? (
              <>
                {headline.map((m) => (
                  <Metric key={m.label} {...m} />
                ))}
              </>
            ) : (
              (
                [
                  ["Playoff leader", "playoff"],
                  ["Bye favorite", "bye"],
                  ["Title favorite", "champion"],
                ] as const
              ).map(([label, key]) => {
                const t = best(teams, key);
                return (
                  <Metric
                    key={key}
                    label={label}
                    detail={t.team}
                    identity={identities[t.id]}
                    value={playoffPercent(t[key])}
                  />
                );
              })
            )}
          </div>
          <section
            className="space-y-4"
            aria-label="Team playoff probabilities"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="type-section">
                {selectedField ? "Chances to advance" : "Playoff probabilities"}
              </h2>
              <label className="w-full sm:w-56">
                <span className="sr-only">Find a team</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find a team"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-base outline-ring sm:text-sm"
                />
              </label>
            </div>
            {!selectedField && (
              <PlayoffTeamFilter value={filter} onChange={setFilter} description={
                filter === "contenders"
                  ? "Teams with at least a 1% playoff chance, plus every AP-ranked team."
                  : filter === "field"
                    ? "The 12 teams in the bracket above, one possible simulated field."
                    : "Every team in the forecast, including those with less than a 1% playoff chance."
              } />
            )}
            <Table density="compact">
              <TableHeader>
                <TableRow>
                  <TableHead>Team</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">
                    Record
                  </TableHead>
                  {(selectedField ? ADVANCE : PROJECT).map(([label]) => (
                    <TableHead key={label} className={numHead}>{label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="whitespace-normal font-sans">
                      <TeamButton
                        team={t}
                        identities={identities}
                        onTeam={setSelected}
                      />
                      <p className="mt-0.5 type-meta text-muted-foreground">
                        {t.conference}
                        <span className="sm:hidden">
                          {" "}
                          · {t.wins}-{t.losses}
                        </span>
                      </p>
                    </TableCell>
                    <TableCell className="hidden text-right sm:table-cell">
                      {t.wins}-{t.losses}
                    </TableCell>
                    {(selectedField ? ADVANCE : PROJECT).map(([label, key], i) => (
                      <TableCell
                        key={label}
                        className={`text-right ${i === 0 ? "font-semibold text-primary" : ""}`}
                      >
                        {(key !== "playoff" &&
                          key !== "bye" &&
                          cfbSettledStage(payload.path, t.id, key)) ||
                          (key === "quarterfinal" && t.bye
                            ? "Bye"
                            : playoffPercent(t[key]))}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {shown.length === 0 && (
              <p className="p-8 text-center text-sm text-muted-foreground">
                No matching teams.
              </p>
            )}
          </section>
        </ViewTabPanel>
        <ViewTabPanel value="conferences" className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="type-section">{actualConference}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {selectedField
                  ? "Final standings, title game and playoff bids."
                  : "Current standings and the paths to a championship."}
              </p>
            </div>
            <label className="flex w-full items-center gap-3 sm:w-auto">
              <span className="type-eyebrow text-muted-foreground">
                Conference
              </span>
              <select
                aria-label="Choose conference"
                value={actualConference}
                onChange={(e) => setConference(e.target.value)}
                className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-sm"
              >
                {conferences.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3 border-y border-rule-strong sm:gap-4">
            <Metric
              label={
                independent
                  ? "Teams in the race"
                  : selectedField
                    ? "Conference champion"
                    : "Conference title favorite"
              }
              detail={
                independent
                  ? "Independents"
                  : best(members, "conference_champion").team
              }
              identity={independent ? undefined : identities[best(members, "conference_champion").id]}
              value={
                !champion
                  ? String(members.length)
                  : selectedField
                    ? `${champion.wins}-${champion.losses}`
                    : playoffPercent(champion.conference_champion)
              }
            />
            <Metric
              label={selectedField ? "Playoff bids" : "Expected playoff bids"}
              detail={selectedField ? "In the announced field" : "Across all simulations"}
              value={members
                .reduce((sum, t) => sum + t.playoff, 0)
                .toFixed(selectedField ? 0 : 1)}
            />
            <Metric
              label={selectedField ? "Best title chance" : "Best playoff chance"}
              detail={bestChance.team}
              identity={identities[bestChance.id]}
              value={playoffPercent(bestChance[chance])}
            />
          </div>
          <Table
            density="compact"
            aria-label={`${actualConference} standings and probabilities`}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Team</TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  Overall
                </TableHead>
                <TableHead className={numHead}>Conf.</TableHead>
                <TableHead className={numHead}>Title game</TableHead>
                <TableHead className={numHead}>Win conf.</TableHead>
                <TableHead className={numHead}>Make CFP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="whitespace-normal font-sans">
                    <TeamButton
                      team={t}
                      identities={identities}
                      onTeam={setSelected}
                    />
                    <p className="mt-0.5 type-meta text-muted-foreground sm:hidden">
                      {t.wins}-{t.losses} overall
                    </p>
                  </TableCell>
                  <TableCell className="hidden text-right sm:table-cell">
                    {t.wins}-{t.losses}
                  </TableCell>
                  <TableCell className="text-right">
                    {independent
                      ? "–"
                      : `${t.conference_wins}-${t.conference_losses}`}
                  </TableCell>
                  <TableCell className="text-right">
                    {independent
                      ? "–"
                      : selectedField
                        ? fact(t.conference_title_game)
                        : playoffPercent(t.conference_title_game)}
                  </TableCell>
                  <TableCell className="text-right text-primary">
                    {independent
                      ? "–"
                      : selectedField
                        ? fact(t.conference_champion)
                        : playoffPercent(t.conference_champion)}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-primary">
                    {selectedField ? fact(t.playoff) : playoffPercent(t.playoff)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ViewTabPanel>
      </ViewTabs>
      <CfbPlayoffTeamDialog
        team={selected === null ? null : (forecast.byId.get(selected) ?? null)}
        forecast={forecast}
        identities={identities}
        modelDate={payload.model_as_of}
        path={payload.path}
        selected={selectedField}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
