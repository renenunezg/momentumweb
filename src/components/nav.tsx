"use client";

import { NavigationLink as Link } from "@/components/navigation-link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useScrollEdges } from "./use-scroll-edges";
import { useTabMotion } from "./use-tab-motion";
import { SiteHeader } from "@/components/site-header";

const mlbLinks = [
  { href: "/mlb/players", label: "Players", match: ["/mlb/players", "/mlb/pitching-value", "/mlb/batting-value", "/mlb/xwar"] },
  { href: "/mlb/prospects", label: "Prospects" },
  { href: "/mlb/swing-lab", label: "Swing Lab", match: ["/mlb/swing-lab", "/mlb/carry"] },
  { href: "/mlb/games", label: "Games" },
  { href: "/mlb/playoffs", label: "Playoffs" },
  { href: "/mlb/awards", label: "Awards" },
  { href: "/mlb/history", label: "History" },
  { href: "/mlb/performance", label: "Performance" },
  { href: "/mlb/methodology", label: "Methodology" },
];

export function Nav({
  links = mlbLinks,
}: {
  links?: { href: string; label: string; match?: string[] }[];
}) {
  const pathname = usePathname();

  const section = useTabMotion<HTMLDivElement>(pathname);
  const { before, after, mask, scroll } = useScrollEdges(section);

  return (
    <>
      <SiteHeader />
      <nav aria-label="Section" className="section-nav relative z-10">
        <div className="mx-auto w-full max-w-7xl px-page-gutter">
          <div className="relative">
            {before && (
              <button type="button" aria-label="Previous sections" className="section-arrow left-0" onClick={() => scroll(-1)}>
                <ChevronLeft size={17} aria-hidden />
              </button>
            )}
            <div ref={section} style={mask} className="motion-tabs section-tabs flex overflow-x-auto [scrollbar-width:none]">
              {links.map(({ label, href, match }) => {
                const active = (match ?? [href]).some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className="shrink-0 whitespace-nowrap type-label font-semibold transition-colors"
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
            {after && (
              <button type="button" aria-label="More sections" className="section-arrow right-0" onClick={() => scroll(1)}>
                <ChevronRight size={17} aria-hidden />
              </button>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
