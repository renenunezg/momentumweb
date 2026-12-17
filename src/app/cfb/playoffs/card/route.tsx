import { bracketImage } from "./poster";

// The filled bracket as an image, rebuilt by the forecast publish webhook, like
// the playoff page.
export const dynamic = "force-static";
export const revalidate = 604800;

export function GET() {
  return bracketImage(false);
}
