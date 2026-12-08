import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The type-* roles in globals.css set size, line height and weight together, so
// a later role (or text size) on the same element replaces an earlier one.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        { type: ["display", "title", "section", "subsection", "body", "prose", "label", "meta", "eyebrow", "value"] },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Empty values render as an en dash everywhere on the site.
export const EMPTY = "–";

// Case- and accent-insensitive text for client-side name search: "pena" matches "Peña".
export function foldSearch(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// Implied probability of an American price, vig included: the break-even
// win rate for a bet at that price.
export function impliedProbability(american: number): number {
  return american > 0 ? 100 / (american + 100) : -american / (-american + 100);
}

export function formatOdds(odds: number | null | undefined): string {
  if (odds == null) return EMPTY;
  const rounded = Math.round(odds);
  return rounded > 0 ? `+${rounded}` : `${rounded}`;
}

// Convert the full probability before display rounding; 0/1 have no finite line.
export function formatFairOdds(probability: number | null | undefined): string {
  if (probability == null || !Number.isFinite(probability) || probability <= 0 || probability >= 1) return EMPTY;
  const odds = probability > 0.5
    ? -100 * probability / (1 - probability)
    : 100 * (1 - probability) / probability;
  return Number.isFinite(odds) ? formatOdds(odds) : EMPTY;
}

// A name as a URL segment: "Big Ten" reads big-ten.
export function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st.
export function ordinal(n: number): string {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${suffix}`;
}

export function formatNumber(
  value: number | null | undefined,
  decimals = 1
): string {
  if (value == null) return EMPTY;
  return value.toFixed(decimals);
}

// Sign is decided after rounding so a value that rounds to zero never reads
// as "-0.0".
export function formatSigned(
  value: number | null | undefined,
  decimals = 1
): string {
  if (value == null) return EMPTY;
  const rounded = Number(value.toFixed(decimals));
  const text = Math.abs(rounded).toFixed(decimals);
  if (rounded > 0) return `+${text}`;
  if (rounded < 0) return `-${text}`;
  return text;
}

/** "+0.05 (+0.01 to +0.10)", with the interval's verdict for the caption. */
export function describeGap(diff: number, lo: number | null, hi: number | null, decimals = 2) {
  const text = lo == null || hi == null ? formatSigned(diff, decimals) : `${formatSigned(diff, decimals)} (${formatSigned(lo, decimals)} to ${formatSigned(hi, decimals)})`;
  const verdict = lo == null || hi == null ? null : lo > 0 ? "clear of zero" : hi < 0 ? "behind, clear of zero" : "within noise";
  return { text, verdict };
}

// "0.243 to 0.251" for a published 95 percent interval, or null when the
// evaluation has not published one.
export function formatInterval(
  lo: number | null | undefined,
  hi: number | null | undefined,
  format: (value: number) => string,
): string | null {
  return lo == null || hi == null ? null : `${format(lo)} to ${format(hi)}`;
}

export function formatPct(
  value: number | null | undefined,
  decimals = 1
): string {
  if (value == null) return EMPTY;
  return `${(value * 100).toFixed(decimals)}%`;
}

// Only the calendar date matters, so the ISO prefix is read and the time is
// pinned to noon to keep the day stable across time zones.
export function formatDate(dateStr: string | null): string {
  if (!dateStr) return EMPTY;
  const d = new Date(dateStr.slice(0, 10) + "T12:00:00");
  if (Number.isNaN(d.getTime())) return EMPTY;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// A `page` query param is untrusted: "abc" or "0" must land on page 1, not on
// a NaN offset sent to PostgREST.
export function pageNumber(raw: string | undefined): number {
  const n = parseInt(raw ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}
