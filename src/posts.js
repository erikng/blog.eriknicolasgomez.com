import MarkdownIt from "markdown-it";
import { parse } from "yaml";
import hljs from "highlight.js";

// This collection is compiled only on the server. Keep filenames intact for
// historical links, including mixed case URLs and spaces in Disqus IDs.
const files = import.meta.glob("../_posts/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});
const md = new MarkdownIt({
  html: true,
  highlight(code, lang) {
    if (lang && hljs.getLanguage(lang))
      return hljs.highlight(code, { language: lang, ignoreIllegals: true })
        .value;
    return "";
  },
});
const emoji = {
  ballot_box_with_check: "☑️",
  cry: "😢",
  fire: "🔥",
  pray: "🙏",
  scream: "😱",
  smile: "😄",
  tada: "🎉",
  unamused: "😒",
};
md.renderer.rules.text = (tokens, i) =>
  md.utils
    .escapeHtml(tokens[i].content)
    .replace(/:([a-z_]+):/g, (match, key) =>
      Object.hasOwn(emoji, key) ? emoji[key] : match,
    );
const pretty = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});
function post(file, raw) {
  const parts = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!parts) throw new Error("Missing frontmatter: " + file);
  const meta = parse(parts[1]);
  if (meta.published === false || meta.draft) return [];
  const basename = file.split("/").pop().slice(0, -3);
  const day = basename.slice(0, 10);
  const id = "/" + day.replaceAll("-", "/") + "/" + basename.slice(11);
  const url = id.replaceAll(" ", "-") + "/";
  const date = new Date(
    (meta.date || day + " 00:00:00").replace(" ", "T") + "Z",
  );
  if (!Number.isFinite(+date)) throw new Error("Invalid date: " + file);
  const content = parts[2]
    .replace(
      /## Table Of Contents\s+\* Do not remove this line \(it will not be displayed\)\s+\{:toc\}/,
      "",
    )
    .replace('{:target="_blank"}', "");
  const tokens = md.parse(content, {});
  const headings = [],
    counts = new Map();
  // Kramdown removed punctuation before turning individual spaces into hyphens.
  for (const [i, t] of tokens.entries()) {
    if (t.type === "heading_open") {
      const title = tokens[i + 1].children
        .map((child) => child.content)
        .join("");
      const slug =
        title
          .toLowerCase()
          .replace(/[^a-z0-9 _-]/g, "")
          .replaceAll(" ", "-") || "section";
      const count = counts.get(slug) || 0;
      counts.set(slug, count + 1);
      const anchor = count ? slug + "-" + count : slug;
      t.attrSet("id", anchor);
      headings.push({ title, anchor });
    }
    if (t.type === "heading_open" || t.type === "heading_close")
      t.tag = "h" + Math.min(Number(t.tag.slice(1)) + 1, 6);
  }
  const html = md.renderer.render(tokens, md.options, {});
  return [
    {
      ...meta,
      id,
      url,
      date,
      day,
      formatted: pretty.format(date),
      headings,
      html,
    },
  ];
}
export const posts = Object.entries(files)
  .flatMap(([name, text]) => post(name, text))
  .sort((a, b) => b.date - a.date || b.url.localeCompare(a.url));
export const series = posts
  .filter((p) => p.url.includes("/Custom-DEP-Part-"))
  .reverse();
