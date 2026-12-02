(() => {
  "use strict";

  function t(key, fallback) {
    return window.vdI18n ? window.vdI18n.t(key, fallback) : fallback;
  }

  document.querySelectorAll("[data-contact-form]").forEach((form) => {
    const fields = form.querySelector("[data-form-fields]");
    const successEl = form.querySelector("[data-form-success]");
    const errorEl = form.querySelector("[data-form-error]");
    const submitBtn = form.querySelector("[data-submit-btn]");
    const submitLabel = form.querySelector("[data-submit-label]");
    const originalSubmitText = submitLabel ? submitLabel.textContent : "";

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!form.reportValidity()) return;

      errorEl.classList.remove("is-visible");
      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = t("form.sending", "Sending…");

      const data = Object.fromEntries(new FormData(form).entries());

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Request failed (${res.status})`);
        }

        fields.style.display = "none";
        successEl.classList.add("is-visible");
        try { sessionStorage.setItem("vd_form_submitted", "1"); } catch (_) {}
      } catch (err) {
        errorEl.classList.add("is-visible");
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = originalSubmitText;
      }
    });
  });
})();
