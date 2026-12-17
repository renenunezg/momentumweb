"use client";

import { NavigationLink as Link } from "@/components/navigation-link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useRef } from "react";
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
  const menu = useRef<HTMLDetailsElement>(null);
  const items = links.map(({ label, href, match }) => ({
    href,
    label,
    active: href === "/" ? pathname === "/" : (match ?? [href]).some((prefix) => pathname.startsWith(prefix)),
  }));

  return (
    <>
      <SiteHeader />
      <nav aria-label="Section" className="relative z-10 border-b bg-background">
        <div className="relative mx-auto flex w-full max-w-7xl items-center px-page-gutter">
          <div ref={section} className="motion-tabs section-tabs flex min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none]">
            {items.map(({ href, label, active }) => (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 border-b-2 px-2 py-3 type-label font-semibold whitespace-nowrap transition-colors sm:px-3 ${active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                {label}
              </Link>
            ))}
          </div>
          <details
            ref={menu}
            className="section-menu lg:hidden"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary className="flex cursor-pointer items-center gap-1 py-3 pl-3 type-label font-semibold">
              Sections <ChevronDown size={14} aria-hidden />
            </summary>
            <div className="absolute inset-x-page-gutter top-full grid grid-cols-2 rounded-[8px_8px_18px_12px] border bg-card p-2 shadow-lg">
              {items.map(({ href, label, active }) => (
                <Link key={href} href={href} aria-current={active ? "page" : undefined}
                  onClick={() => { if (menu.current) menu.current.open = false; }}
                  className="rounded-lg p-3 type-label font-semibold hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:text-primary">
                  {label}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </nav>
    </>
  );
}
