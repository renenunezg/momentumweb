"use client";

import { useState, type MouseEvent } from "react";
import { Download, LoaderCircle, Share2 } from "lucide-react";
import { ExportLayout } from "./export-layout";
import { downloadGraphic, type ReportLayout } from "./export-file";
import { cn } from "@/lib/utils";

// A touch device that can hand a file to its share sheet. Read on the tap, so
// the server and the first client render agree.
function sharesFiles(): boolean {
  if (!window.matchMedia("(pointer: coarse)").matches) return false;
  try {
    return navigator.canShare?.({ files: [new File([], "card.png", { type: "image/png" })] }) ?? false;
  } catch {
    return false;
  }
}

// The image fetched for one href, and whether a tap is still loading it or the
// share sheet is waiting on a second tap.
type Shared = { href: string; file: File | null; phase: "idle" | "loading" | "ready" };

// Saves the page's post-sized PNG (share-poster) under a name that says what
// it shows. A plain anchor: next/link would prefetch the image. On a phone a
// download lands in the files app, out of a post's photo picker, so there the
// tap opens the share sheet with the image instead: save to photos or post it.
export function DownloadCardLink({
  href: original,
  landscapeHref,
  filename: originalName,
  label = "Download PNG",
  compact = false,
  className,
}: {
  href: string;
  landscapeHref?: string;
  filename: string;
  label?: string;
  // Icon only on phones, where the link shares a row with the view tabs.
  compact?: boolean;
  className?: string;
}) {
  const [layout, setLayout] = useState<ReportLayout>("portrait");
  const wide = layout === "landscape" ? landscapeHref : undefined;
  const href = wide ?? original;
  const filename = wide ? originalName.replace(/\.png$/, "-landscape.png") : originalName;
  const [shared, setShared] = useState<Shared | null>(null);
  // The href follows the view, position or unit on screen; an image fetched
  // for another one is not this link's.
  const current = shared?.href === href ? shared : null;
  const phase = current?.phase ?? "idle";

  async function share(event: MouseEvent<HTMLAnchorElement>) {
    if (!sharesFiles()) return;
    event.preventDefault();
    if (phase === "loading") return;
    let file = current?.file ?? null;
    try {
      if (!file) {
        setShared({ href, file: null, phase: "loading" });
        const response = await fetch(href);
        if (!response.ok) throw new Error(`Card image returned ${response.status}`);
        file = new File([await response.blob()], filename, { type: "image/png" });
      }
      await navigator.share({ files: [file] });
      setShared({ href, file, phase: "idle" });
    } catch (error) {
      const reason = error instanceof DOMException ? error.name : null;
      if (reason === "AbortError") {
        // The sheet was dismissed.
        setShared({ href, file, phase: "idle" });
      } else if (reason === "NotAllowedError" && file) {
        // The browser lets a tap open the sheet only briefly, and the image
        // took longer to load. It is in hand now, so the next tap shares it.
        setShared({ href, file, phase: "ready" });
      } else {
        setShared(null);
        window.location.assign(href);
      }
    }
  }

  const [printing, setPrinting] = useState(false);
  async function downloadPdf() {
    setPrinting(true);
    try {
      let image: Blob | null = current?.file ?? null;
      if (!image) {
        const response = await fetch(href);
        if (!response.ok) throw Error("Card unavailable");
        image = await response.blob();
      }
      await downloadGraphic(image, filename.replace(/\.png$/, ""), "pdf");
    } catch {
      await printCard();
    } finally {
      setPrinting(false);
    }
  }

  async function printCard() {
    const frame = document.createElement("iframe");
    frame.title = "Print " + filename;
    frame.style.cssText = "position:fixed;width:1px;height:1px;right:0;bottom:0;border:0;opacity:0";
    document.body.append(frame);
    setPrinting(true);
    try {
      const win = frame.contentWindow;
      if (!win) throw Error("Print frame unavailable");
      const doc = win.document;
      const style = doc.createElement("style");
      const image = doc.createElement("img");
      doc.body.append(image);
      image.src = href;
      await image.decode();
      const orientation = image.naturalWidth > image.naturalHeight ? "landscape" : "portrait";
      style.textContent = `@page { size: ${orientation}; margin: 0; } body { margin:0; } img { display:block; width:100%; height:99vh; object-fit:contain; }`;
      doc.head.append(style);
      win.addEventListener("afterprint", () => frame.remove(), { once: true });
      win.print();
    } catch {
      frame.remove();
      window.location.assign(href);
    } finally {
      setPrinting(false);
    }
  }

  const Icon = phase === "loading" ? LoaderCircle : phase === "ready" ? Share2 : Download;
  return (
    <span className="poster-actions inline-flex min-w-0 items-stretch justify-center gap-1">
      {landscapeHref && <ExportLayout original layout={layout} onChange={setLayout}
        disabled={printing || phase === "loading"} onPrint={printCard} />}
      <a
        href={href}
        download={filename}
        rel="nofollow"
        onClick={share}
        aria-busy={phase === "loading"}
        className={cn(
          "inline-flex flex-1 items-center justify-center gap-2 rounded-full whitespace-nowrap border bg-card px-3 py-1.5 type-label font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        <Icon aria-hidden="true" className={cn("h-4 w-4", phase === "loading" && "animate-spin")} />
        <span className={cn(compact && "max-sm:sr-only")}>{phase === "ready" ? "Tap to share" : label}</span>
      </a>
      <button type="button" disabled={printing} onClick={downloadPdf}
        aria-label={`Download ${filename.replace(/\.png$/, "")} PDF`}
        className="rounded-full border bg-card px-2.5 text-xs font-semibold hover:text-primary print:hidden">
        {printing ? "…" : "PDF"}
      </button>
    </span>
  );
}
