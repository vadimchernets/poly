// Made by site/home-contact.py from site.js (the contact block, as is) for the home page, which does not load
// site.js. Do not edit: edit site.js and run python3 site/home-contact.py.
// Contact form at the bottom of every page except home. It posts to /api/contact (Cloudflare Pages Function,
// site/functions/api/contact.js, Z-289), which checks the message again on the server and mails it to the owner over our own
// SMTP mailbox (Z-383; no third-party form service).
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
// Where the letter came from (owner 26.11.2026): ?from= of the address into the hidden _from field (home by default).
(function () {
  var form = document.getElementById("contact-form");
  if (!form || !form.elements._from) return;
  try {
    var v = new URLSearchParams(location.search).get("from");
    if (v && /^(home|about|poly-app|app-lesson-(?:[1-9]|10))$/.test(v)) form.elements._from.value = v;
  } catch (err) {}
})();
// Landing on #contact: the long page above settles (lazy pictures, blocks that fold) while the browser is still
// scrolling, so the form can end up past the top. Put it back under the menu once the page has settled, unless the
// person has already scrolled, tapped or typed.
(function () {
  if (location.hash !== "#contact") return;
  var sec = document.getElementById("contact"), moved = false;
  if (!sec) return;
  var stop = function () { moved = true; };
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (e) { addEventListener(e, stop, { once: true, passive: true }); });
  var fix = function () {
    if (moved || location.hash !== "#contact") return;
    var off = parseInt(getComputedStyle(sec).scrollMarginTop, 10) || 0, d = sec.getBoundingClientRect().top - off;
    if (Math.abs(d) > 8) window.scrollTo({ top: window.scrollY + d, behavior: "instant" });
  };
  addEventListener("load", function () { setTimeout(fix, 300); setTimeout(fix, 1200); });
})();
