"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { NavigationLink as Link } from "@/components/navigation-link";
import { useTabMotion } from "./use-tab-motion";
import { HeaderDate } from "@/components/header-date";
import { ThemeToggle } from "@/components/theme-toggle";
import { MomentumWordmark } from "@/components/momentum-wordmark";
import { SPORT_HOME } from "@/lib/site";

const links = [
  ...Object.entries(SPORT_HOME).map(([sport, href]) => ({ href, label: sport.toUpperCase(), sport })),
  { href: "/blog", label: "Blog", sport: undefined },
  { href: "/about", label: "About", sport: undefined },
];

export function SiteHeader() {
  const pathname = usePathname();
  const primary = useTabMotion<HTMLElement>(pathname);

  // Browsers that use theme-color should follow the actual masthead, including
  // a saved theme that differs from the system preference.
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    const sync = () => {
      meta.content = getComputedStyle(root).backgroundColor;
    };
    sync();
    document.head.append(meta);
    const theme = new MutationObserver(sync);
    theme.observe(root, { attributes: true, attributeFilter: ["class"] });
    const mobile = window.matchMedia("(width < 48rem)");
    mobile.addEventListener("change", sync);
    return () => {
      theme.disconnect();
      mobile.removeEventListener("change", sync);
      meta.remove();
    };
  }, []);

  return (
    <header className="site-masthead relative z-10">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-1 px-page-gutter pt-3 md:flex-row md:items-center md:justify-between md:gap-6 md:py-2.5">
        <div className="flex shrink-0 items-center justify-between gap-5">
          <Link href="/" aria-label="Momentum home" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4">
            <MomentumWordmark className="h-[20px] w-auto md:h-[24px]" />
          </Link>
          <div className="md:hidden"><ThemeToggle /></div>
        </div>
        <nav
          aria-label="Primary"
          ref={primary}
          className="motion-tabs primary-tabs flex min-w-0 items-center justify-between overflow-x-auto [scrollbar-width:none]"
        >
          {links.map((link) => {
            const active = pathname.startsWith(`/${link.href.split("/")[1]}`);
            return (
              <Link
                key={link.href}
                data-sport={link.sport}
                href={link.href}
                aria-current={active ? "true" : undefined}
                className="shrink-0 type-label font-semibold transition-colors"
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden shrink-0 items-center gap-4 md:flex">
          <div className="hidden lg:block"><HeaderDate /></div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
