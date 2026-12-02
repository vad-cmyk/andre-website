(() => {
  "use strict";

  const REGION_KEY = "vd_region";
  const REGION_LANG_DEFAULT = { uk: "en", portugal: "pt", usa: "en" };

  function currentPageRegion() {
    const file = location.pathname.split("/").pop();
    if (file === "uk.html") return "uk";
    if (file === "portugal.html") return "portugal";
    if (file === "usa.html") return "usa";
    return null;
  }

  /* ---------- region switcher ---------- */
  const regionLinks = document.querySelectorAll("[data-region]");
  const activeRegion = currentPageRegion() || localStorage.getItem(REGION_KEY);

  regionLinks.forEach((link) => {
    const region = link.getAttribute("data-region");
    link.classList.toggle("is-active", region === activeRegion);
    if (currentPageRegion()) link.setAttribute("aria-current", region === activeRegion ? "page" : "false");

    link.addEventListener("click", () => {
      localStorage.setItem(REGION_KEY, region);
      // Smart language default on first-ever region pick, unless the
      // visitor has already manually chosen a language themselves.
      if (window.vdI18n && !window.vdI18n.wasManuallySet()) {
        localStorage.setItem("vd_lang", REGION_LANG_DEFAULT[region] || "en");
      }
      // Let the anchor's default navigation proceed normally.
    });
  });

  /* ---------- language switcher ---------- */
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const locale = btn.getAttribute("data-lang");
      if (window.vdI18n) window.vdI18n.applyLocale(locale, { manual: true });
    });
  });
})();
