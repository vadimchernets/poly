// www → apex (GSC canonical, Z-1046): until a Cloudflare 301 rule exists, move visitors and crawlers to the one canonical host.
if (location.hostname === "www.polyhelper.ai") { location.replace("https://polyhelper.ai" + location.pathname + location.search + location.hash); }
// Language menu: closes on Esc, on a tap or click outside, and when a language is chosen. Hero console plays its example. Blocks marked .reveal fade in when scrolled into view.
(function () {
  var menus = document.querySelectorAll(".langsel");
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    menus.forEach(function (m) {
      if (m.open) { m.open = false; m.querySelector("summary").focus(); }
    });
  });
  // pointerdown, not only click: on iPhone a tap on an empty spot sends no click to the page.
  var outside = function (e) {
    menus.forEach(function (m) { if (m.open && !m.contains(e.target)) m.open = false; });
  };
  document.addEventListener("pointerdown", outside);
  document.addEventListener("touchstart", outside, { passive: true });
  document.addEventListener("click", outside);
  document.addEventListener("focusin", outside);
  // A tap inside the animation (an iframe) never reaches this page: listen inside it, and on window blur as a fallback.
  var closeAll = function () { menus.forEach(function (m) { m.open = false; }); };
  window.addEventListener("blur", closeAll);
  document.querySelectorAll("iframe").forEach(function (f) {
    var hook = function () {
      try { f.contentWindow.document.addEventListener("pointerdown", closeAll); f.contentWindow.document.addEventListener("touchstart", closeAll, { passive: true }); } catch (err) {}
    };
    hook(); f.addEventListener("load", hook);
  });
  // Choosing a language closes the menu too.
  menus.forEach(function (m) {
    m.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { m.open = false; }); });
  });

  // Hero console: lanes light up one by one, then the result; repeats. With reduced motion everything stays shown.
  var con = document.querySelector(".console");
  if (con && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var lanes = con.querySelectorAll(".lane"), res = con.querySelector(".res"), timers = [];
    var run = function () {
      timers.forEach(clearTimeout); timers = [];
      lanes.forEach(function (l) { l.classList.remove("on", "done"); });
      if (res) res.classList.remove("on");
      lanes.forEach(function (l, i) {
        timers.push(setTimeout(function () { l.classList.add("on"); }, 600 + i * 900));
        timers.push(setTimeout(function () { l.classList.add("done"); }, 1200 + i * 900));
      });
      if (res) timers.push(setTimeout(function () { res.classList.add("on"); }, 1200 + lanes.length * 900));
    };
    con.classList.add("play");
    run();
    setInterval(function () { if (!document.hidden) run(); }, 9000);
  }

  // Copy buttons (/support): copy the text named in data-copy, say so for two seconds. Without JS the button stays hidden.
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    var src = document.getElementById(b.dataset.copy), label = b.textContent;
    if (!src) return;
    b.hidden = false;
    b.addEventListener("click", function () {
      var select = function () { var r = document.createRange(); r.selectNodeContents(src); var s = getSelection(); s.removeAllRanges(); s.addRange(r); };
      var done = function () { b.textContent = b.dataset.done; setTimeout(function () { b.textContent = label; }, 2000); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(src.innerText.trim()).then(done, select); else select();
    });
  });

  // Circle on the home page (owner, 12.10.2026): two sizes — big (the whole first screen, as on the old site) and
  // small. Big on arrival for BIG_MS, then small. A click makes it big; the person may play with it (pointer moves and
  // clicks inside the animation); after IDLE_MS with no play, or once the page is scrolled on, it goes small again.
  // A click on the big one makes it small. Test speed-up: ?circleTest=1.
  (function () {
    var viz = document.querySelector(".viz"), btn = viz && viz.querySelector(".viz-toggle");
    if (!viz || !btn) return;
    var test = /[?&]circleTest=1/.test(location.search);
    var BIG_MS = test ? 1500 : 4000, IDLE_MS = test ? 2000 : 10000, DUR = 1400;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var small = false, idleT = null, settleT = null, startY = window.scrollY || 0;
    var frame = viz.querySelector("iframe"), main = document.getElementById("main");

    var label = function () { btn.setAttribute("aria-label", small ? btn.dataset.grow : btn.dataset.shrink); };
    var set = function (v) {
      if (v === small) return;
      var r = viz.getBoundingClientRect();
      var past = r.bottom <= 0; // scrolled below the circle: change at once and keep the page where it is
      clearTimeout(settleT);
      if (past || reduce) {
        var root = document.documentElement, before = main ? main.getBoundingClientRect().top : 0;
        root.style.overflowAnchor = "none";
        viz.classList.add("no-anim");
        small = v; viz.classList.toggle("is-small", v);
        var after = main ? main.getBoundingClientRect().top : 0;
        if (past && after !== before) window.scrollBy(0, after - before);
        requestAnimationFrame(function () { viz.classList.remove("no-anim"); root.style.overflowAnchor = ""; });
        settle();
      } else {
        small = v; viz.classList.toggle("is-small", v);
        settleT = setTimeout(settle, DUR + 50);
      }
      label(); idle();
    };
    // After a change: tell the animation its new size (it rescales, never crops).
    var settle = function () { try { frame.contentWindow.dispatchEvent(new Event("resize")); } catch (e) {} };
    // While big, every bit of play restarts the clock; IDLE_MS of nothing — small.
  var idle = function () {
      clearTimeout(idleT);
      if (small) return;
      idleT = setTimeout(function () { set(true); }, IDLE_MS);
    };
    var toggle = function () { set(!small); };

    btn.hidden = false; label();
    btn.addEventListener("click", toggle);
    // Mouse and touch go to the animation itself (it follows the cursor), so clicks and play are caught inside the iframe.
    // A tap that only closes the open language menu does not count.
    var hooked = null, menuOpen = false;
    var hook = function () {
      try {
        var w = frame.contentWindow, d = w.document;
        // Before the animation loads, the frame holds an empty about:blank page: wait for the real one.
        if (!d || !d.body || d === hooked || w.location.href === "about:blank") return;
        w.addEventListener("pointerdown", function () { menuOpen = !!document.querySelector(".langsel[open]"); }, true);
        w.addEventListener("pointermove", function () { if (!small) idle(); }, true);
        d.addEventListener("click", function () { if (!menuOpen) toggle(); menuOpen = false; });
        hooked = d; viz.classList.remove("catch-clicks");
      } catch (e) { viz.classList.add("catch-clicks"); }
    };
    if (frame) { hook(); frame.addEventListener("load", hook); } else viz.classList.add("catch-clicks");

    // Scrolled on into the page while it is big: small.
    window.addEventListener("scroll", function () {
      if (!small && Math.abs((window.scrollY || 0) - startY) > 60) set(true);
      if (small) startY = window.scrollY || 0;
    }, { passive: true });
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearTimeout(idleT); else idle(); });

    clearTimeout(idleT);
    setTimeout(function () { if (!small) set(true); }, BIG_MS);
    if (test) window.__circle = { get small() { return small; }, set: set };
  })();

  var items = document.querySelectorAll(".reveal");
  if (!items.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("js-reveal");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  items.forEach(function (el) { io.observe(el); });
})();

