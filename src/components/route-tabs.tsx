"use client";

import { NavigationLink } from "@/components/navigation-link";
import { TAB_ITEM, TAB_LIST, TAB_OFF, TAB_ON } from "@/lib/tab-styles";
import { cn } from "@/lib/utils";
import { useTabMotion } from "./use-tab-motion";

// Use links for views with separate URLs. ViewTabs owns in-page tab panels.
export function RouteTabs({ label, sections, current, className }: {
  label: string;
  sections: readonly { href: string; label: string; shortLabel?: string }[];
  current: string | null;
  className?: string;
}) {
  const tabs = useTabMotion<HTMLElement>(current);
  return (
    <nav aria-label={label} ref={tabs} className={cn(TAB_LIST, className)}>
      {sections.map(({ href, label, shortLabel }) => (
        <NavigationLink
          key={href}
          href={href}
          aria-current={href === current ? "page" : undefined}
          className={cn(TAB_ITEM, href === current ? TAB_ON : TAB_OFF)}
        >
          {shortLabel ? (
            <>
              <span className="sm:hidden">{shortLabel}</span>
              <span className="hidden sm:inline">{label}</span>
            </>
          ) : label}
        </NavigationLink>
      ))}
    </nav>
  );
}
