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
// Council of four AIs 08.12.2026 (point 12b, the council's summary of the 08.12 questions): the site is a plain form again —
// the e-mail is required and the answer comes to it (scripts/contact-answer.py answers by mail);
// the live answer window stays only in the app. Three frequent questions as buttons above the fields are answered at
// once on the page, no letter sent — removed by the owner 08.12.2026 18:19 (Z-2866 p.1): no buttons, one line «write to us,
// the answer comes by e-mail». Words: data-reply (site/contact-reply-words.py).
// contact-guard:begin
function contactVerdict(o) {
  if (o.honey) return "bot";
  var msg = String(o.message || "").trim();
  if (!msg || msg.length < (o.min || 10)) return "short";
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
  // The signed stamp of the page load (flood guard of /api/contact); a stamp works once, so every letter takes a fresh one.
  var stamp = null, t0 = Date.now();
  var restamp = function () {
    stamp = null; t0 = Date.now();
    try { fetch("/api/contact-token", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) { if (d && d.ts && d.sig) stamp = d; }).catch(function () {}); } catch (err) {}
  };
  // the stamp is asked only when the person touches the form (critic 08.12: not on every page view of a busy reader or an office)
  var touched = false;
  form.addEventListener("focusin", function () { if (!touched) { touched = true; restamp(); } });
  var min = parseInt(form.dataset.min, 10) || 10;
  var m = JSON.parse(form.dataset.msg || "{}");
  var R = { okMail: "", author: "Poly", you: "You", faq: [] };
  try { var dr = JSON.parse(form.dataset.reply || "{}"); for (var k in dr) R[k] = dr[k]; } catch (err) {}
  var btn = form.querySelector('button[type="submit"]'), label = btn.querySelector("span");
  var out = form.querySelector(".contact-status");
  var esc = function (s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var show = function (ok, html) { out.hidden = false; out.className = "contact-status " + (ok ? "ok" : "bad"); out.innerHTML = html; };
  var failMsg = esc(m.fail) + ' <a href="mailto:polyhelper.ai@gmail.com">polyhelper.ai@gmail.com</a>';
  var idle = function () { btn.disabled = false; label.textContent = m.send; btn.removeAttribute("aria-busy"); btn.removeAttribute("aria-label"); };
  var mail = form.elements.Email;
  if (mail) mail.required = true;
  // One line above the fields: write to us, the answer comes by e-mail (owner 08.12.2026 18:19, Z-2866 p.1).
  if (R.note && !form.querySelector(".contact-note")) {
    var note = document.createElement("p");
    note.className = "contact-note"; note.textContent = R.note;
    form.insertBefore(note, form.querySelector(".contact-field"));
  }
  // Three frequent questions: a tap shows the question and its answer at once, no letter is sent
  if (R.faq && R.faq.length) {
    var box = document.createElement("div");
    box.className = "contact-thread"; box.setAttribute("aria-live", "polite"); box.hidden = true;
    var linkify = function (t) { return esc(t).replace(/https:\/\/[^\s<]+[^\s<.,;:!?)»"]/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener">' + u + "</a>"; }).replace(/\n/g, "<br>"); };
    var chips = document.createElement("div");
    chips.className = "ct-faq";
    R.faq.forEach(function (qa, n) {
      var c = document.createElement("button");
      c.type = "button"; c.textContent = qa[0]; c.dataset.n = n;
      chips.appendChild(c);
    });
    var first = form.querySelector(".contact-field");
    form.insertBefore(chips, first);
    form.insertBefore(box, first);
    chips.addEventListener("click", function (e) {
      var c = e.target.closest("button");
      if (!c) return;
      var qa = R.faq[+c.dataset.n];
      box.innerHTML = '<div class="ct-msg me"><b>' + esc(R.you) + "</b><p>" + esc(qa[0]) + '</p></div><div class="ct-msg them"><b>' + esc(R.author) + "</b><p>" + linkify(qa[1]) + "</p></div>";
      box.hidden = false;
      try { box.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (err) {}
    });
  }
  var send = function () {
    var body = new FormData(form);
    body.append("_min", String(min));
    if (stamp) { body.append("_ts", stamp.ts); body.append("_sig", stamp.sig); }
    restamp();
    fetch("/api/contact", { method: "POST", body: body, headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.success === "true" || d.success === true) { if (form.elements.Message) form.elements.Message.value = ""; show(true, esc(R.okMail || m.ok)); return; }
        // the server's honest errors, in the person's language (data-msg)
        if (d.error === "long") { show(false, esc(m.long || m.fail)); return; }
        if (d.error === "short") { show(false, esc(m.short || m.fail)); return; }
        if (d.error === "email") { show(false, esc(m.fail)); if (mail) mail.focus(); return; }
        throw new Error("fail");
      })
      .catch(function () { show(false, failMsg); })
      .then(idle);
  };
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    var f = form.elements, elapsed = Date.now() - t0, text = String((f.Message && f.Message.value) || "").trim();
    var v = contactVerdict({ honey: f._honey && f._honey.value, elapsed: elapsed, min: min, message: text });
    if (v === "bot") { if (form.elements.Message) form.elements.Message.value = ""; show(true, esc(R.okMail || m.ok)); return; }
    if (v === "long") { show(false, esc(m.long || m.fail)); if (f.Message) f.Message.focus(); return; }
    if (v === "short") { show(false, esc(m.short || m.fail)); if (f.Message) f.Message.focus(); return; }
    if (mail && !String(mail.value || "").trim()) { mail.focus(); return; }
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true"); btn.setAttribute("aria-label", m.sending);
    label.innerHTML = 'Poly <span class="ct-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span>';
    if (v === "wait") setTimeout(function () { send(text); }, 4000 - elapsed); else send(text);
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
  box.querySelector("[data-ticker-link]").href = "https://polyhelper.ai/money/";
  box.hidden = false;
})();
