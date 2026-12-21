/* Nile & North — shared site behaviour. No dependencies, works from file:// */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;

  /* ---- mobile drawer -------------------------------------------------- */
  var burger = doc.querySelector("[data-burger]");
  var drawer = doc.querySelector("[data-drawer]");
  var scrim = doc.querySelector("[data-scrim]");
  var closeBtn = doc.querySelector("[data-drawer-close]");
  var lastFocus = null;

  function focusables() {
    if (!drawer) return [];
    return Array.prototype.slice.call(
      drawer.querySelectorAll('a[href], button:not([disabled]), input, select, textarea')
    );
  }

  function openDrawer() {
    if (!drawer) return;
    lastFocus = doc.activeElement;
    root.classList.add("nav-open");
    doc.body.classList.add("nav-open");
    if (burger) burger.setAttribute("aria-expanded", "true");
    drawer.removeAttribute("aria-hidden");
    var f = focusables();
    if (f.length) f[0].focus();
  }

  function closeDrawer() {
    if (!drawer) return;
    root.classList.remove("nav-open");
    doc.body.classList.remove("nav-open");
    if (burger) burger.setAttribute("aria-expanded", "false");
    drawer.setAttribute("aria-hidden", "true");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (burger) burger.addEventListener("click", function () {
    if (root.classList.contains("nav-open")) closeDrawer(); else openDrawer();
  });
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (scrim) scrim.addEventListener("click", closeDrawer);
  if (drawer) {
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeDrawer();
    });
  }
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("nav-open")) closeDrawer();
    if (e.key === "Tab" && root.classList.contains("nav-open")) {
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var mq = window.matchMedia("(min-width: 941px)");
  var onWide = function (e) { if (e.matches && root.classList.contains("nav-open")) closeDrawer(); };
  if (mq.addEventListener) mq.addEventListener("change", onWide);

  /* ---- sticky header state ------------------------------------------- */
  var header = doc.querySelector("[data-header]");
  if (header) {
    var setStuck = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    setStuck();
    window.addEventListener("scroll", setStuck, { passive: true });
  }

  /* ---- scroll reveal -------------------------------------------------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  /* ---- opening hours: highlight today --------------------------------- */
  var hours = doc.querySelector("[data-hours]");
  if (hours) {
    var today = new Date().getDay(); // 0 Sun .. 6 Sat
    Array.prototype.forEach.call(hours.querySelectorAll("li[data-day]"), function (li) {
      if (Number(li.getAttribute("data-day")) === today) li.classList.add("is-today");
    });
  }

  /* ---- footer year ---------------------------------------------------- */
  Array.prototype.forEach.call(doc.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---- forms: validate, then show a clearly labelled demo result ------ */
  Array.prototype.forEach.call(doc.querySelectorAll("[data-demo-form]"), function (form) {
    form.setAttribute("novalidate", "novalidate");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      var firstBad = null;
      Array.prototype.forEach.call(form.querySelectorAll("[data-required]"), function (input) {
        var field = input.closest(".field") || input.parentElement;
        var value = (input.value || "").trim();
        var valid = value.length > 0;
        if (valid && input.type === "email") valid = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value);
        if (valid && input.type === "tel") valid = value.replace(/[^\d]/g, "").length >= 7;
        field.classList.toggle("is-invalid", !valid);
        if (!valid) {
          ok = false;
          if (!firstBad) firstBad = input;
        }
      });
      if (!ok) {
        if (firstBad) firstBad.focus();
        return;
      }
      var status = form.querySelector("[data-form-status]");
      if (status) {
        status.classList.add("is-visible");
        status.setAttribute("role", "status");
        status.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      form.reset();
    });

    Array.prototype.forEach.call(form.querySelectorAll("[data-required]"), function (input) {
      input.addEventListener("input", function () {
        var field = input.closest(".field");
        if (field && field.classList.contains("is-invalid")) field.classList.remove("is-invalid");
      });
    });
  });
})();
