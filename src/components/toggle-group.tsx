"use client";

import { useTabMotion } from "./use-tab-motion";
import { cn } from "@/lib/utils";
import { TAB_ITEM, TAB_OFF, TAB_ON } from "@/lib/tab-styles";

const VARIANTS = {
  underline: {
    group: "motion-tabs flex items-center gap-x-2 overflow-x-auto shadow-[inset_0_-1px_0_var(--border)] [scrollbar-width:none]",
    button: `${TAB_ITEM} rounded-t-md border-b-2 px-3 py-2.5`,
    on: TAB_ON,
    off: TAB_OFF,
  },
  pill: {
    group: "inline-flex rounded-full bg-muted p-1",
    button: "rounded-full px-3 py-1.5 type-label font-semibold transition-colors",
    on: "bg-card text-foreground shadow-xs",
    off: "text-muted-foreground hover:text-foreground",
  },
  chip: {
    group: "flex flex-wrap gap-1.5",
    button: "rounded-full border px-2.5 py-1 type-label font-semibold transition-colors",
    on: "border-primary bg-primary text-primary-foreground",
    off: "border-border bg-card text-muted-foreground hover:text-foreground",
  },
} as const;

// A set of mutually exclusive filters over content that stays mounted. Tabs
// would remount the panel on every switch, which loses the DOM state the
// schedule filters and sortable tables rely on, so this is a pressed-button
// group rather than a tablist.
export function ToggleGroup<K extends string>({
  label,
  options,
  value,
  onChange,
  variant = "underline",
  className,
}: {
  label: string;
  options: readonly { key: K; label: string }[];
  // Null when none of the options describes the current state.
  value: K | null;
  onChange: (value: K) => void;
  variant?: keyof typeof VARIANTS;
  className?: string;
}) {
  const styles = VARIANTS[variant];
  const tabs = useTabMotion<HTMLDivElement>(variant === "underline" ? value : null);
  return (
    <div role="group" ref={tabs} aria-label={label} className={cn(styles.group, className)}>
      {options.map((option) => {
        const active = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.key)}
            className={cn(
              styles.button,
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? styles.on : styles.off
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
