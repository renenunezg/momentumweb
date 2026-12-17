"use client";

import { useMemo, useState } from "react";

export function useRatingsSearch<T extends { team: string }>(
  rows: T[],
  searchRows = rows
) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const source = needle ? searchRows : rows;
  const matches = useMemo(
    () =>
      source
        .map((row, index) => ({ row, rank: index + 1 }))
        .filter(({ row }) => row.team.toLowerCase().includes(needle)),
    [source, needle]
  );

  return { query, setQuery, matches, total: source.length };
}

export function RatingsSearch({
  query,
  onChange,
  shown,
  total,
  scope,
  noun = "teams",
}: {
  query: string;
  onChange: (query: string) => void;
  shown: number;
  total: number;
  scope?: string;
  noun?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="search"
        value={query}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Find a team"
        aria-label="Find a team"
        className="min-w-28 flex-1 rounded-full border border-border bg-card sm:flex-none px-3 py-1.5 font-mono text-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-56"
      />
      <span className="font-mono text-xs text-muted-foreground" role="status">
        {shown === 0
          ? `No ${noun} match your search.`
          : `${shown} of ${total} ${noun}`}
        {scope && ` · ${scope}`}
      </span>
    </div>
  );
}
