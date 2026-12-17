"use client";

import type { Report } from "./save-report";
import { PngDownload } from "./download-card-link";

export function ReportTools({ title, data }: { title: string; data: Report }) {
  return (
    <PngDownload
      key={JSON.stringify([title, data])}
      filename={`Momentum-${title.replace(/[^a-z0-9]+/gi, "-")}.png`}
      label={`Download ${title} PNG`}
      render={async button => {
        const report = button.closest<HTMLElement>("[data-report]");
        if (!report) throw new Error("Missing report");
        const { renderReport } = await import("./save-report");
        return renderReport(report, title, data);
      }}
    />
  );
}
