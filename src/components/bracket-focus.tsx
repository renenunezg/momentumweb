import { playoffPercent } from "@/lib/football-playoff-format";
import { TeamLogo, type TeamLogoSource } from "./team-logo";

export function BracketFocus({ teams, value, onChange, stages, logo }: {
  teams: { id: string; name: string }[];
  value: string;
  onChange: (id: string) => void;
  stages: [string, number][];
  logo?: TeamLogoSource;
}) {
  return (
    <div className="forward-panel grid items-center gap-4 p-3 sm:p-5 lg:grid-cols-[minmax(14rem,1fr)_2fr]">
      <div className="flex items-center gap-3">
        <span key={value} className="team-orbit"><TeamLogo team={logo} name={value} className="size-9" /></span>
        <label className="min-w-0 flex-1">
          <span className="type-eyebrow text-muted-foreground">Follow team</span>
          <select aria-label="Follow team" className="block w-full truncate bg-card py-1 font-semibold"
            value={value} onChange={event => onChange(event.target.value)}>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
      </div>
      <dl key={value} aria-live="polite" className="grid grid-cols-4 gap-2 sm:gap-5">
        {stages.map(([label, chance], index) => (
          <div key={label} className="flex flex-col justify-end">
            <dt className="text-[11px] text-muted-foreground sm:text-sm">{label}</dt>
            <dd className="my-1 text-sm font-semibold tabular-nums sm:text-xl">{playoffPercent(chance)}</dd>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div className="measure-fill h-full rounded-full bg-primary"
                style={{ width: chance * 100 + "%", animationDelay: index * 50 + "ms", animationFillMode: "backwards" }} />
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
