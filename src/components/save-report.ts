import { downloadGraphic, type ExportFormat, type ReportLayout } from "./export-file";
import type { SystemComparison } from "@/lib/home-research.server";
import { formatPct, formatSigned } from "@/lib/utils";

export type Report = {
  context: string;
  note: string;
} & (
  | {
      kind: "study";
      rows: SystemComparison[];
      ticks: number[];
    }
  | {
      kind: "chart";
      metrics: [string, string][];
    }
  | {
      kind: "comparison";
      values: { label: string; sides: { value: string; percentile?: number }[] }[];
    }
  | {
      kind: "game";
      score?: { label: string; away: string; home: string; values: string };
      lines: {
        label: string;
        detail: string;
        win: number | null;
        push: number | null;
        metrics?: [string, string][];
      }[];
    }
);

// Rasterize SVG artwork only. Text outside the plot is set independently in
// Barlow, so a phone capture and a desktop capture use the same type sizes.
async function drawVector(
  ctx: CanvasRenderingContext2D,
  svg: SVGSVGElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", String(w * 2));
  copy.setAttribute("height", String(h * 2));
  copy.setAttribute("color", ctx.fillStyle.toString());
  copy.removeAttribute("class");
  copy.removeAttribute("style");
  copy.querySelectorAll(".recharts-tooltip-cursor,.recharts-active-dot").forEach((node) => node.remove());
  copy.querySelectorAll("text").forEach((t) => t.setAttribute("font-family", "sans-serif"));
  const image = new Image();
  image.src =
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  await image.decode();
  ctx.drawImage(image, x, y, w, h);
}

