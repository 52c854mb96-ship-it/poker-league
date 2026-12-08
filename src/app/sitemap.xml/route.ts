import { GUIDES, TOOLS } from "@/lib/content";
import { getOrigin } from "@/lib/origin";

const STATIC = ["/", "/guides", "/tools", "/about", "/responsible-play", "/terms", "/privacy", "/cookies"];

/** Lists the public pages for search engines. Signed-in pages are left out. */
export async function GET() {
  const origin = await getOrigin();
  const urls = [
    ...STATIC.map((path) => ({ path, updated: undefined as string | undefined })),
    ...[...GUIDES, ...TOOLS].map((entry) => ({ path: entry.href, updated: entry.updated })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) =>
      `  <url><loc>${origin}${url.path === "/" ? "" : url.path}</loc>${
        url.updated ? `<lastmod>${url.updated}</lastmod>` : ""
      }</url>`,
  )
  .join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
