"use client";

import { useState, type ReactNode } from "react";
import { Trophy } from "lucide-react";
import { TeamLogo, type TeamLogoSource } from "./team-logo";
import { ToggleGroup } from "./toggle-group";
import { playoffPercent } from "@/lib/football-playoff-format";

type Id = string | number;
type Team<K extends Id> = {
  id: K; team: string; seed: number; record: string; logo?: TeamLogoSource;
  stages: [number, number, number, number];
};
type Game<K extends Id> = {
  home: K; away: K; winner: K; home_win_probability: number;
  score?: { home: number; away: number } | null;
};

export function PlayoffTree<K extends Id>({ field, rounds, labels, onTeam, action, note, nfl = false }: {
  field: Team<K>[];
  rounds: Game<K>[][];
  labels: [string, string, string, string];
  onTeam: (id: K) => void;
  action?: ReactNode;
  note: string;
  nfl?: boolean;
}) {
  const [follow, setFollow] = useState<K>();
  const [round, setRound] = useState("0");
  const teams = new Map(field.map(t => [t.id, t]));
  const selected = field.find(t => t.id === follow) ?? field.reduce((a,b) => a.stages[3] >= b.stages[3] ? a : b);
  const final = rounds[3][0];
  const champion = teams.get(final.winner)!;
  const stageNames = [labels[1], nfl ? "Conf. title" : labels[2], labels[3], "Champion"];
  const byes = field.filter(t => !rounds[0].some(g => g.home === t.id || g.away === t.id));

  function line(id: K, result: string, winner: boolean) {
    const t = teams.get(id)!;
    return (
      <button type="button" className="tree-line" data-following={id === selected.id} data-winner={winner}
        onClick={() => setFollow(id)} aria-pressed={id === selected.id}
        aria-label={`Follow ${t.team}, seed ${t.seed}, ${result}`}>
        <span className="text-muted-foreground">{t.seed}</span>
        <TeamLogo team={t.logo} name={t.team} className="size-5" />
        <span className="tree-name truncate">{nfl && <span className="hidden lg:inline">{id}</span>}
          <span className={nfl ? "lg:hidden" : ""}>{t.team}</span></span>
        <span className="tabular-nums">{result}</span>
      </button>
    );
  }
  function card(g: Game<K> | undefined, bye: K) {
    if (!g) return <div className="bracket-match">{line(bye, "Bye", true)}</div>;
    return <div className="bracket-match divide-y">
      {line(g.home, g.score ? String(g.score.home) : playoffPercent(g.home_win_probability), g.home === g.winner)}
      {line(g.away, g.score ? String(g.score.away) : playoffPercent(1 - g.home_win_probability), g.away === g.winner)}
      {g.score && <div className="text-center text-[10px] text-muted-foreground">Final</div>}
    </div>;
  }
  // Walk the published scenario backwards. In the NFL the divisional pairings
  // depend on which seeds advanced, not on the order of the wild-card games.
  function branch(id: K, depth: number, side: number, start: number): ReactNode {
    const g = rounds[depth].find(match => match.winner === id);
    const span = 2 ** depth;
    const highlighted = id === selected.id;
    return (
      <div key={depth + "-" + id} style={{display:"contents"}}>
        <div className="tree-slot" data-right={side === 1}
          style={{ gridRow: `${start} / span ${span}`, gridColumn: side ? 7 - depth : depth + 1 }}>
          <div className="w-full" data-trace={highlighted}
            style={{ animationDelay: depth * 158 + "ms" }}>{card(g, id)}</div>
          <svg aria-hidden="true" viewBox="0 0 20 100" preserveAspectRatio="none" className="branch-line">
            <path key={highlighted ? "on" : "off"} data-trace={highlighted} pathLength={1}
              style={{ animationDelay: depth * 158 + "ms" }}
              d={depth === 2 ? "M0 50H20" : start % (span * 2) === 1
                ? "M0 50H4Q10 50 10 55V95Q10 100 16 100H20" : "M0 50H4Q10 50 10 45V5Q10 0 16 0H20"} />
          </svg>
        </div>
        {depth > 0 && g && <>
          {branch(g.home, depth - 1, side, start)}
          {branch(g.away, depth - 1, side, start + span / 2)}
        </>}
      </div>
    );
  }
  const sides = nfl && field.findIndex(t => t.id === final.home) > field.findIndex(t => t.id === final.away)
    ? [final.away, final.home] : [final.home, final.away];
  const current = rounds[Number(round)];
  return (
    <section className="space-y-3" aria-label="Playoff bracket">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select aria-label="Follow team" className="max-w-full rounded-full border bg-card px-3 py-2 text-sm font-semibold"
          value={selected.id} onChange={e => setFollow(field[e.target.selectedIndex].id)}>
          {field.map(t => <option key={t.id} value={t.id}>Follow {t.team}</option>)}
        </select>
        <span className="type-meta flex-1 text-muted-foreground max-sm:hidden">Select a team to trace its path.</span>
        {action}
      </div>
      <div className="forward-panel p-3 sm:p-5">
        <div className="tree-focus" key={selected.id}>
          <button type="button" className="flex items-center gap-4 text-left hover:text-primary" onClick={() => onTeam(selected.id)}
            aria-label={`Explore ${selected.team}`}>
            <span className="team-orbit"><TeamLogo team={selected.logo} name={selected.team} className="size-11" /></span>
            <span><strong className="block text-lg leading-tight">{selected.team} ↗</strong>
              <span className="type-meta text-muted-foreground">Seed {selected.seed} · {selected.record}</span></span>
          </button>
          <dl className="grid grid-cols-4 divide-x" aria-live="polite">
            {stageNames.map((name,i) => <div key={name} className="flex flex-col justify-end px-1 sm:px-4">
              <dt className="text-[10px] text-muted-foreground sm:text-xs">{name}</dt>
              <dd className={`my-1 font-semibold tabular-nums sm:text-2xl ${i===3 ? "text-primary" : ""}`}>{playoffPercent(selected.stages[i])}</dd>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="measure-fill h-full rounded-full bg-primary" style={{width:selected.stages[i]*100+"%", animationDelay:i*50+"ms",animationFillMode:"backwards"}} /></div>
            </div>)}
          </dl>
        </div>
        <div className="hidden lg:block">
          <div className="tree-head" aria-hidden="true">
            {[0,1,2,3,2,1,0].map((i,n) => <span key={n}>{i===3 ? "" : nfl && i===2 ? (n===2?"AFC":"NFC")+" title" : labels[i]}</span>)}
          </div>
          <div className={nfl ? "tree-grid" : "tree-grid college-tree"}>
            {sides.map((id,i)=>branch(id,2,i,1))}
            <div className="relative col-start-4 row-span-4 row-start-1 flex items-center">
              <div className="absolute bottom-[64%] w-full text-center font-semibold"><Trophy className="mx-auto mb-1 size-8 text-primary" />{labels[3]}</div>
              {card(final, final.home)}
              <div className="absolute top-[65%] w-full text-center"><span className="type-meta text-muted-foreground">{final.score ? "Winner" : "Projected winner"}</span><strong className="block">{nfl ? champion.id : champion.team}</strong></div>
            </div>
          </div>
        </div>
        <div className="mt-5 lg:hidden">
          <ToggleGroup label="Bracket round" value={round} onChange={setRound} className="justify-between gap-0 [&>button]:px-1 [&>button]:text-xs"
            options={(nfl ? ["Wild Card","Divisional","Conf.","Super Bowl"] : ["First round","Quarters","Semis","Final"]).map((label,i)=>({key:String(i),label}))} />
          <div className="round-panel mt-3 grid gap-2 sm:grid-cols-2" key={round}>
            {current.map(g => <div key={g.home}>{card(g,g.home)}</div>)}
          </div>
          {round==="0" && <p className="mt-3 type-meta text-muted-foreground">Byes · {byes.map(t=>t.team).join(", ")}</p>}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm">
          <strong>{final.score ? "Champion" : "Projected champion"} · {champion.team}</strong>
          <button type="button" className="font-semibold text-primary" onClick={()=>onTeam(selected.id)}>Explore {selected.team} ↗</button>
        </div>
      </div>
      <p className="type-meta text-muted-foreground">{note} Matchup percentages assume the two teams meet. Title odds include every path.</p>
    </section>
  );
}
