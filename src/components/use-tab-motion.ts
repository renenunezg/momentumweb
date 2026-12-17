"use client";

import { useLayoutEffect, useRef } from "react";

// Leave room for the edge controls without scrolling the whole document.
function revealTab(root: HTMLElement, tab: HTMLElement) {
  if (root.scrollWidth <= root.clientWidth) return;
  const inset = parseFloat(getComputedStyle(root).scrollPaddingLeft) || 0;
  const start = tab.offsetLeft;
  const end = start + tab.offsetWidth;
  if (root.scrollLeft > 0 && start < root.scrollLeft + inset) {
    root.scrollLeft = start - inset;
  } else if (end > root.scrollLeft + root.clientWidth - inset) {
    // Bring as many complete labels along as will fit beside the selection.
    const edge = end - root.clientWidth + 2 * inset;
    let first = tab;
    while (first.previousElementSibling instanceof HTMLElement && first.previousElementSibling.offsetLeft >= edge) {
      first = first.previousElementSibling;
    }
    root.scrollLeft = first.offsetLeft - inset;
  }
}

// Store the active dimensions before its padding and marker move to the next tab.
export function useTabMotion<T extends HTMLElement>(value: string | null) {
  const strip = useRef<T>(null);
  const previous = useRef<{ item: HTMLElement; x: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const root = strip.current;
    const next = root?.querySelector<HTMLElement>('[aria-current], [aria-selected="true"], [aria-pressed="true"]');
    const last = previous.current;
    if (!root || !next || !root.classList.contains("motion-tabs")) {
      previous.current = null;
      return;
    }
    const { offsetLeft: x, offsetWidth: width } = next;
    previous.current = { item: next, x, width };
    if (!width) return;
    revealTab(root, next);
    if (last?.item === next) return;
    if (!last?.item.isConnected || !last.width || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Engines without pseudo-element animation support would move the label too.
    if (typeof KeyframeEffect === "undefined" || !("pseudoElement" in KeyframeEffect.prototype)) return;
    const dx = last.x - x + (last.width - width) / 2;
    next.animate([
      { translate: `${dx}px 0`, scale: `${last.width / width} 1` },
      { translate: "0 0", scale: "1 1" },
    ], { pseudoElement: "::after", duration: 245, easing: "cubic-bezier(.2,.7,.25,1)" });
  }, [value]);
  useLayoutEffect(() => {
    const root = strip.current;
    if (!root?.classList.contains("section-tabs")) return;
    // Reveal the selection when a full row first becomes scrollable. Re-centering
    // on every resize would interrupt a swipe when a scrollbar appears.
    let fits = root.scrollWidth <= root.clientWidth;
    const observer = new ResizeObserver(() => {
      const nowFits = root.scrollWidth <= root.clientWidth;
      const tab = previous.current?.item;
      if (fits && !nowFits && tab && root.clientWidth >= tab.offsetWidth) revealTab(root, tab);
      fits = nowFits;
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  return strip;
}
