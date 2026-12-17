"use client";

import type { Report } from "./save-report";
import type { ExportFormat, ReportLayout } from "./export-file";
import { useRef, useState } from "react";
import { ExportLayout } from "./export-layout";

export function ReportTools({ title, data }: { title: string; data: Report }) {
  const [layout, setLayout] = useState<ReportLayout>("landscape");
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const [failed, setFailed] = useState(false);
  const toolbar = useRef<HTMLDivElement>(null);

  async function save(button: HTMLButtonElement, format: ExportFormat) {
    const report = button.closest<HTMLElement>("[data-report]");
    if (!report) return;
    setBusy(format);
    setFailed(false);
    try {
      const { saveReport } = await import("./save-report");
      await saveReport(report, title, data, layout, format);
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div ref={toolbar} className="report-tools flex flex-wrap items-center gap-1 text-xs font-semibold print:hidden">
      {failed && <span role="alert">Download failed. Try printing instead.</span>}
      <ExportLayout layout={layout} onChange={setLayout} disabled={!!busy} onPrint={() => {
        const report = toolbar.current?.closest<HTMLElement>("[data-report]");
        if (!report) return;
        report.dataset.printing = "";
        window.addEventListener("afterprint", () => { delete report.dataset.printing; }, { once: true });
        requestAnimationFrame(() => window.print());
      }} />
      {(["png", "pdf"] as const).map(format => (
        <button key={format} type="button" disabled={!!busy}
          aria-label={`Download ${title} ${format.toUpperCase()}`}
          onClick={event => save(event.currentTarget, format)}>
          {busy === format ? "Saving…" : format.toUpperCase() + " ↓"}
        </button>
      ))}
    </div>
  );
}
