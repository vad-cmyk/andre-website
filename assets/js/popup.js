(() => {
  "use strict";

  const overlay = document.querySelector("[data-popup-overlay]");
  if (!overlay) return;

  const panel = overlay.querySelector("[data-popup-panel]");
  const closeBtn = overlay.querySelector("[data-popup-close]");
  const SHOWN_KEY = "vd_popup_shown";
  const SUBMITTED_KEY = "vd_form_submitted";

  let lastFocused = null;

  function focusableEls() {
    return Array.from(
      panel.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
  }

  function trapTab(e) {
    if (e.key !== "Tab") return;
    const items = focusableEls();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function onKeydown(e) {
    if (e.key === "Escape") closePopup();
    else trapTab(e);
  }

  function openPopup() {
    lastFocused = document.activeElement;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    const items = focusableEls();
    (items[0] || panel).focus();
    document.addEventListener("keydown", onKeydown);
  }

  function closePopup() {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.removeEventListener("keydown", onKeydown);
    try { sessionStorage.setItem(SHOWN_KEY, "1"); } catch (_) {}
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  closeBtn.addEventListener("click", closePopup);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closePopup();
  });

  let alreadyShown = false;
  try {
    alreadyShown = sessionStorage.getItem(SHOWN_KEY) === "1" || sessionStorage.getItem(SUBMITTED_KEY) === "1";
  } catch (_) {}

  if (!alreadyShown) {
    setTimeout(() => {
      let submittedMeanwhile = false;
      try { submittedMeanwhile = sessionStorage.getItem(SUBMITTED_KEY) === "1"; } catch (_) {}
      if (!submittedMeanwhile) openPopup();
    }, 10000);
  }
})();
