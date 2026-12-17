export type ExportFormat = "png" | "pdf";
export type ReportLayout = "landscape" | "portrait";

export async function downloadGraphic(png: Blob, name: string, format: ExportFormat) {
  let file = png;
  if (format === "pdf") {
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    pdf.setTitle(name);
    const image = await pdf.embedPng(await png.arrayBuffer());
    const { width, height } = image.scale(864 / Math.max(image.width, image.height));
    const page = pdf.addPage([width, height]);
    page.drawImage(image, { width, height, x: 0, y: 0 });
    file = new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" });
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name + "." + format;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
