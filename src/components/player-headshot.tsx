"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Use the publisher's sized portraits for the 36–64 px player controls.
// Keep the original as a fallback for a missing image variant.
function compactPortrait(src: string) {
  const path = src.match(/^https:\/\/a\.espncdn\.com(\/i\/headshots\/(?:college-football|nfl)\/players\/full\/\d+\.png)$/);
  if (path) return `https://a.espncdn.com/combiner/i?img=${path[1]}&w=192`;
  return src.replace("https://static.www.nfl.com/image/upload/f_auto,q_auto/league/",
    "https://static.www.nfl.com/image/upload/f_auto,q_auto,w_192/league/");
}

export function PlayerHeadshot({
  name,
  src,
  className,
  fallback,
}: {
  name: string;
  src: string | null;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const compact = src && compactPortrait(src);
  const portrait = compact === failedSrc ? src : compact;
  const initials = name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("");
  const showImage = (src?.startsWith("https://") || src?.startsWith("/")) && failedSrc !== src;
  return <span aria-hidden="true" className={cn("inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted align-middle", className)}>
    {portrait && showImage ? <Image src={portrait} alt="" width={48} height={48} unoptimized
      className="h-full w-full object-contain" onError={() => setFailedSrc(portrait)} />
      : fallback ?? <span className="font-mono text-sm text-muted-foreground">{initials}</span>}
  </span>;
}
