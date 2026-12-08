import { getOrigin } from "@/lib/origin";

/** Public pages may be indexed; the signed-in app and the API may not. */
export async function GET() {
  const origin = await getOrigin();
  const body = `User-agent: *
Allow: /
Disallow: /leagues
Disallow: /profile
Disallow: /join/
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
