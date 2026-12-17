"use client";

import { useMemo, useState } from "react";
import { ToggleGroup } from "./toggle-group";
import { HowGraded } from "@/components/how-graded";
import { SwingHoop } from "@/components/mlb-swing-hoop";
import { PlayerCell } from "@/components/player-cell";
import { mlbTeamIdentity } from "@/lib/mlb-teams";
import { mlbPlayerHeadshotUrl } from "@/lib/player-headshots";
import { useChartTheme } from "@/lib/chart-theme";
import { foldSearch, formatSigned as signed } from "@/lib/utils";
import type { CarryHitterRow, CarryOutcome, LabStudy } from "@/lib/mlb-carry";
import { changerEffect, labCarry, signedRate, slashLine, swingType } from "@/lib/mlb-carry-format";

const GENERIC = "generic";
const PROFILES = [
  { key: "average", label: "Average", z: 0 },
  { key: "contact", label: "High contact", z: -1 },
  { key: "power", label: "Low contact", z: 1 },
] as const;
const NATURAL_CHANGE = 3;
const MATCHES = 8;
const STATS: { key: CarryOutcome; label: string; rate: boolean }[] = [
  { key: "ba", label: "BA", rate: true },
  { key: "obp", label: "OBP", rate: true },
  { key: "slg", label: "SLG", rate: true },
  { key: "ops", label: "OPS", rate: true },
  { key: "hr600", label: "HR per 600 PA", rate: false },
  { key: "so600", label: "K per 600 PA", rate: false },
];

const rate = (v: number) => v.toFixed(3).replace(/^0/, "").replace(/^-0/, "-");

function Slider({ label, value, onChange, base }: { label: string; value: number; onChange: (v: number) => void; base: number | null }) {
  return (
    <label className="block space-y-1">
      <span className="flex flex-wrap items-baseline justify-between gap-x-1 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono tabular-nums">
          {base != null ? `${base.toFixed(0)}° → ${(base + value).toFixed(0)}°` : `${signed(value, 0)}°`}
        </span>
      </span>
      <input type="range" aria-label={label} min={-6} max={6} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={`${signed(value, 0)} degrees from baseline`}
        className="h-6 w-full cursor-pointer appearance-none accent-primary"
        style={{background: `linear-gradient(to right, var(--muted) ${Math.min(50,50+value*50/6)}%, var(--primary) 0 ${Math.max(50,50+value*50/6)}%, var(--muted) 0) center / 100% 6px no-repeat`}} />
    </label>
  );
}

// Sample the same interpolation as the readout, holding attack angle fixed.
function CarryCurve({ values, tilt, attack, onTilt }: {
  values: number[]; tilt: number; attack: number; onTilt: (tilt: number) => void;
}) {
  const extent = Math.max(1, Math.ceil(Math.max(...values.map(Math.abs))));
  const x = (i: number) => 36 + i * 30;
  const y = (value: number) => 68 - value * 54 / extent;
  const selected = tilt + 6;
  const points = values.map((value, i) => `${x(i)},${y(value)}`).join(" ");
  return (
    <figure className="mt-3">
      <figcaption className="flex flex-wrap justify-between gap-1 text-xs text-muted-foreground">
        <span>Change in tilt</span><span>Attack angle {signed(attack, 0)}° from baseline</span>
      </figcaption>
      <svg viewBox="0 0 428 154" className="w-full cursor-crosshair text-xs tabular-nums"
        role="img" aria-label={`Change in carry from minus 6 to plus 6 degrees of tilt. Selected ${signed(tilt,0)} degrees, ${signed(values[selected])} feet.`}
        onClick={event => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const position = (event.clientX - bounds.left) * 428 / bounds.width;
          onTilt(Math.max(-6, Math.min(6, Math.round((position - x(6)) / 30))));
        }}>
        <rect x={x(3)} width={180} y="8" height="120" rx="8" fill="var(--primary)" opacity=".07" />
        {[extent,0,-extent].map(tick => (
          <g key={tick}>
            <text x="26" y={y(tick)+4} textAnchor="end" fill="var(--muted-foreground)">{signed(tick,0)}</text>
            <line x1={x(0)} x2={x(12)} y1={y(tick)} y2={y(tick)} stroke={tick ? "var(--border)" : "var(--muted-foreground)"} strokeDasharray={tick ? "3 4" : undefined} />
          </g>
        ))}
        {[0,3,6,9,12].map(i => <text key={i} x={x(i)} y="147" textAnchor="middle" fill="var(--muted-foreground)">{signed(i-6,0)}°</text>)}
        <polyline points={points} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <line x1={x(selected)} x2={x(selected)} y1="8" y2="128" stroke="var(--foreground)" strokeDasharray="3 4" opacity=".6" />
        <circle cx={x(selected)} cy={y(values[selected])} r="10" fill="var(--primary)" opacity=".22" />
        <circle cx={x(selected)} cy={y(values[selected])} r="5" fill="var(--primary)" stroke="var(--card)" strokeWidth="2" />
      </svg>
      <p className="mt-2 text-xs text-muted-foreground">Tap the curve to adjust tilt. Shading marks the usual ±{NATURAL_CHANGE}° range.</p>
    </figure>
  );
}

