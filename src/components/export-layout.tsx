"use client";

import { useState } from "react";
import type { ReportLayout } from "./export-file";
import { Popover } from "@base-ui/react/popover";
import { ChevronDown, Printer, RectangleHorizontal, RectangleVertical } from "lucide-react";

export function ExportLayout({ layout, onChange, onPrint, disabled, original = false }: {
  layout: ReportLayout;
  onChange: (value: ReportLayout) => void;
  onPrint: () => void;
  disabled: boolean;
  original?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const Orientation = layout === "landscape" ? RectangleHorizontal : RectangleVertical;
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="inline-flex items-center justify-center gap-1 rounded-full border bg-card px-2 text-xs font-semibold hover:text-primary" disabled={disabled}
        aria-label={`Export layout: ${original && layout === "portrait" ? "original" : layout}`} title="Choose the PNG and PDF layout or print">
        <Orientation size={15} aria-hidden />Layout<ChevronDown size={11} aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={5} collisionPadding={10} align="end" className="z-50">
          <Popover.Popup className="rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-lg">
            <Popover.Title className="px-3 py-2 type-eyebrow text-muted-foreground">PNG and PDF layout</Popover.Title>
            {(["landscape", "portrait"] as const).map(option => (
              <button key={option} type="button" aria-pressed={layout === option}
                onClick={() => { onChange(option); setOpen(false); }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 capitalize hover:bg-muted aria-pressed:bg-muted aria-pressed:text-primary">
                {option === "portrait" ? <RectangleVertical size={16} /> : <RectangleHorizontal size={16} />}
                {option === "portrait" && original ? "Original" : option}
              </button>
            ))}
            <button type="button" className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-muted"
              onClick={() => { setOpen(false); onPrint(); }}>
              <Printer size={16} />Print current view
            </button>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
