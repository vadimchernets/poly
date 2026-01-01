/* «Get the app» on every page (owner 10.12.2026, З-3606): a button at the top that appears once the visitor scrolls on and the
   stores are off screen; one tap scrolls to the stores ON THE SAME PAGE: the app block (#poly-app), else the store badges in the
   footer. The home page keeps its own header button (.top .get-app) and its stores (#get .stores).
   One tap on iPhone: the action runs on touchend (a tap that only stops a momentum scroll sends no click) and on click for the
   mouse and the keyboard; the scroll is ours (rAF), so nothing on the page can cancel it half way. */
(function () {
  if (window.__polyGetApp) return; window.__polyGetApp = 1;
  var W = {"en": "Get the app", "zh": "获取应用", "hi": "ऐप पाएँ", "es": "Obtener la app", "ar": "احصل على التطبيق", "fr": "Obtenir l’app", "bn": "অ্যাপটি নিন", "pt": "Baixar o app", "ru": "Скачать приложение", "id": "Dapatkan aplikasi", "ur": "ایپ حاصل کریں", "de": "App holen", "ja": "アプリを入手", "sw": "Pakua programu", "fil": "Kunin ang app", "ko": "앱 받기", "uk": "Завантажити застосунок", "vi": "Tải ứng dụng", "ha": "Sauke manhaja", "am": "መተግበሪያውን ያውርዱ", "tr": "Uygulamayı indir", "th": "รับแอป", "ms": "Dapatkan aplikasi", "uz": "Ilovani yuklab olish", "el": "Λήψη εφαρμογής", "te": "యాప్‌ను డౌన్‌లోడ్ చేసుకోండి", "mr": "अॅप डाउनलोड करा", "ta": "ஆப்பைப் பெறுங்கள்", "it": "Scarica l’app", "bg": "Изтеглете приложението", "sk": "Získať aplikáciu", "nl": "Download de app", "ro": "Descărcați aplicația", "pl": "Pobierz aplikację", "cs": "Získat aplikaci"};
  var D = document, R = D.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  function lang() { var l = (R.lang || 'en').toLowerCase().split('-')[0]; return W[l] ? l : 'en'; }
  function target() {
    var s = D.querySelector('#get .stores'); if (s) return s;
    var b = D.getElementById('poly-app'); if (b) return b;
    var d = D.querySelector('#download .actions'); if (d) return d;   // /phone-coding/: its own download section (no app block there)
    var a = D.querySelector('footer a[href*="apps.apple.com"],footer a[href*="play.google.com"]');
    if (a) { var p = a.parentElement; while (p && p.tagName !== 'FOOTER' && p.querySelectorAll('a[href*="apps.apple.com"],a[href*="play.google.com"]').length < 2) p = p.parentElement; return p && p.tagName !== 'FOOTER' ? p : a; }
    return D.querySelector('footer');
  }
  function stickyHeader() {
    var hs = D.querySelectorAll('header,.top,.site-header'), i, cs;
    for (i = 0; i < hs.length; i++) { cs = getComputedStyle(hs[i]); if ((cs.position === 'sticky' || cs.position === 'fixed') && hs[i].getBoundingClientRect().top < 4 && hs[i].getBoundingClientRect().bottom > 0) return hs[i]; }
    return null;
  }
  function headerGap(h, need) {   // [left, right] of the widest free place between the links of a one-row header, or null
    var r = [], best = null, e = h.querySelectorAll('a,button,summary,select'), i, b, end;
    for (i = 0; i < e.length; i++) { b = e[i].getBoundingClientRect(); if (b.width && b.height && b.bottom > 0 && b.top < h.getBoundingClientRect().bottom && getComputedStyle(e[i]).visibility !== 'hidden') r.push([b.left, b.right]); }
    r.sort(function (x, y) { return x[0] - y[0]; });
    if (!r.length) return null;
    for (end = r[0][1], i = 1; i < r.length; i++) { if (r[i][0] - end >= need && (!best || r[i][0] - end > best[1] - best[0])) best = [end, r[i][0]]; end = Math.max(end, r[i][1]); }
    return best;
  }
  function init() {
    // З-4405: on the partner program and the gift-code pages the floating button would cover the text
    if (/^\/(?:[a-z]{2,3}\/)?(?:partner|redeem)(?:\/|$)/.test(location.pathname)) return;
    var t = target(); if (!t) return;
    var home = D.querySelector('.top .get-app'), btn = home, bar = null, wide = false, logo0 = null;
    if (!btn) {
      var st = D.createElement('style');
      st.textContent = '.pa-getapp{position:fixed;z-index:2147483000;top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;inset-inline-end:12px;display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;background:#f7f4ed;color:#050507!important;font-weight:800;font-size:.9rem;line-height:1.1;font-family:inherit;text-decoration:none;white-space:nowrap;box-shadow:0 8px 26px -10px rgb(185 162 255 / .7);touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:opacity .22s ease,transform .22s ease,visibility 0s linear 0s}'
        + '.pa-getapp:not(.on){opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-6px);transition:opacity .22s ease,transform .22s ease,visibility 0s linear .22s}'
        + '[dir=rtl] .pa-getapp{right:auto;left:12px}'
        + '@media (max-width:380px){.pa-getapp{padding:0 13px;font-size:.8rem}}'
        + '.pa-bar{position:fixed;z-index:2147482999;left:0;right:0;top:0;height:calc(env(safe-area-inset-top,0px) + 64px);padding:env(safe-area-inset-top,0px) 16px 0;display:flex;align-items:center;box-sizing:border-box;border-bottom:1px solid rgb(185 162 255 / .22);transition:opacity .22s ease,visibility 0s linear 0s}.pa-bar:not(.on){opacity:0;visibility:hidden;pointer-events:none;transition:opacity .22s ease,visibility 0s linear .22s}'
        + '.pa-bar a{display:inline-flex!important;align-items:center;gap:8px;margin:0!important;text-decoration:none!important;white-space:nowrap}.pa-bar a svg,.pa-bar a img{width:36px!important;height:36px!important;flex:none;margin:0!important}'
        + '.pa-lit{animation:pa-lit 1.6s ease-out .3s 1}@keyframes pa-lit{0%{box-shadow:0 0 0 0 rgb(185 162 255 / 0)}35%{box-shadow:0 0 0 6px rgb(185 162 255 / .55),0 0 40px 6px rgb(185 162 255 / .45)}100%{box-shadow:0 0 0 0 rgb(185 162 255 / 0)}}'
        + '@media (prefers-reduced-motion:reduce){.pa-getapp{transition:none}.pa-lit{animation:none}}';
      D.head.appendChild(st);
      btn = D.createElement('a'); btn.className = 'pa-getapp'; btn.textContent = W[lang()];
      btn.href = t.id ? '#' + t.id : '#'; btn.setAttribute('role', 'button');
      // a screen without room in the header (a phone, where the header leaves with the page): the button stands on a bar of the page's own
      // colour with the logo, so the text goes under the bar and not under the button (24.12.2026)
      bar = D.createElement('div'); bar.className = 'pa-bar'; bar.setAttribute('aria-hidden', 'true');
      var logo = logo0 = D.querySelector('header a.brand,.site-header a.brand,a.brand');
      if (logo) { logo = logo.cloneNode(true); logo.tabIndex = -1; logo.removeAttribute('id'); bar.appendChild(logo); }
      D.body.appendChild(bar); D.body.appendChild(btn);
    }
    var near = true, io = null, tick = 0;   // near: the stores are on the screen
    function place() {
      if (home) return;
      var h = stickyHeader(); btn.style.left = btn.style.right = ''; wide = false;
      if (!h) { btn.style.top = ''; bar.style.top = ''; paint(); return; }
      var hr = h.getBoundingClientRect(), g = headerGap(h, btn.offsetWidth + 40);
      if (g) { wide = true;   // a wide screen: the button stands in the free place of the header, so it covers no text of the page (24.12.2026)
        btn.style.top = Math.round(hr.top + (hr.height - btn.offsetHeight) / 2) + 'px';
        btn.style.right = 'auto'; btn.style.left = Math.round(D.dir === 'rtl' ? g[0] + 20 : g[1] - 20 - btn.offsetWidth) + 'px';
        return;
      }
      btn.style.top = Math.max(10, Math.round(hr.bottom + 10)) + 'px'; bar.style.top = Math.round(hr.bottom) + 'px'; paint();
    }
    function paint() {   // the ground the logo was drawn for: the header's own colour (Money keeps a dark header on a light page), else the page's
      var c = '', e = D.body, i, H = logo0 && logo0.closest('header,.site-header,.top'), q = H ? getComputedStyle(H).backgroundColor : '', m = /^rgb/.test(q) && q.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] >= .5)) { bar.style.background = 'rgb(' + m.slice(0, 3).join(',') + ')'; bar.style.color = getComputedStyle(H).color; c = 'h'; }
      for (i = 0; i < 2 && c !== 'h'; i++, e = R) { c = getComputedStyle(e).backgroundColor; if (c && !/^(transparent|rgba\(.*, ?0\))$/.test(c)) break; c = ''; }
      if (c !== 'h') bar.style.background = c || '#120b1c';
      var g = bar.firstChild, x, y;   // a long name («POLY RESEARCH») beside the button: the sign alone
      if (g) { g.style.maxWidth = ''; g.style.overflow = 'hidden'; x = g.getBoundingClientRect(); y = btn.getBoundingClientRect(); if (x.right > y.left - 8 && x.left < y.right + 8) g.style.maxWidth = '36px'; }
    }
    function refresh() {
      var r = t.getBoundingClientRect(), vh = window.innerHeight || R.clientHeight;
      near = r.bottom > 0 && r.top < vh;
      var past = (window.pageYOffset || 0) > 240;
      // on: scrolled on, and the stores are not on the screen (home: only once they have left upward, as before)
      btn.classList.toggle('on', past && !near && (!home || r.top < 70));
      if (btn.classList.contains('on')) place();
      // З-3606: the row of rubrics on the tips page (.tc-chips) is never covered: while it passes under the button, the button steps aside
      var ch = D.querySelector('.tc-chips');
      if (ch && !home && btn.classList.contains('on')) {
        var cr = ch.getBoundingClientRect(), br = btn.getBoundingClientRect();
        if (cr.bottom > br.top - 6 && cr.top < br.bottom + 6) btn.classList.remove('on');
      }
      if (bar) {
        bar.classList.toggle('on', btn.classList.contains('on') && !wide);
        if (bar.firstChild) bar.firstChild.style.visibility = bar.style.top ? 'hidden' : '';   // under a header the logo is already there
      }
    }
    function onScroll() { if (!tick) tick = requestAnimationFrame(function () { tick = 0; refresh(); }); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    R.classList.add('get-io'); refresh();

    var anim = 0;
    function aim() { return home ? t : (t.querySelector('.pab-s') || t); }   // the store buttons: the app block is scrolled so that they are in view
    function endY() {
      var r = aim().getBoundingClientRect(), vh = window.innerHeight || R.clientHeight, y = (window.pageYOffset || 0);
      var top = r.top - (vh - r.height) / 2;   // the stores centred on the screen
      return Math.max(0, Math.round(y + top));
    }
    function lit() {
      var e = aim();
      e.classList.remove('lit', 'pa-lit'); void e.offsetWidth; e.classList.add(home ? 'lit' : 'pa-lit');
    }
    var cleanup = function () {};
    function go() {
      cleanup(); cancelAnimationFrame(anim);
      var y0 = window.pageYOffset || 0, y1 = endY(), stopped = false, born = performance.now(), tm = 0;
      R.style.scrollBehavior = 'auto';   // the site sets scroll-behavior:smooth: our own steps must not start the browser's
      if (reduce || Math.abs(y1 - y0) < 4) { window.scrollTo(0, y1); R.style.scrollBehavior = ''; lit(); return; }
      var dur = Math.min(700, 280 + Math.abs(y1 - y0) / 6), t0 = 0;
      // the visitor's own wheel or finger stops the scroll (a trackpad's inertia in the first 250 ms does not)
      function stop() { if (performance.now() - born < 250) return; stopped = true; cancelAnimationFrame(anim); cleanup(); }
      cleanup = function () {
        window.removeEventListener('wheel', stop, true); window.removeEventListener('touchstart', stop, true);
        clearTimeout(tm); R.style.scrollBehavior = ''; cleanup = function () {};
      };
      window.addEventListener('wheel', stop, { capture: true, passive: true });
      window.addEventListener('touchstart', stop, { capture: true, passive: true });
      tm = setTimeout(function () { if (!stopped) cleanup(); }, dur + 600);
      (function step(ts) {
        if (stopped) return;
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        window.scrollTo(0, Math.round(y0 + (y1 - y0) * e));
        if (p < 1) { anim = requestAnimationFrame(step); return; }
        window.scrollTo(0, endY()); cleanup(); lit();   // the layout may have moved on the way (images): land on the stores
      })(performance.now());
    }
    var tapAt = 0, sx = 0, sy = 0, moved = false;
    btn.addEventListener('touchstart', function (e) { var p = e.touches[0]; sx = p.clientX; sy = p.clientY; moved = false; }, { passive: true });
    btn.addEventListener('touchmove', function (e) { var p = e.touches[0]; if (Math.abs(p.clientX - sx) > 10 || Math.abs(p.clientY - sy) > 10) moved = true; }, { passive: true });
    btn.addEventListener('touchend', function (e) {
      if (moved) return;
      if (e.cancelable) e.preventDefault();   // no second, synthetic click
      tapAt = Date.now(); go();
    });
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (Date.now() - tapAt < 800) return;   // already done by this tap's touchend
      go();
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
