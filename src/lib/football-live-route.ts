import { NextResponse } from "next/server";
import type { FootballLeague } from "@/lib/football-slates";
import type { LiveGame, LiveState } from "@/lib/football-live";

const SCOREBOARD = "https://site.api.espn.com/apis/site/v2/sports/football";
// ESPN groups FBS and FCS separately and caps a scoreboard at 400 events.
const QUERIES: Record<FootballLeague, string[]> = {
  cfb: ["college-football/scoreboard?groups=80", "college-football/scoreboard?groups=81"],
  nfl: ["nfl/scoreboard?"],
};

interface EspnCompetitor {
  homeAway?: string;
  id?: string;
  score?: string;
  team?: { abbreviation?: string };
}
interface EspnEvent {
  id?: string;
  date?: string;
  competitions?: {
    status?: { type?: { state?: string; name?: string; shortDetail?: string } };
    competitors?: EspnCompetitor[];
    situation?: {
      possession?: string;
      downDistanceText?: string;
      yardLine?: number;
      distance?: number;
    };
  }[];
}

function score(value: string | undefined, state: LiveState) {
  if (state === "pre" || value == null || !String(value).trim()) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

export function parseScoreboard(payload: unknown): LiveGame[] {
  const events = ((payload as { events?: EspnEvent[] })?.events ?? []);
  const games: LiveGame[] = [];
  for (const event of events) {
    const competition = event.competitions?.[0];
    const home = competition?.competitors?.find((c) => c.homeAway === "home");
    const away = competition?.competitors?.find((c) => c.homeAway === "away");
    if (!event.id || !home?.team?.abbreviation || !away?.team?.abbreviation)
      continue;
    const status = competition?.status?.type;
    const rawState = status?.state;
    const state: LiveState =
      rawState === "in" ? "in" : rawState === "post" ? "post" : "pre";
    const possession = competition?.situation?.possession;
    games.push({
      id: event.id,
      home: home.team.abbreviation,
      away: away.team.abbreviation,
      start: event.date ?? null,
      state,
      final: state === "post" && status?.name === "STATUS_FINAL",
      home_score: score(home.score, state),
      away_score: score(away.score, state),
      detail: state === "pre" ? null : (status?.shortDetail ?? null),
      possession:
        state !== "in" || !possession
          ? null
          : possession === home.id
            ? "home"
            : possession === away.id
              ? "away"
              : null,
      situation:
        state === "in" ? (competition?.situation?.downDistanceText ?? null) : null,
      yard_line: state === "in" ? (competition?.situation?.yardLine ?? null) : null,
      distance: state === "in" ? (competition?.situation?.distance ?? null) : null,
    });
  }
  return games;
}

const ORDINAL = ["1st", "2nd", "3rd", "4th"];

// Development fixture for checking live states between game days.
export function simulateScoreboard(games: LiveGame[], nowSeconds: number): LiveGame[] {
  return games.map((game, index) => {
    const seed = Number(game.id.slice(-3)) || index;
    if (index % 5 === 0)
      return {
        ...game,
        state: "post",
        final: true,
        home_score: 14 + (seed % 4) * 7,
        away_score: 10 + (seed % 3) * 7,
        detail: seed % 2 ? "Final" : "Final/OT",
      };
    const t = nowSeconds + seed * 37;
    const period = 1 + Math.floor((t / 90) % 4);
    const clock = 900 - (t % 90) * 10;
    const possession = Math.floor(t / 45) % 2 === 0 ? "home" : "away";
    const yardLine = (t * 2 + seed) % 100;
    const distance = 1 + ((t + seed) % 10);
    const down = 1 + (Math.floor(t / 15) % 4);
    const spot =
      yardLine <= 50 ? `${game.home} ${yardLine}` : `${game.away} ${100 - yardLine}`;
    return {
      ...game,
      state: "in",
      final: false,
      home_score: 7 * Math.floor(((t + seed) % 3600) / 400) + (seed % 3),
      away_score: 7 * Math.floor(((t + seed * 3) % 3600) / 500),
      detail: `${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, "0")} - ${ORDINAL[period - 1]}`,
      possession,
      situation: `${ORDINAL[down - 1]} & ${distance} at ${spot}`,
      yard_line: yardLine,
      distance,
    };
  });
}

export function liveScoresRoute(league: FootballLeague) {
  return async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const dates = params.get("dates") ?? "";
    const simulate =
      process.env.NODE_ENV !== "production" && params.get("simulate") === "1";
    const parsedDate = new Date(
      `${dates.slice(0, 4)}-${dates.slice(4, 6)}-${dates.slice(6)}T00:00:00Z`,
    );
    if (
      !/^\d{8}$/.test(dates) ||
      !Number.isFinite(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10).replaceAll("-", "") !== dates
    )
      return NextResponse.json(
        { error: "dates must be a valid YYYYMMDD date" },
        { status: 400 },
      );

    try {
      const pages = await Promise.all(
        QUERIES[league].map(async (query) => {
          const res = await fetch(`${SCOREBOARD}/${query}&limit=400&dates=${dates}`, {
            // Next's stale background refresh previously delayed scores; cache only at the CDN.
            cache: "no-store",
            headers: { "User-Agent": "momentum-dashboard" },
            signal: AbortSignal.timeout(4000),
          });
          if (!res.ok) throw new Error(`ESPN ${res.status}`);
          return parseScoreboard(await res.json());
        }),
      );
      // A game between an FBS and an FCS team is listed under both groups.
      const merged = [...new Map(pages.flat().map((g) => [g.id, g])).values()];
      const games = simulate
        ? simulateScoreboard(merged, Math.floor(Date.now() / 1000))
        : merged;
      return NextResponse.json(
        { games, fetched_at: new Date().toISOString() },
        { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=15" } },
      );
    } catch (err) {
      return NextResponse.json({ error: (err as Error).message }, { status: 502 });
    }
  };
}
