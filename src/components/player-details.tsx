"use client";

import { useEffect, useState } from "react";

// A changed selection must not cancel a request for the same IDs. Cache successful
// cards across searches, but keep a failed batch from poisoning a narrower search.
export function usePlayerDetails<T>({
  endpoint, season, ids, initial = {}, limit, searching, valid,
}: {
  endpoint: string;
  season?: number;
  ids: (string | number)[];
  initial?: Record<string, T>;
  limit: number;
  searching: boolean;
  valid: (detail: T) => boolean;
}) {
  const [loaded, setLoaded] = useState(initial);
  const [failure, setFailure] = useState<{ scope: string; ids: Set<string> }>();
  const wanted = [...new Set(ids.map(String))];
  const scope = wanted.join(",");
  const failed = failure?.scope === scope ? failure.ids : new Set<string>();
  const requestIds = wanted.filter(id => !loaded[id] && !failed.has(id))
    .slice(0, limit).sort().join(",");

  useEffect(() => {
    if (!requestIds) return;
    const controller = new AbortController();
    const batch = requestIds.split(",");
    const params = new URLSearchParams();
    if (season != null) params.set("season", String(season));
    params.set("ids", requestIds);

    function markFailed(absent: string[]) {
      setFailure(previous => ({
        scope,
        ids: new Set([...(previous?.scope === scope ? previous.ids : []), ...absent]),
      }));
    }

    async function load() {
      const timeout = window.setTimeout(() => controller.abort(), 15_000);
      try {
        const response = await fetch(`${endpoint}?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Player details unavailable");
        const { players }: { players: Record<string, T> } = await response.json();
        if (cancelled) return;
        const received: Record<string, T> = {};
        const missing: string[] = [];
        for (const id of batch) {
          const player = players[id];
          if (player && valid(player)) received[id] = player;
          else missing.push(id);
        }
        if (missing.length) markFailed(missing);
        if (missing.length < batch.length) setLoaded(previous => ({ ...previous, ...received }));
      } catch {
        if (!cancelled) markFailed(batch);
      } finally {
        window.clearTimeout(timeout);
      }
    }

    let cancelled = false;
    const start = window.setTimeout(load, searching ? 180 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(start);
      controller.abort();
    };
  }, [endpoint, requestIds, scope, searching, season, valid]);

  function retryDetails(ids: (string | number)[]) {
    setFailure(previous => {
      if (!previous) return previous;
      const remaining = new Set(previous.ids);
      for (const id of ids) remaining.delete(String(id));
      return { ...previous, ids: remaining };
    });
  }
  return { loaded, failed, retryDetails };
}

export function DetailStatus({ failed, onRetry, loadingText = "Loading player details…" }: {
  failed: boolean;
  onRetry: () => void;
  loadingText?: string;
}) {
  return (
    <div role="status" className="board-tools text-sm text-muted-foreground">
      {failed ? (
        <>
          <span>Detailed stats are temporarily unavailable.</span>
          <button type="button" onClick={onRetry} className="min-h-10 rounded-full border px-4 font-semibold text-primary hover:bg-muted">
            Retry
          </button>
        </>
      ) : loadingText}
    </div>
  );
}
