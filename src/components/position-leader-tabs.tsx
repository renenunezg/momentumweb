"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PlayerHeadshot } from "@/components/player-headshot";
import { EMPTY, cn } from "@/lib/utils";

export interface PositionLeader {
  // The full name is the accessible label; the tile shows the short one.
  name: string;
  short: string;
  // A unit row (an offensive line) shows its team logo instead of a headshot, set in the same circle.
  image?: ReactNode;
  headshotUrl: string | null;
  // An opaque portrait (the LMB's milb cut) is cropped to the round frame.
  // The figure the table ranks by, already formatted.
  stat: string;
  tone?: "primary" | "positive" | "destructive";
}

// The badge pinned to the photo: tinted text at rest, a solid fill on the chosen option.
const BADGE = {
  primary: { rest: "text-primary", on: "bg-primary text-primary-foreground" },
  positive: { rest: "text-positive", on: "bg-positive text-background" },
  destructive: { rest: "text-destructive", on: "bg-destructive text-background" },
} as const;

// Two-part names lose the first name; suffixed and compound surnames keep the rest.
export function surname(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? parts.slice(1).join(" ") : name;
}

// A picker whose every option shows the player the table would rank first
// there (a position on the grades pages, a pitch type on pitching value), so the
// picker doubles as a leaderboard summary. Pressed buttons, not tabs, for the
// reason in ToggleGroup.
export function PositionLeaderTabs<K extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  // `label` names the tile when the key is a code ("ST" shown as "Sweeper").
  options: readonly { key: K; label?: string; leader: PositionLeader | null }[];
  // Null while a search spans every position.
  value: K | null;
  onChange: (value: K) => void;
}) {
  // On a phone the strip scrolls sideways with no scrollbar, so a faded edge
  // shows there are more options past it.
  const strip = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ before: false, after: false });
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const update = () =>
      setMore({ before: el.scrollLeft > 4, after: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);
  const fade = `linear-gradient(to right, ${more.before ? "transparent" : "black"}, black 2rem, black calc(100% - 2rem), ${more.after ? "transparent" : "black"})`;
  const mask: CSSProperties | undefined = more.before || more.after ? { maskImage: fade, WebkitMaskImage: fade } : undefined;
  return (
    <div className="relative">
    <div
      ref={strip}
      role="group"
      aria-label={label}
      style={mask}
      className="grid scroll-px-1 snap-x auto-cols-[minmax(5.25rem,1fr)] grid-flow-col md:auto-cols-[minmax(5.75rem,1fr)] gap-1 overflow-x-auto px-1 [scrollbar-width:none]"
    >
      {options.map(({ key, label: title = key, leader }) => {
        const active = key === value;
        const badge = BADGE[leader?.tone ?? "primary"];
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            aria-label={leader ? `${title}: ${leader.name}, ${leader.stat}` : `${title}: no player`}
            onClick={() => onChange(key)}
            className={cn(
              "group flex min-w-0 snap-start flex-col items-center gap-1 rounded-full px-1 pb-2 pt-1.5 text-center transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            )}
          >
            <span className={cn("type-eyebrow w-full -skew-x-10 truncate", active ? "text-primary" : "text-muted-foreground")}>{title}</span>
            {leader ? (
              <>
                <span className="leader-face">
                  <span className="leader-disc" />
                  <span className="leader-picture">
                    {leader.image ?? (
                      <PlayerHeadshot name={leader.name} src={leader.headshotUrl}
                        className="h-full w-full rounded-none border-0 bg-transparent [&:has(>span)]:bg-muted" />
                    )}
                  </span>
                  <span className={cn("leader-medal whitespace-nowrap tabular-nums", active ? badge.on : cn("bg-card", badge.rest))}>
                    {leader.stat}
                  </span>
                </span>
                <span className={cn("mt-2 w-full truncate text-xs", active ? "font-semibold text-primary" : "font-medium text-muted-foreground group-hover:text-foreground")}>
                  {leader.short}
                </span>
              </>
            ) : (
              <span className="flex h-12 items-center text-xs text-muted-foreground">{EMPTY}</span>
            )}
          </button>
        );
      })}
    </div>
    {([-1, 1] as const).map((dir) => (dir === -1 ? more.before : more.after) && (
      <button key={dir} type="button" aria-label={dir === -1 ? "Previous positions" : "More positions"}
        className={cn("absolute top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full border bg-card shadow-sm", dir === -1 ? "-left-3" : "-right-3")}
        onClick={() => {
          const el = strip.current;
          if (el) el.scrollBy({ left: dir * el.clientWidth * .8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        }}>
        {dir === -1 ? "‹" : "›"}
      </button>
    ))}
    </div>
  );
}
