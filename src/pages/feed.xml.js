import { posts } from "../posts.js";
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function GET({ site }) {
  const entries = posts
    .slice(0, 10)
    .map((p) => {
      const url = new URL(p.url, site);
      // Existing subscribers know the old HTTP permalink as the GUID.
      const guid = url.href.replace("https:", "http:");
      const html = p.html.replace(/(src|href)="\/(?!\/)/g, '$1="' + site.href);
      return (
        "<item><title>" +
        esc(p.title) +
        "</title><link>" +
        url +
        '</link><guid isPermaLink="true">' +
        guid +
        "</guid><pubDate>" +
        p.date.toUTCString() +
        "</pubDate><description>" +
        esc(html) +
        "</description>" +
        p.tags.map((tag) => "<category>" + esc(tag) + "</category>").join("") +
        "</item>"
      );
    })
    .join("\n");
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>One More Admin - Erik Gomez</title><link>' +
      site +
      "</link><description>Notes on managing Macs and open source.</description>" +
      entries +
      "</channel></rss>",
    { headers: { "Content-Type": "application/rss+xml" } },
  );
}
