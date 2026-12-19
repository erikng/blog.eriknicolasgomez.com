// Run in the head before paint. Share only the appearance preference across the two sites.
(() => {
  const root = document.documentElement;
  const site = ["eriknicolasgomez.com", "blog.eriknicolasgomez.com"].includes(
    location.hostname,
  );
  function restore() {
    try {
      root.dataset.theme = document.cookie
        .split("; ")
        .includes("eng_theme=light")
        ? "light"
        : "dark";
    } catch {
      root.dataset.theme = "dark";
    }
  }
  restore();
  window.addEventListener("pageshow", restore);
  document.addEventListener("click", (event) => {
    if (!event.target.closest("#theme")) return;
    const theme = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = theme;
    try {
      const domain = site ? "; Domain=eriknicolasgomez.com; Secure" : "";
      document.cookie =
        "eng_theme=" +
        theme +
        "; Path=/; Max-Age=31536000; SameSite=Lax" +
        domain;
    } catch {
      // The switch still works on this page when storage is blocked.
    }
  });
})();
