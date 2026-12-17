"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

// Only update the controls when an edge is reached or left, not on every scroll frame.
export function useScrollEdges(strip: RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState({ before: false, after: false });
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const update = () => {
      const before = el.scrollLeft > 2;
      const after = el.scrollWidth - el.clientWidth - el.scrollLeft > 2;
      setEdges((previous) => previous.before === before && previous.after === after
        ? previous : { before, after });
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    // Loading the typeface can change the row's content width without resizing the viewport.
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [strip]);

  const fade = `linear-gradient(to right,
    ${edges.before ? "transparent" : "black"} var(--edge-clear, 0px),
    black var(--edge-fade, 2rem),
    black calc(100% - var(--edge-fade, 2rem)),
    ${edges.after ? "transparent" : "black"} calc(100% - var(--edge-clear, 0px)))`;
  const mask = edges.before || edges.after ? { maskImage: fade, WebkitMaskImage: fade } : undefined;

  function scroll(direction: -1 | 1) {
    const el = strip.current;
    if (!el) return;
    el.scrollBy({
      left: direction * el.clientWidth * .8,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  return { ...edges, mask, scroll };
}
