(() => {
  "use strict";

  const STORAGE_KEY = "vd_lang";
  const STORAGE_MANUAL_KEY = "vd_lang_manual";
  const PORTUGAL_PAGES = ["portugal.html"];

  const dictCache = {};
  let currentLocale = null;

  function pageFile() {
    const path = location.pathname.split("/").pop();
    return path === "" ? "index.html" : path;
  }

  function defaultLocale() {
    return PORTUGAL_PAGES.includes(pageFile()) ? "pt" : "en";
  }

  function getLocale() {
    return localStorage.getItem(STORAGE_KEY) || defaultLocale();
  }

  function wasManuallySet() {
    return localStorage.getItem(STORAGE_MANUAL_KEY) === "1";
  }

  async function loadDict(locale) {
    if (dictCache[locale]) return dictCache[locale];
    try {
      const res = await fetch(`assets/i18n/${locale}.json`);
      const data = await res.json();
      dictCache[locale] = data;
      return data;
    } catch (e) {
      console.error("i18n: failed to load dictionary", locale, e);
      return {};
    }
  }

  function lookup(dict, keyPath) {
    return keyPath.split(".").reduce((obj, key) => (obj && obj[key] !== undefined ? obj[key] : undefined), dict);
  }

  async function applyLocale(locale, { manual = false } = {}) {
    const dict = await loadDict(locale);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = lookup(dict, el.getAttribute("data-i18n"));
      if (value !== undefined) el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const value = lookup(dict, el.getAttribute("data-i18n-placeholder"));
      if (value !== undefined) el.setAttribute("placeholder", value);
    });

    document.documentElement.lang = locale === "pt" ? "pt-PT" : "en";
    localStorage.setItem(STORAGE_KEY, locale);
    if (manual) localStorage.setItem(STORAGE_MANUAL_KEY, "1");
    currentLocale = locale;

    document.querySelectorAll("[data-lang]").forEach((btn) => {
      const isActive = btn.getAttribute("data-lang") === locale;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    document.dispatchEvent(new CustomEvent("vd:localechange", { detail: { locale } }));
  }

  function t(keyPath, fallback) {
    const dict = dictCache[currentLocale] || {};
    const value = lookup(dict, keyPath);
    return value !== undefined ? value : fallback;
  }

  window.vdI18n = { applyLocale, getLocale, wasManuallySet, defaultLocale, t };

  applyLocale(getLocale());
})();