// Contact form at the bottom of every page except home. It posts to /api/contact (Cloudflare Pages Function,
// site/functions/api/contact.js, З-289), which checks the message again on the server and mails it to the owner over our own
// SMTP mailbox (З-383; no third-party form service).
// Traps here (02.11.2026 spam): honeypot (quiet "ok"), empty / too short message (data-msg.short; data-min = 4 for
// zh/ja/ko, 10 otherwise), more than 2 links (quiet "ok"), and a send before 4 s from page load waits until 4 s and
// then goes. The server repeats honeypot, links and stop-words, so a bot that skips this script is stopped there.
// contact-guard:begin
function contactVerdict(o) {
  if (o.honey) return "bot";
  var email = String(o.email || "").trim(), msg = String(o.message || "").trim();
  if (!email || !msg || msg.length < (o.min || 10)) return "short";
  if (msg.length > 5000) return "long";
  if ((msg.match(/(?:https?:\/\/|(?<![\/.\w])www\.)\S+/gi) || []).length > 2) return "bot";
  if (o.elapsed < 4000) return "wait";
  return "ok";
}
// contact-guard:end
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  if (!window.fetch) { form.style.display = "none"; return; } // the mailto link under the form stays
  // The signed stamp of the page load (flood guard of /api/contact); without it the server answers "token" and the
  // page shows the mailto fallback.
  var stamp = null;
  try { fetch("/api/contact-token", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) { if (d && d.ts && d.sig) stamp = d; }).catch(function () {}); } catch (err) {}
  var t0 = Date.now(), min = parseInt(form.dataset.min, 10) || 10;
  var m = JSON.parse(form.dataset.msg || "{}");
  var btn = form.querySelector('button[type="submit"]'), label = btn.querySelector("span");
  var out = form.querySelector(".contact-status");
  var esc = function (s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var show = function (ok, html) { out.hidden = false; out.className = "contact-status " + (ok ? "ok" : "bad"); out.innerHTML = html; };
  var fine = function () { show(true, esc(m.ok)); form.reset(); setTimeout(function () { out.hidden = true; }, 8000); };
  var failMsg = esc(m.fail) + ' <a href="mailto:polyhelper.ai@gmail.com">polyhelper.ai@gmail.com</a>';
  var idle = function () { btn.disabled = false; label.textContent = m.send; };
  var send = function () {
    var body = new FormData(form);
    body.append("_min", String(min));
    if (stamp) { body.append("_ts", stamp.ts); body.append("_sig", stamp.sig); }
    fetch("/api/contact", { method: "POST", body: body, headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.success === "true" || d.success === true) { fine(); return; }
        // the server's honest errors, in the person's language (data-msg)
        if (d.error === "long") { show(false, esc(m.long || m.fail)); return; }
        if (d.error === "short" || d.error === "email") { show(false, esc(m.short || m.fail)); return; }
        throw new Error("fail");
      })
      .catch(function () { show(false, failMsg); })
      .then(idle);
  };
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements, elapsed = Date.now() - t0;
    var v = contactVerdict({ honey: f._honey && f._honey.value, elapsed: elapsed, min: min, email: f.Email && f.Email.value, message: f.Message && f.Message.value });
    if (v === "bot") { fine(); return; }
    if (v === "long") { show(false, esc(m.long || m.fail)); if (f.Message) f.Message.focus(); return; }
    if (v === "short") { show(false, esc(m.short || m.fail)); if (f.Message) f.Message.focus(); return; }
    btn.disabled = true; label.textContent = m.sending;
    if (v === "wait") setTimeout(send, 4000 - elapsed); else send();
  });
})();

