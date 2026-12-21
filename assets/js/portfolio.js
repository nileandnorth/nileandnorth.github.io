/* Nile & North — studio site behaviour */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;

  var nav = doc.querySelector("[data-nav]");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("is-stuck", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var burger = doc.querySelector("[data-burger]");
  var sheet = doc.querySelector("[data-sheet]");
  var closeBtn = doc.querySelector("[data-sheet-close]");
  var lastFocus = null;

  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    doc.body.classList.toggle("menu-open", open);
    if (burger) burger.setAttribute("aria-expanded", String(open));
    if (sheet) sheet.setAttribute("aria-hidden", String(!open));
    if (open) {
      lastFocus = doc.activeElement;
      var f = sheet && sheet.querySelector("a,button");
      if (f) f.focus();
    } else if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }
  if (burger) burger.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
  if (sheet) sheet.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("menu-open")) setMenu(false);
  });

  var items = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if (items.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  Array.prototype.forEach.call(doc.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  var form = doc.querySelector("[data-contact-form]");
  if (form) {
    form.setAttribute("novalidate", "novalidate");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, firstBad = null;
      Array.prototype.forEach.call(form.querySelectorAll("[data-required]"), function (input) {
        var field = input.closest(".field");
        var val = (input.value || "").trim();
        var valid = val.length > 1;
        if (valid && input.type === "email") valid = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(val);
        field.classList.toggle("is-invalid", !valid);
        if (!valid) { ok = false; if (!firstBad) firstBad = input; }
      });
      if (!ok) { if (firstBad) firstBad.focus(); return; }
      var status = form.querySelector("[data-status]");
      var btn = form.querySelector('button[type="submit"]');
      var thanks = status ? status.innerHTML : "";
      function show(text) {
        if (!status) return;
        status.innerHTML = text;
        status.classList.add("is-visible");
        status.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      function fail() {
        show("<b>The form could not send.</b> Please try again in a moment.");
        if (btn) btn.disabled = false;
      }
      if (typeof window.fetch !== "function" || !form.action) {
        show("<b>Thanks — your brief is on its way.</b> You will get a reply within one working day.");
        return;
      }
      if (btn) btn.disabled = true;
      window.fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      }).then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, data: data }; });
      }).then(function (r) {
        if (btn) btn.disabled = false;
        if (!r.ok) { fail(); return; }
        show(thanks || "<b>Thanks — your brief is on its way.</b>");
        form.reset();
      }).catch(fail);
    });
    Array.prototype.forEach.call(form.querySelectorAll("[data-required]"), function (input) {
      input.addEventListener("input", function () {
        var f = input.closest(".field");
        if (f && f.classList.contains("is-invalid")) f.classList.remove("is-invalid");
      });
    });
  }
})();