function reportSurface(
  ctx: CanvasRenderingContext2D,
  container: HTMLElement,
  portrait: boolean,
  extra: number,
) {
  const theme = getComputedStyle(container);
  const token = (name: string) => theme.getPropertyValue("--" + name).trim();
  const ink = token("foreground"),
    muted = token("muted-foreground"),
    accent = token("primary");
  const text = (
    label: string,
    x: number,
    y: number,
    size: number,
    width: number,
    color = ink,
    weight = 600,
  ) => {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${token("font-barlow")}, sans-serif`;
    ctx.fillText(label, x, y, width);
  };
  const panel = (x: number, y: number, w: number, h: number, radius: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  };
  return { ctx, portrait, extra, token, ink, muted, accent, text, panel };
}

type ReportSurface = ReturnType<typeof reportSurface>;

function drawStudy(surface: ReportSurface, data: Extract<Report, { kind: "study" }>) {
  const { ctx, muted, accent, panel, text, token, extra } = surface;
  const { rows, ticks } = data;
  const x = (value: number) => 308 + (520 * (value - ticks[0])) / (ticks[ticks.length - 1] - ticks[0]);
  const square = (cx: number, cy: number) => {
    ctx.strokeStyle = muted;
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 8, cy - 8, 16, 16);
  };
  const dot = (cx: number, cy: number) => panel(cx - 11, cy - 11, 22, 22, 11, accent);
  dot(101, 257);
  text("Grade", 128, 265, 24, 135);
  square(268, 257);
  text("Projection system", 295, 265, 24, 270);
  ctx.textAlign = "center";
  for (const tick of ticks) {
    panel(x(tick) - 1, 309, 2, 345 + extra, 1, token("border"));
    text(tick.toFixed(2), x(tick), 698 + extra, 22, 90, muted);
  }
  ctx.textAlign = "right";
  text("Difference", 1106, 255, 24, 206);
  text("95% interval", 1106, 284, 21, 206, muted);
  rows.forEach((r, i) => {
    const y = 309 + ((345 + extra) * (i + 0.5)) / rows.length;
    const a = x(r.benchmark),
      b = x(r.grade);
    ctx.textAlign = "left";
    text(r.system, 90, y + 10, 31, 182);
    panel(Math.min(a, b), y - 3, Math.abs(a - b), 6, 3, token("rule-strong"));
    panel(a - 8, y - 8, 16, 16, 0, token("card"));
    square(a, y);
    dot(b, y);
    ctx.textAlign = "right";
    text(formatSigned(r.diff, 2), 1106, y - 2, 32, 206);
    text(r.ci.map((v) => formatSigned(v, 2)).join(" to "), 1106, y + 30, 22, 206, muted);
  });
  ctx.textAlign = "left";
}

async function drawChart(
  surface: ReportSurface,
  data: Extract<Report, { kind: "chart" }>,
  container: HTMLElement,
) {
  const { ctx, muted, accent, ink, panel, text, token, portrait } = surface;
  const plot = container.querySelector<SVGSVGElement>("svg.recharts-surface");
  if (!plot) throw Error("Plot is not ready");
  const narrow = !portrait && plot.viewBox.baseVal.width < plot.viewBox.baseVal.height * 1.85;
  data.metrics.forEach(([label, value], i) => {
    const x = narrow ? 92 : 92 + i * (1020 / data.metrics.length);
    const y = narrow ? 50 + i * 148 : 0;
    text(label, x, y + 249, 22, 300, muted);
    text(value, x, y + 304, 45, 300, i === 0 ? accent : ink);
  });
  if (portrait) {
    panel(90, 349, 1020, 2, 1, token("border"));
    await drawVector(ctx, plot, 80, 390, 1040, 700);
  } else if (narrow) {
    await drawVector(ctx, plot, 408, 234, 700, 490);
  } else {
    await drawVector(ctx, plot, 78, 338, 1044, 390);
  }
}

function drawComparison(surface: ReportSurface, data: Extract<Report, { kind: "comparison" }>) {
  const { ctx, accent, panel, text, token, extra, portrait } = surface;
  const stride = (510 + extra) / data.values.length;
  data.values.forEach(({ label, sides }, index) => {
    const y = 225 + stride * (index + 0.5);
    if (portrait && index) panel(90, y - stride / 2, 1020, 1, 0, token("border"));
    ctx.textAlign = "center";
    text(label, 600, y + 8, 24, 208);
    sides.forEach(({ value, percentile }, i) => {
      ctx.textAlign = i ? "right" : "left";
      text(value, i ? 1110 : 90, y + 8, 26, 106);
      const w = (percentile ?? 0) * 2.7;
      panel(i ? 720 : 210, y - 7, 270, 14, 7, token("muted"));
      panel(i ? 720 : 480 - w, y - 7, w, 14, 7, i ? token("chart-comparison") : accent);
    });
    ctx.textAlign = "left";
  });
}

function drawGame(surface: ReportSurface, data: Extract<Report, { kind: "game" }>) {
  const { ctx, muted, accent, panel, text, token, extra, portrait } = surface;
  const scoreOffset = portrait ? 70 : 0;
  if (data.score) {
    ctx.save();
    ctx.translate(0, scoreOffset);
    const { away, home, label, values } = data.score;
    ctx.textAlign = "center";
    text(label, 600, 250, 22, 330, muted);
    ctx.save();
    ctx.translate(600, 318);
    ctx.transform(1, 0, -0.12, 1, 0, 0);
    text(values, 0, 0, 64, 340);
    ctx.restore();
    [away, home].forEach((team, i) => {
      const x = i ? 937 : 263;
      text(i ? "Home" : "Away", x, 262, 22, 290, muted);
      text(team, x, 307, 32, 325);
    });
    ctx.textAlign = "left";
    for (let i = 0; i <= 80; i++) {
      const height = i % 5 === 0 ? 14 : 6;
      panel(92 + i * 12.7, 367 - height, 1.5, height, 0, token("border"));
    }
    ctx.restore();
  }
  const single = data.lines.length === 1;
  const start = data.score ? 390 + scoreOffset * 2 : single ? 320 + extra / 3 : 231;
  const stride = (749 + extra - start) / data.lines.length;
  data.lines.forEach(({ label, detail, win, push, metrics }, index) => {
    const y = start + index * stride;
    if (portrait && index) panel(92, y - 24, 1016, 1, 0, token("border"));
    text(label, 92, y + 30, portrait ? 40 : single ? 37 : 29, 1016);
    text(detail, 92, y + (portrait ? 82 : single ? 72 : 63), portrait ? 30 : 23, 1016, muted, 400);
    if (win == null || push == null) return;
    const track = y + (portrait ? (single ? 239 : 108) : single ? (metrics ? 164 : 200) : 84);
    if (single && metrics) {
      text("Pick wins   " + formatPct(win), 92, track - 22, 27, 315, accent);
      ctx.textAlign = "center";
      text("Push   " + formatPct(push), 600, track - 22, 27, 315, muted);
      ctx.textAlign = "right";
      text("Pick loses   " + formatPct(Math.max(0, 1 - win - push)), 1108, track - 22, 27, 315);
      ctx.textAlign = "left";
      metrics.forEach(([name, value], i) => {
        const x = 92 + 352 * i;
        if (i) panel(x - 30, track + (portrait ? 117 : 74), 2, 83, 1, token("border"));
        text(name, x, track + (portrait ? 140 : 96), portrait ? 28 : 23, 300, muted);
        text(value, x, track + (portrait ? 202 : 149), portrait ? 51 : 41, 300);
      });
    }
    const height = single ? 24 : 12;
    panel(92, track, 1016, height, 6, token("chart-comparison"));
    if (win > 0) panel(92, track, 1016 * win, height, 6, accent);
    if (push > 0) panel(92 + 1016 * win, track, 1016 * push, height, 0, token("muted"));
  });
}

export async function saveReport(
  container: HTMLElement,
  title: string,
  data: Report,
  layout: ReportLayout,
  format: ExportFormat,
) {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  const portrait = layout === "portrait";
  const pageHeight = portrait ? 1500 : 900;
  const top = portrait ? 300 : 197;
  const bottom = portrait ? 1260 : 763;
  canvas.width = 2400;
  canvas.height = pageHeight * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  ctx.scale(2, 2);
  const surface = reportSurface(ctx, container, portrait, bottom - top - 566);
  const { token, ink, muted, text, panel } = surface;
  panel(0, 0, 1200, pageHeight, 0, token("background"));
  ctx.fillStyle = ink;
  const mark = document.querySelector<SVGSVGElement>(".site-masthead svg[aria-label=momentum]");
  if (mark) await drawVector(ctx, mark, 50, 39, 246, 34);
  if (portrait) {
    text(data.context, 50, 145, 29, 1100, muted);
    text(title, 50, 244, 62, 1100);
  } else {
    text(data.context, 330, 66, 20, 815, muted);
    text(title, 50, 154, 52, 1100);
  }
  panel(50, top, 1100, bottom - top, 24, token("card"));
  ctx.save();
  ctx.translate(0, top - 197);
  switch (data.kind) {
    case "study":
      drawStudy(surface, data);
      break;
    case "chart":
      await drawChart(surface, data, container);
      break;
    case "comparison":
      drawComparison(surface, data);
      break;
    case "game":
      drawGame(surface, data);
      break;
  }
  ctx.restore();
  const noteSize = portrait ? 29 : 22;
  ctx.font = `400 ${noteSize}px ${token("font-barlow")}, sans-serif`;
  const lines = [""];
  for (const word of data.note.split(" ")) {
    const next = (lines[lines.length - 1] + " " + word).trim();
    if (ctx.measureText(next).width > 1100 && lines.length < (portrait ? 4 : 2)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  lines.forEach((line, i) =>
    text(line, 50, bottom + (portrait ? 52 : 39) + i * (noteSize + 6), noteSize, 1100, muted, 400),
  );
  text("renenunez.dev" + location.pathname, 50, pageHeight - 35, portrait ? 26 : 20, 1100, muted);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
  if (!blob) throw Error("Encoding failed");
  await downloadGraphic(blob, "Momentum-" + title.replace(/[^a-z0-9]+/gi, "-") + "-" + layout, format);
}