// Reviews on es/pt/ru/uk pages are shown in the page language; a quiet «Original» button next to the byline
// swaps in the English original on the spot and back (owner, 30.09). Markup: [data-tr] scope, two [data-tr-pane]
// blocks ("tr" and "en", the second hidden), button .tr-orig with data-l-orig / data-l-tr.
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".tr-orig");
  if (!b) return;
  var scope = b.closest("[data-tr]");
  if (!scope) return;
  var orig = b.getAttribute("aria-pressed") !== "true";
  scope.querySelectorAll('[data-tr-pane="tr"]').forEach(function (p) { p.hidden = orig; });
  scope.querySelectorAll('[data-tr-pane="en"]').forEach(function (p) { p.hidden = !orig; });
  b.setAttribute("aria-pressed", orig ? "true" : "false");
  b.textContent = orig ? b.dataset.lTr : b.dataset.lOrig;
  scope.dispatchEvent(new CustomEvent("tr-toggle", { bubbles: true }));
});

// Store plaques (07.10.2026): our own neutral plaques, not the official badges. Until release day a tap says where
// the link will appear. A store whose address is filled in /config.js (STORE_IOS / STORE_ANDROID) turns its plaque
// into a link to the store on its own (Google Play live 15.10.2026); the other plaque keeps the "release day" note.
(function () {
  var cfg = window.POLY || {};
  document.querySelectorAll("[data-stores]").forEach(function (box) {
    var msg = box.nextElementSibling;
    box.querySelectorAll(".store").forEach(function (b) {
      var url = /Google Play/.test(b.textContent) ? cfg.STORE_ANDROID : /App Store/.test(b.textContent) ? cfg.STORE_IOS : "";
      if (url) {
        var a = document.createElement("a");
        a.className = b.className;
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
        a.innerHTML = b.innerHTML;
        b.replaceWith(a);
        return;
      }
      b.addEventListener("click", function () { if (msg) msg.hidden = false; });
    });
  });
})();

// `/app/?ticker=GOLD` — where the Markets "Ask your own Council about this market" buttons land (10-4e, legal review
// №543): say what the ticker card is and link to today's card on the market page, so the button promises nothing the
// reader cannot find. Only the twelve Markets tickers are shown; anything else leaves the block hidden.
(function () {
  var box = document.querySelector("[data-ticker-card]");
  if (!box) return;
  var t = (new URLSearchParams(location.search).get("ticker") || "").toUpperCase();
  if (["SPX", "NDX", "DJI", "SOX", "US10Y", "DXY", "VIX", "GOLD", "WTI", "BRENT", "COPPER", "BTC"].indexOf(t) < 0) return;
  box.querySelectorAll("[data-ticker]").forEach(function (s) { s.textContent = t; });
  box.querySelector("[data-ticker-link]").href = "https://polyhelper.ai/trends/markets/" + t.toLowerCase() + "/";
  box.hidden = false;
})();
