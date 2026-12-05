// /app/ (all languages), 18.11.2026: the "pick a paper" example, Copy, Yes → Approved, Replay, the card cascade
// (app-fx.css says what each is). The words for the buttons come from this script tag's data-*.
(function () {
  var me = document.currentScript;
  var w = function (k, d) { return (me && me.getAttribute("data-" + k)) || d; };
  var rm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var chips = [].slice.call(document.querySelectorAll(".px-demo [data-px]"));
  var scns = [].slice.call(document.querySelectorAll(".px-demo .px-scn"));
  var show = function (k) { scns.forEach(function (s) { s.hidden = s.getAttribute("data-px") !== k; }); };
  chips.forEach(function (b) {
    b.addEventListener("click", function () {
      chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var k = b.getAttribute("data-px");
      if (rm) { show(k); return; }
      scns.forEach(function (s) { s.classList.add("px-swap"); });
      setTimeout(function () { show(k); scns.forEach(function (s) { s.classList.remove("px-swap"); }); }, 200);
    });
  });
  [].slice.call(document.querySelectorAll(".px-demo .px-copy")).forEach(function (cp) {
    cp.hidden = false;
    cp.addEventListener("click", function () {
      var t = cp.parentNode.querySelector("p").textContent.trim(), label = cp.textContent;
      var done = function () { cp.textContent = w("copied", "Copied!"); setTimeout(function () { cp.textContent = label; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done); else done();
    });
  });

  var ex = document.querySelector(".example");
  if (ex) {
    var ap = ex.querySelector(".px-approve"), yes = ap ? ap.textContent : "";
    if (ap) ap.addEventListener("click", function () {
      var on = ap.getAttribute("aria-pressed") !== "true";
      ap.setAttribute("aria-pressed", on ? "true" : "false");
      ap.textContent = on ? w("approved", "Approved ✓") : yes;
      ex.classList.toggle("px-glow", on);
    });
    var rp = ex.querySelector(".px-replay"), steps = [].slice.call(ex.querySelectorAll(".ex-you,.ex-agent,.ex-done"));
    if (rp) {
      if (rm) rp.hidden = true;
      else { rp.hidden = false; rp.addEventListener("click", function () {
        steps.forEach(function (s) { s.classList.add("px-wait"); });
        steps.forEach(function (s, i) { setTimeout(function () { s.classList.remove("px-wait"); }, (i + 1) * 700); });
      }); }
    }
  }

  var els = [].slice.call(document.querySelectorAll(".px-cascade>*"));
  if (!els.length || rm || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("px-js");
  els.forEach(function (e, i) { e.style.setProperty("--d", (i % 10) * 60 + "ms"); });
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("px-in"); io.unobserve(x.target); } });
  }, { threshold: 0.12 });
  els.forEach(function (e) { io.observe(e); });
})();
