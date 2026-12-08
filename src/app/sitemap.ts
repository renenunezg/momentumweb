import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { posts } from "./blog/posts";

// Data pages refresh with each model publish; prose pages change with commits.
const DATA_ROUTES = [
  "/mlb/games",
  "/mlb/players",
  "/mlb/players/teams",
  "/mlb/pitching-value",
  "/mlb/batting-value",
  "/mlb/xwar",
  "/mlb/prospects",
  "/mlb/awards",
  "/mlb/history",
  "/mlb/performance",
  "/cfb/predictions",
  "/cfb/ratings",
  "/cfb/schedule",
  "/cfb/players",
  "/cfb/players/programs",
  "/cfb/heisman",
  "/cfb/history",
  "/cfb/performance",
  "/nfl/predictions",
  "/nfl/ratings",
  "/nfl/schedule",
  "/nfl/season-wins",
  "/nfl/players",
  "/nfl/players/teams",
  "/nfl/awards",
  "/nfl/history",
  "/nfl/performance",
  "/nhl/games",
  "/nhl/ratings",
  "/nhl/players",
  "/nhl/players/teams",
  "/nhl/history",
  "/nhl/performance",
  "/lmb/players",
  "/lmb/players/teams",
  "/lmb/prospects",
  "/lmb/games",
  "/lmb/playoffs",
  "/lmb/awards",
  "/lmb/history",
  "/lmb/performance",
];
const PROSE_ROUTES = [
  "/about",
  "/data",
  "/blog",
  "/mlb/methodology",
  "/cfb/methodology",
  "/nfl/methodology",
  "/nhl/methodology",
  "/lmb/methodology",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...DATA_ROUTES.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...PROSE_ROUTES.map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
