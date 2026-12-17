"use client";

import { useState, type MouseEvent } from "react";
import { Download, LoaderCircle, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

type PngProps = {
  filename: string;
  label?: string;
};
type PngSource =
  | { href: string; render?: never }
  | { href?: never; render: (button: HTMLElement) => Promise<Blob> };

function mobileShareAvailable() {
  return typeof navigator.share === "function" && typeof navigator.canShare === "function"
    && (navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches);
}

function saveFile(file: File) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

async function fetchCard(href: string) {
  const response = await fetch(href);
  if (!response.ok) throw new Error(`Card image returned ${response.status}`);
  return response.blob();
}

// Key each export by the selected view so a second tap never shares an old image.
export function DownloadCardLink(props: PngProps & { href: string }) {
  return <PngDownload key={props.href} {...props} />;
}

export function PngDownload({ href, render, filename, label = "Download PNG" }: PngProps & PngSource) {
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);

  async function download(event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) {
    const share = mobileShareAvailable();
    // Keep the original link and native download on desktop and without JS.
    if (href && !share) return;
    event.preventDefault();
    if (busy) return;
    const button = event.currentTarget;
    setBusy(true);
    setFailed(false);
    try {
      let file = ready;
      if (!file) {
        const blob = render ? await render(button) : await fetchCard(href);
        if (!button.isConnected) return;
        if (!blob.size || blob.type !== "image/png") throw new Error("Invalid PNG");
        file = new File([blob], filename, { type: "image/png" });
      }
      setReady(null);
      if (share) {
        try {
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file] });
            return;
          }
        } catch (error) {
          const reason = error instanceof DOMException || error instanceof Error ? error.name : null;
          if (reason === "AbortError") return;
          // iOS can expire the tap while a cold image loads. On the next tap
          // call share synchronously, without repeating the fetch or render.
          if (reason === "NotAllowedError" && !ready) {
            setReady(file);
            return;
          }
        }
      }
      saveFile(file);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const Icon = busy ? LoaderCircle : ready ? Share2 : Download;
  const name = ready ? "Tap to share" : label;
  const props = {
    onClick: download,
    "aria-busy": busy,
    "aria-label": name,
    title: name,
    className: "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  };
  const icon = <Icon aria-hidden="true" className={cn("size-4", busy && "animate-spin")} />;
  return (
    <span className="poster-actions relative inline-flex shrink-0 items-center print:hidden">
      {href ? (
        <a {...props} href={href} download={filename} rel="nofollow">{icon}</a>
      ) : (
        <button {...props} type="button" disabled={busy}>{icon}</button>
      )}
      {(ready || failed) && (
        <span role="status" className="absolute right-0 top-full z-10 whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-xs font-semibold text-popover-foreground shadow-sm">
          {ready ? "Tap to share" : "PNG unavailable. Try again."}
        </span>
      )}
    </span>
  );
}
