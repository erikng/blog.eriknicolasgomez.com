const search = document.querySelector(".search input");
const entries = [...document.querySelectorAll(".entry")];
const list = document.querySelector(".list");
const series = document.querySelector(".top button");
const back = document.querySelector(".mobile");
const mobile = matchMedia("(max-width:850px)");
const current = list.querySelector("[aria-current]");
function filter() {
  const query = search.value.trim().toLowerCase();
  const custom = query === "custom dep";
  const params = new URLSearchParams();
  if (query) params.set("q", search.value);
  const suffix = query ? "?" + params : "";
  let count = 0;
  for (const entry of entries) {
    entry.hidden = !(entry.textContent + " " + entry.dataset.tags)
      .toLowerCase()
      .includes(query);
    if (!entry.hidden) count++;
    entry.search = suffix;
  }
  if (list.classList.contains("series") !== custom) {
    for (const entry of custom ? [...entries].reverse() : entries)
      list.insertBefore(entry, list.querySelector(".empty"));
    list.classList.toggle("series", custom);
  }
  back.href = "/" + suffix;
  document.querySelector(".empty").hidden = count !== 0;
  document.querySelector("output").textContent =
    count + " post" + (count === 1 ? "" : "s");
  series.textContent = query ? "Clear" : "Custom DEP";
}
function edit() {
  filter();
  list.scrollTop = 0;
  history.replaceState(
    null,
    "",
    location.pathname + back.search + location.hash,
  );
}
search.value = new URLSearchParams(location.search).get("q") || "";
search.oninput = edit;
series.onclick = () => {
  search.value = search.value ? "" : "Custom DEP";
  edit();
};
document.querySelector(".empty button").onclick = () => {
  search.value = "";
  edit();
  search.focus();
};
filter();
if (!mobile.matches && current && !current.hidden) {
  list.scrollTop = Math.max(
    0,
    current.offsetTop - list.offsetTop - list.clientHeight / 3,
  );
}
const comments = document.querySelector("[data-identifier]");
if (comments)
  comments.onclick = () => {
    comments.disabled = true;
    const canonical = document.querySelector('link[rel="canonical"]').href;
    window.disqus_config = function () {
      this.page.identifier = comments.dataset.identifier;
      this.page.url = canonical;
    };
    const script = document.createElement("script");
    script.src = "https://blog-eriknicolasgomez-com.disqus.com/embed.js";
    script.onerror = () => {
      comments.disabled = false;
      comments.textContent = "Retry loading Disqus comments";
    };
    document.head.append(script);
  };
