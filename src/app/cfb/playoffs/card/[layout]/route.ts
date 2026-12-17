import { bracketImage } from "../poster";

export const dynamic = "force-static";
export const revalidate = 604800;
export const generateStaticParams = () => [];

export async function GET(_request: Request, { params }: { params: Promise<{ layout: string }> }) {
  if ((await params).layout !== "landscape") return new Response("Not found", { status: 404 });
  return bracketImage(true);
}
