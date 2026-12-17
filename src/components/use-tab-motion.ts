"use client";

import { useLayoutEffect, useRef } from "react";

// Measure only the two links involved in a change. The underline is present
// before hydration and remains in place if motion is disabled.
export function useTabMotion<T extends HTMLElement>(value: string | null) {
  const strip = useRef<T>(null);
  const previous = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const root = strip.current;
    const next = root?.querySelector<HTMLElement>('[aria-current], [aria-selected="true"], [aria-pressed="true"]');
    const last = previous.current;
    previous.current = next ?? null;
    if (!root || !next || next === last || !root.classList.contains("motion-tabs")) return;
    const { offsetLeft: x, offsetWidth: width } = next;
    if (!width) return;
    if (x < root.scrollLeft) {
      root.scrollLeft = x;
    } else if (x + width > root.scrollLeft + root.clientWidth) {
      // Start the strip at a whole label when bringing a distant tab into view.
      const edge = x + width - root.clientWidth;
      let first = next;
      while (first.previousElementSibling instanceof HTMLElement && first.previousElementSibling.offsetLeft >= edge) {
        first = first.previousElementSibling;
      }
      root.scrollLeft = first.offsetLeft;
    }
    if (!last?.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dx = last.offsetLeft - x + (last.offsetWidth - width) / 2;
    next.animate([
      { transform: `translateX(${dx}px) scaleX(${last.offsetWidth / width}) skewX(-15deg)` },
      { transform: "skewX(-15deg)" },
    ], { pseudoElement: "::after", duration: 245, easing: "cubic-bezier(.2,.7,.25,1)" });
  }, [value]);
  return strip;
}
