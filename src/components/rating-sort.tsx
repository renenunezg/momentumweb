"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { HeaderTip } from "./info-tip";
import { TableHead } from "./ui/table";

type Direction = "ascending" | "descending";

export function useRatingSort<K extends string>(initial: K) {
  const [order, setOrder] = useState<{ key: K; direction: Direction }>({ key: initial, direction: "descending" });
  function select(key: K, lowerIsBetter = false) {
    setOrder(current => ({
      key,
      direction: (key === current.key ? current.direction === "descending" : lowerIsBetter)
        ? "ascending" : "descending",
    }));
  }
  return { ...order, select };
}

// Missing values stay last in either direction. Ties retain their original rank order.
export function byRating<T>(value: (item: T) => number | null | undefined, direction: Direction) {
  return (a: T, b: T) => {
    const left = value(a);
    const right = value(b);
    if (left == null) return right == null ? 0 : 1;
    if (right == null) return -1;
    return direction === "ascending" ? left - right : right - left;
  };
}

export function RatingSortHead({ label, short, tip, direction, onSort, className, stat }: {
  label: string;
  short?: string | null;
  tip: string;
  direction?: Direction;
  onSort: () => void;
  className: string;
  stat?: string;
}) {
  const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ArrowUpDown;
  return (
    <TableHead className={className} data-stat={stat} aria-sort={direction}>
      <div className="flex flex-col items-center gap-0.5">
        <HeaderTip full={label} short={short} tip={tip} />
        <button type="button" onClick={onSort} aria-label={`Sort by ${label}`}
          className="flex h-6 w-full min-w-6 cursor-pointer items-center justify-center rounded-md hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          <Icon size={14} aria-hidden className={direction ? "text-primary" : "text-muted-foreground"} />
        </button>
      </div>
    </TableHead>
  );
}