export function SwingLab({ study, hitters }: { study: LabStudy; hitters: CarryHitterRow[] }) {
  const theme = useChartTheme();
  const options = useMemo(
    () => hitters.filter((h) => h.lab_carry?.length).sort((a, b) => a.player_name.localeCompare(b.player_name)),
    [hitters],
  );
  const [pick, setPick] = useState<string>(GENERIC);
  const [query, setQuery] = useState("");
  const [profile, setProfile] = useState<(typeof PROFILES)[number]["key"]>("average");
  const [dTilt, setDTilt] = useState(0);
  const [dAttack, setDAttack] = useState(0);

  const needle = foldSearch(query.trim());
  const matches = useMemo(
    () => (needle ? options.filter((h) => foldSearch(h.player_name).includes(needle)).slice(0, MATCHES) : []),
    [options, needle],
  );
  const choose = (id: string) => {
    setPick(id);
    setQuery("");
    setDTilt(0);
    setDAttack(0);
  };

  const hitter = options.find((h) => String(h.player_id) === pick) ?? null;
  const coefs = study.changers.coefficients;
  const line = hitter ? slashLine(hitter) : null;
  const whiffZ = hitter
    ? line?.whiff != null ? (line.whiff - coefs.whiff_mean) / coefs.whiff_sd : 0
    : PROFILES.find((p) => p.key === profile)!.z;
  const grid = hitter?.lab_carry ?? study.lab.generic;
  const curve = Array.from({ length: 13 }, (_, i) => labCarry(grid, study.lab.steps, i - 6, dAttack, hitter != null));
  const carry = curve[dTilt + 6];
  const baseTilt = hitter?.tilt ?? null;
  const baseAttack = hitter?.attack ?? null;
  const extrapolating = Math.abs(dTilt) > NATURAL_CHANGE || Math.abs(dAttack) > NATURAL_CHANGE;
  const typeNow = hitter
    ? [swingType(study.swing_types.tilt, hitter.tilt), swingType(study.swing_types.attack, hitter.attack)].filter(Boolean).join(", ")
    : null;
  const typeNew = hitter && baseTilt != null && baseAttack != null
    ? [swingType(study.swing_types.tilt, baseTilt + dTilt), swingType(study.swing_types.attack, baseAttack + dAttack)].join(", ")
    : null;

  return (
    <div className="swing-lab grid gap-4 lg:grid-cols-2">
      <div className="forward-panel space-y-3 p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h2 className="type-subsection">Swing plane</h2>
          <button type="button" disabled={dTilt === 0 && dAttack === 0}
            className="rounded-full border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:text-muted-foreground"
            onClick={() => { setDTilt(0); setDAttack(0); }}>Reset angles</button>
        </div>
        <label className="block space-y-1">
          <span className="sr-only">Hitter</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches[0]) choose(String(matches[0].player_id));
            }}
            placeholder={hitter ? "Switch hitter" : "Find an MLB hitter or choose a profile"}
            className="w-full rounded-full border bg-background px-3 py-2 text-sm"
          />
        </label>
        {matches.length > 0 && (
          <ul role="listbox" aria-label="Matching hitters" className="divide-y divide-border rounded-md border border-border text-sm">
            {matches.map((h) => (
              <li key={h.player_id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={String(h.player_id) === pick}
                  onClick={() => choose(String(h.player_id))}
                  className="flex w-full items-center justify-between px-2 py-1.5 text-left hover:bg-muted"
                >
                  <span>{h.player_name}</span>
                  <span className="font-mono text-xs text-muted-foreground">{h.team ?? ""}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {needle && matches.length === 0 && (
          <p className="text-xs text-muted-foreground">
            No match. Includes {options.length} hitters with {study.lab.min_balls}+ tracked air balls in {study.season}.
          </p>
        )}
        {hitter && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PlayerCell athleteId={String(hitter.player_id)} headshotUrl={mlbPlayerHeadshotUrl(hitter.player_id)} name={hitter.player_name}
              team={hitter.team ?? "–"} position={line ? `${line.ops.toFixed(3).replace(/^0/, "")} OPS, ${hitter.hr} HR` : null}
              logo={mlbTeamIdentity(hitter.team)} />
            <button type="button" onClick={() => choose(GENERIC)} className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Reset to generic hitter
            </button>
          </div>
        )}
        {!hitter && (
          <ToggleGroup variant="chip" label="Generic hitter's contact" value={profile} options={PROFILES} onChange={setProfile} />
        )}
        <div className="grid grid-cols-2 gap-5 border-y py-3">
          <Slider label="Path tilt" value={dTilt} onChange={setDTilt} base={baseTilt} />
          <Slider label="Attack angle" value={dAttack} onChange={setDAttack} base={baseAttack} />
          <div className="col-span-2 -mt-4 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>Increase for a steeper path or more uppercut.</span>
            <span className="shrink-0 font-semibold text-foreground lg:hidden">{signed(carry)} ft</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span><i className="mr-1 inline-block w-4 align-middle border-t-2 border-dashed" />Original tilt</span>
          <span><i className="mr-1 inline-block w-4 align-middle border-t-2 border-primary" />Adjusted tilt</span>
          <span className="ml-auto">Drag to rotate</span>
        </div>
        <SwingHoop
          height={300}
          label={`Swing plane at ${(baseTilt ?? 32).toFixed(0)} degrees and adjusted to ${((baseTilt ?? 32) + dTilt).toFixed(0)} degrees`}
          hoops={[
            { tilt: baseTilt ?? 32, color: theme["muted-foreground"], dashed: true },
            { tilt: (baseTilt ?? 32) + dTilt, color: theme.highlight },
          ]}
        />
        {typeNow && (
          <p className="text-xs text-muted-foreground">
            Swing type: {typeNow}{typeNew && typeNew !== typeNow ? ` → ${typeNew}` : ""}
          </p>
        )}
      </div>

      <div className="forward-panel space-y-3 p-4 sm:p-5">
        <div className="border-b pb-4">
          <p className="study-label type-eyebrow text-muted-foreground">Carry change</p>
          <p className="my-2 text-4xl font-semibold tabular-nums" aria-live="polite">{signed(carry)} <span className="text-xl text-muted-foreground">ft</span></p>
          <p className="text-xs text-muted-foreground">
            Feet per ball in the air, holding exit velocity and launch angle fixed.
          </p>
          <CarryCurve values={curve} tilt={dTilt} attack={dAttack} onTilt={setDTilt} />
        </div>
        <table className="w-full text-sm max-sm:text-xs">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="py-1 font-normal">Season line</th>
              {line && <th className="py-1 text-right font-normal">{study.season}</th>}
              <th className="py-1 text-right font-normal">Typical shift</th>
              {line && <th className="py-1 text-right font-normal">New line</th>}
            </tr>
          </thead>
          <tbody>
            {STATS.map((s) => {
              const fx = changerEffect(coefs, s.key, dTilt, dAttack, whiffZ);
              const now = line ? line[s.key as keyof typeof line] as number : null;
              const fmt = s.rate ? signedRate : (v: number) => signed(v);
              const lo = fx.estimate - fx.se;
              const hi = fx.estimate + fx.se;
              return (
                <tr key={s.key} className="border-t border-border">
                  <td className="py-1.5">{s.label}</td>
                  {now != null && <td className="py-1.5 text-right font-mono tabular-nums">{s.rate ? rate(now) : now.toFixed(0)}</td>}
                  <td className="py-2 text-right font-mono tabular-nums">
                    <strong>{fmt(fx.estimate)}</strong>
                    <span className="block text-xs text-muted-foreground max-sm:text-[10px]">({fmt(lo)} to {fmt(hi)})</span>
                  </td>
                  {now != null && (
                    <td className="py-1.5 text-right font-mono tabular-nums">
                      {s.rate ? rate(now + fx.estimate) : (now + fx.estimate).toFixed(0)}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {extrapolating && (
          <p className="text-xs text-negative">
            Few MLB hitters change either angle by more than {NATURAL_CHANGE}° in a season. These estimates extend beyond the usual range.
          </p>
        )}
        <HowGraded label="How this works"
          lead={<>Carry comes from ball-flight physics. The batting line comes from MLB hitters who actually changed their swing.</>}
        >
          <p>
            To estimate carry, we take {hitter ? `${hitter.player_name}'s` : "the league's"} {study.season} fly balls and liners, keep the
            exit velocity and launch angle the same, and recalculate how much backspin and sidespin the new swing plane would put on the ball.
            That isolates how much farther or shorter the exact same contact would fly.
          </p>
          <p>
            To estimate the batting line, we look at {coefs.n} year-to-year swing changes by {coefs.n_hitters} MLB hitters (2023 to {study.season}),
            holding bat speed and the prior season&apos;s stats steady so a normal bounce-back year is not credited to the swing. The range in
            parentheses is the typical margin of error (±1 standard error, grouped by hitter). Because these were real-life swing changes rather than
            controlled experiments, they show what tended to follow on average.
          </p>
        </HowGraded>
      </div>
    </div>
  );
}
