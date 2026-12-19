import { posts } from "../posts.js";
export function GET({ site }) {
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      ["/", "/tags/", ...posts.map((p) => p.url)]
        .map((path) => "<url><loc>" + new URL(path, site) + "</loc></url>")
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
}
