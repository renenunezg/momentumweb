import { bracketImage } from "./poster";

// The projected bracket as an image, rebuilt by the forecast publish webhook.
// The day matches the page, whose season turns over on the clock.
export const dynamic = "force-static";
export const revalidate = 86400;

export function GET() {
  return bracketImage(false);
}
