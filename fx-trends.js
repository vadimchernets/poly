/* Z-2836 (owner 08.12.2026): finds of the old Trends and Top on the site. No words of its own: every label is the page's own text.
   Canvas and clocks pause off screen; with reduced motion nothing runs by itself and nothing hides. */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* 11 · countdown to the next lesson = to the next local midnight, ticking only while visible */
  function countdown() {
    var kicks = $$(".ld-kick"), els = [];
    if (!kicks.length) return;
    kicks.forEach(function (k) { var t = document.createElement("time"); t.className = "fx-count"; t.setAttribute("aria-hidden", "true"); k.appendChild(t); els.push(t); });
    function tick() {
      var n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, Math.round((m - n) / 1000));
      var txt = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s % 3600 / 60)) + ":" + pad(s % 60);
      els.forEach(function (e) { e.textContent = txt; });
    }
    tick();
    if (reduce) return; /* reduced motion: the value is shown once, not ticking */
    var id = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", function () { if (document.hidden) { clearInterval(id); id = 0; } else if (!id) { tick(); id = setInterval(tick, 1000); } });
  }

  /* 6 · cascade on scroll (a fast fling reveals everything above too) */
  function cascade() {
    if (reduce || !window.IntersectionObserver) return;
    var all = [], groups = new Map();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var k = all.indexOf(e.target);
        for (var j = 0; j <= k; j++) if (!all[j].classList.contains("fx-in")) { all[j].classList.add("fx-in"); io.unobserve(all[j]); }
      });
    }, { threshold: .1, rootMargin: "0px 0px -40px 0px" });
    $$(".ld-card, .app-res-list>article, .lx-band, .sell-c, .oa-item, .tp-card, .pc, .path-box .timeline details").forEach(function (el) {
      var p = el.parentElement, i = groups.get(p) || 0; groups.set(p, i + 1); all.push(el);
      el.style.setProperty("--fx-d", (Math.min(i, 6) * .07).toFixed(2) + "s"); el.classList.add("fx-r"); io.observe(el);
    });
    setTimeout(function () { all.forEach(function (e) { e.classList.add("fx-in"); }); }, 6000); /* safety net: nothing stays hidden */
  }

  /* /go/: round mark folds a finished step; remembered in this browser */
  function steps() {
    var ol = $("ol.steps"); if (!ol) return;
    var KEY = "fx-go-steps", done = {};
    try { done = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
    $$(":scope>li", ol).forEach(function (li, i) {
      var p = $("p", li); if (!p) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "fx-tick"; b.setAttribute("role", "checkbox");
      b.setAttribute("aria-label", (p.textContent || "").trim().slice(0, 80));
      li.classList.add("fx-tk"); li.appendChild(b);
      function set(v) { li.classList.toggle("fx-done", v); b.setAttribute("aria-checked", v ? "true" : "false"); }
      set(!!done[i]);
      b.addEventListener("click", function () {
        var v = !li.classList.contains("fx-done"); set(v);
        if (v) { var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); } done[i] = v ? 1 : 0;
        try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {}
      });
    });
  }

  /* 7 · the AI sphere in /about/ between the news and the reviews (owner 08.12.2026 16:47). Square canvas: R from min(W,H), no vertical factor,
     no elliptical scrim, size by ResizeObserver; runs only while on screen. */
  function globe() {
    var host = $("#store-reviews"); if (!host) return;
    var wrap = document.createElement("div"); wrap.className = "fx-globe"; wrap.setAttribute("aria-hidden", "true");
    var c = document.createElement("canvas"); wrap.id = "fx-globe"; wrap.appendChild(c); host.parentNode.insertBefore(wrap, host);
    var ctx = c.getContext && c.getContext("2d"); if (!ctx) return;
    var W = 0, H = 0, R = 0, rotY = 0, rotX = .35, vel = .004, drag = false, lx = 0, on = false, raf = 0, pts = [], links = [];
    var light = window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches;
    for (var i = 0; i < 160; i++) { var y = 1 - (i / 159) * 2, rad = Math.sqrt(1 - y * y), th = 2.399963 * i; pts.push({ x: Math.cos(th) * rad, y: y, z: Math.sin(th) * rad, s: (i * 37 % 100) / 100 }); }
    for (var j = 0; j < 56; j++) { var a = (j * 29) % 160, b = (j * 71 + 13) % 160; if (a !== b) links.push([a, b]); }
    function size() { var r = wrap.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); W = H = Math.min(r.width, r.height); if (!W) return; c.width = c.height = Math.round(W * d); ctx.setTransform(d, 0, 0, d, 0, 0); R = W * .42; draw(); }
    function proj(p) { var cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX), x = p.x * cy + p.z * sy, z = -p.x * sy + p.z * cy, yy = p.y * cx - z * sx, z2 = p.y * sx + z * cx; return { x: W / 2 + x * R, y: H / 2 + yy * R, z: z2, vis: z2 > -.15 }; }
    function draw() {
      if (!W) return; ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1; ctx.strokeStyle = light ? "rgba(107,79,216,.18)" : "rgba(255,255,255,.1)";
      ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, H / 2, R * .68, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = light ? "rgba(107,79,216,.28)" : "rgba(190,170,255,.26)";
      links.forEach(function (L) { var p = proj(pts[L[0]]), q = proj(pts[L[1]]); if (p.vis && q.vis) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } });
      pts.forEach(function (p) { var q = proj(p); if (!q.vis) return; ctx.fillStyle = p.s > .7 ? "#c75ad6" : p.s > .35 ? "#7a63f0" : (light ? "#0f9e92" : "#4be7df"); ctx.globalAlpha = Math.max(0, Math.min(1, .35 + q.z * .55)); ctx.beginPath(); ctx.arc(q.x, q.y, 1.2 + p.s * 2, 0, 6.2832); ctx.fill(); });
      ctx.globalAlpha = 1;
    }
    function loop() { if (!on) { raf = 0; return; } if (!drag) rotY += vel; draw(); raf = requestAnimationFrame(loop); }
    function run() { if (reduce) return; if (on && !raf && !document.hidden) raf = requestAnimationFrame(loop); }
    c.addEventListener("pointerdown", function (e) { drag = true; lx = e.clientX; try { c.setPointerCapture(e.pointerId); } catch (x) {} });
    c.addEventListener("pointermove", function (e) { if (!drag) return; rotY += (e.clientX - lx) * .008; lx = e.clientX; if (reduce) draw(); });
    ["pointerup", "pointercancel"].forEach(function (ev) { c.addEventListener(ev, function () { drag = false; }); });
    if (window.ResizeObserver) new ResizeObserver(size).observe(wrap); else window.addEventListener("resize", size);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) run(); }).observe(wrap); else { on = true; run(); }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) run(); });
    size();
  }

  /* 8 · particles after a finished step on /go/ (a short burst, no loop) */
  function burst(x, y) {
    if (reduce) return;
    var c = document.createElement("canvas"), d = Math.min(window.devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    c.width = w * d; c.height = h * d; c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
    document.body.appendChild(c);
    var g = c.getContext("2d"), ps = [], t0 = performance.now(), cols = ["#9d84f6", "#4be7df", "#f093fb", "#4ade80"];
    g.setTransform(d, 0, 0, d, 0, 0);
    for (var i = 0; i < 26; i++) { var a = i / 26 * 6.2832 + Math.random() * .4, v = 1.5 + Math.random() * 3; ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, col: cols[i % 4] }); }
    (function f(t) {
      var k = (t - t0) / 900; g.clearRect(0, 0, w, h);
      if (k >= 1) { c.remove(); return; }
      g.globalAlpha = 1 - k;
      ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .12; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, 3, 0, 6.2832); g.fill(); });
      requestAnimationFrame(f);
    })(t0);
  }

  /* 9 · the beating star: small canvas, runs only on screen */
  function star() {
    var hosts = $$(".collab-shelf h2, body.lesson h1, article h1").slice(0, 1);
    if (!hosts.length || !(location.pathname.indexOf("/research") >= 0 || location.pathname.indexOf("check-each-other") >= 0)) return;
    var h = hosts[0], c = document.createElement("canvas"), S = 44, d = Math.min(window.devicePixelRatio || 1, 2);
    c.width = c.height = S * d; c.setAttribute("aria-hidden", "true");
    c.style.cssText = "width:" + S + "px;height:" + S + "px;vertical-align:middle;margin-inline-end:10px";
    h.insertBefore(c, h.firstChild);
    var g = c.getContext("2d"), on = false, raf = 0;
    function draw(t) {
      var b = reduce ? 1 : 1 + .12 * Math.sin(t / 260), r = S * .26 * b, R = S * .46 * b;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, S, S); g.beginPath();
      for (var i = 0; i < 10; i++) { var a = -1.5708 + i * .62832, q = i % 2 ? r : R; g.lineTo(S / 2 + Math.cos(a) * q, S / 2 + Math.sin(a) * q); }
      g.closePath(); g.fillStyle = "#f5c46b"; g.shadowColor = "#f5c46b"; g.shadowBlur = 8 * b; g.fill();
    }
    function loop(t) { if (!on) { raf = 0; return; } draw(t); raf = requestAnimationFrame(loop); }
    draw(0);
    if (reduce || !window.IntersectionObserver) return;
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(c);
  }

  /* the water of the iceberg on the phone mock-up (home): the clip starts when the phone is on screen and rests off screen;
     a second, independent starter next to home/order.js (it only acts when the clip has not been started) */
  function water() {
    var ph = $(".live-phone"), v = ph && $(".lp-video", ph);
    if (!v || reduce || !window.IntersectionObserver) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          if (!v.src) v.src = v.getAttribute("data-src");
          var p = v.play(); if (p && p.then) p.then(function () { v.classList.add("on"); }, function () {}); else v.classList.add("on");
        } else if (!v.paused) v.pause();
      });
    }, { threshold: .15 }).observe(ph);
  }

  function init() { try { countdown(); cascade(); steps(); globe(); star(); water(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
