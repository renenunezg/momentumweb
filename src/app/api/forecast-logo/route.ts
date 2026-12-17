// The league CDNs allow CSS backgrounds but can block canvas exports.
// Only serve the two team-logo formats used on the forecast cards.
export async function GET(request: Request) {
  const src = new URL(request.url).searchParams.get("src") ?? "";
  if (!/^https:\/\/assets\.nhle\.com\/logos\/nhl\/svg\/[A-Z]{3}_(light|dark)\.svg$/.test(src) &&
      !/^https:\/\/www\.mlbstatic\.com\/team-logos\/team-cap-on-(light|dark)\/\d{3}\.svg$/.test(src)) {
    return new Response(null, { status: 400 });
  }
  try {
    const logo = await fetch(src, { redirect: "error", signal: AbortSignal.timeout(3000), next: { revalidate: 604800 } });
    if (!logo.ok || !logo.headers.get("content-type")?.startsWith("image/svg+xml")) {
      return new Response(null, { status: 404 });
    }
    return new Response(logo.body, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=86400, s-maxage=604800",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
