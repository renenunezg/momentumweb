import { mlbHeadshotTarget } from "@/lib/mlb-headshots";

// The id map changes when mlbmodel publishes it, and a stale answer only
// shows MLB's portrait for a newly mapped player, so the CDN keeps a week.
const CACHE_CONTROL = "public, max-age=86400, s-maxage=604800";

export async function GET(_request: Request, { params }: { params: Promise<{ playerId: string }> }) {
  const { playerId } = await params;
  if (!/^\d+$/.test(playerId)) return new Response(null, { status: 404 });
  let target: string;
  try {
    target = await mlbHeadshotTarget(Number(playerId));
  } catch {
    // Uncached, so the next view retries; the frame shows initials meanwhile.
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return new Response(null, { status: 307, headers: { Location: target, "Cache-Control": CACHE_CONTROL } });
}
