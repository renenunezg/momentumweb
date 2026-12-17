// Kept out of the "use client" tab components: a server component importing a
// constant from a client module receives a client reference, not the string.

// Route links and in-page panels share the same segmented control.
export const TAB_LIST =
  "motion-tabs page-tabs flex max-w-full items-center overflow-x-auto [scrollbar-width:none]";
export const TAB_ITEM =
  "shrink-0 whitespace-nowrap type-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const TAB_ON = "border-primary text-foreground";
export const TAB_OFF = "border-transparent text-muted-foreground hover:text-foreground";
