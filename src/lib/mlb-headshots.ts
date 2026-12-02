import { espnMlbHeadshotUrl, mlbStatsHeadshotUrl } from "@/lib/player-headshots";
import { supabaseMlbCached } from "@/lib/supabase";

// The portrait behind mlbPlayerHeadshotUrl: ESPN's when mlb.player_espn_ids
// maps the player, MLB's own otherwise. Throws on a failed read so a cached
// render keeps its last good image.
export async function mlbHeadshotTarget(playerId: number): Promise<string> {
  const { data, error } = await supabaseMlbCached
    .from("player_espn_ids")
    .select("espn_id")
    .eq("player_id", playerId)
    .maybeSingle();
  if (error) throw new Error(`mlb headshot ${playerId}: ${error.message}`);
  return data ? espnMlbHeadshotUrl(data.espn_id) : mlbStatsHeadshotUrl(playerId);
}

// A server render fetches a portrait itself, so an /mlb/headshots path skips
// the site's redirect and goes straight to its target.
export async function resolveMlbHeadshotPath(url: string): Promise<string> {
  const playerId = /^\/mlb\/headshots\/(\d+)$/.exec(url)?.[1];
  return playerId ? mlbHeadshotTarget(Number(playerId)) : url;
}
