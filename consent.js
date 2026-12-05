/* Google Analytics 4 with Google Consent Mode v2 and our own small consent banner (13.10.2026, the owner).
   One file for every page: scripts/site-consent.py puts <script src="/consent.js?v=…" defer> before </head> of each
   published page (main site, ten languages, /research/). Rules:
   - ad_storage, ad_user_data, ad_personalization: denied everywhere (the site shows no ads).
   - analytics_storage: denied by default in the EEA, the UK and Switzerland (Consent Mode `region`), granted elsewhere.
   - The visitor's country comes from Cloudflare's /cdn-cgi/trace on our own domain (loc=XX). EEA/UK/CH, or the
     country unknown (trace failed, a local copy): the banner is shown; gtag.js loads with analytics denied — cookieless
     pings only (Consent Mode v2 advanced, 14.10.2026) — and "Accept" turns cookies on.
     Elsewhere: gtag.js loads with analytics granted, no banner; "Cookie settings" in the footer turns it off.
   - The choice is kept in localStorage "ph-consent" (granted|denied); "Cookie settings" brings the banner back.
   Texts: the page's <html lang>; Cyrillic is written as \u escapes (scripts/check-language.mjs). */
(function () {
  var ID = "G-M66DN2RV52", ID2 = "G-R7RFSMKXFD", KEY = "ph-consent", w = window, d = document;
  var EEA = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" ");
  var T = {
    en: ["May we use Google Analytics cookies to see which pages help? Until you choose, it only counts visits anonymously, without cookies.", "Privacy", "Accept", "Decline", "Cookie settings"],
    es: ["¿Podemos usar las cookies de Google Analytics para ver qué páginas ayudan? Hasta que elija, solo cuenta visitas de forma anónima, sin cookies.", "Privacidad", "Aceptar", "Rechazar", "Configuración de cookies"],
    pt: ["Podemos usar os cookies do Google Analytics para ver quais páginas ajudam? Até você escolher, ele só conta visitas de forma anônima, sem cookies.", "Privacidade", "Aceitar", "Recusar", "Configurações de cookies"],
    ru: ["\u041c\u043e\u0436\u043d\u043e \u043d\u0430\u043c \u0438\u0441\u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u0442\u044c cookies Google Analytics, \u0447\u0442\u043e\u0431\u044b \u0432\u0438\u0434\u0435\u0442\u044c, \u043a\u0430\u043a\u0438\u0435 \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u044b \u043f\u043e\u043b\u0435\u0437\u043d\u044b? \u041f\u043e\u043a\u0430 \u0432\u044b \u043d\u0435 \u0432\u044b\u0431\u0440\u0430\u043b\u0438, \u043e\u043d \u0441\u0447\u0438\u0442\u0430\u0435\u0442 \u043f\u043e\u0441\u0435\u0449\u0435\u043d\u0438\u044f \u0442\u043e\u043b\u044c\u043a\u043e \u0430\u043d\u043e\u043d\u0438\u043c\u043d\u043e, \u0431\u0435\u0437 cookies.", "\u041a\u043e\u043d\u0444\u0438\u0434\u0435\u043d\u0446\u0438\u0430\u043b\u044c\u043d\u043e\u0441\u0442\u044c", "\u041f\u0440\u0438\u043d\u044f\u0442\u044c", "\u041e\u0442\u043a\u043b\u043e\u043d\u0438\u0442\u044c", "\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438 cookies"],
    uk: ["\u0427\u0438 \u043c\u043e\u0436\u0435\u043c\u043e \u043c\u0438 \u0432\u0438\u043a\u043e\u0440\u0438\u0441\u0442\u043e\u0432\u0443\u0432\u0430\u0442\u0438 cookies Google Analytics, \u0449\u043e\u0431 \u0431\u0430\u0447\u0438\u0442\u0438, \u044f\u043a\u0456 \u0441\u0442\u043e\u0440\u0456\u043d\u043a\u0438 \u043a\u043e\u0440\u0438\u0441\u043d\u0456? \u0414\u043e\u043a\u0438 \u0432\u0438 \u043d\u0435 \u043e\u0431\u0440\u0430\u043b\u0438, \u0432\u0456\u043d \u0440\u0430\u0445\u0443\u0454 \u0432\u0456\u0434\u0432\u0456\u0434\u0443\u0432\u0430\u043d\u043d\u044f \u043b\u0438\u0448\u0435 \u0430\u043d\u043e\u043d\u0456\u043c\u043d\u043e, \u0431\u0435\u0437 cookies.", "\u041a\u043e\u043d\u0444\u0456\u0434\u0435\u043d\u0446\u0456\u0439\u043d\u0456\u0441\u0442\u044c", "\u041f\u0440\u0438\u0439\u043d\u044f\u0442\u0438", "\u0412\u0456\u0434\u0445\u0438\u043b\u0438\u0442\u0438", "\u041d\u0430\u043b\u0430\u0448\u0442\u0443\u0432\u0430\u043d\u043d\u044f cookies"],
    zh: ["我们可以使用 Google Analytics 的 Cookie 来了解哪些页面有用吗？在您选择之前，它只会匿名统计访问量，不使用 Cookie。", "隐私", "接受", "拒绝", "Cookie 设置"],
    hi: ["क्या हम यह देखने के लिए Google Analytics कुकीज़ का उपयोग कर सकते हैं कि कौन-से पेज काम आते हैं? आपके चुनने तक यह बिना कुकीज़ के, केवल गुमनाम रूप से विज़िट गिनता है।", "गोपनीयता", "स्वीकार करें", "अस्वीकार करें", "कुकी सेटिंग्स"],
    sw: ["Je, tunaweza kutumia vidakuzi vya Google Analytics kuona ni kurasa zipi zinasaidia? Hadi uchague, inahesabu tu ziara bila kutaja jina, bila vidakuzi.", "Faragha", "Kubali", "Kataa", "Mipangilio ya vidakuzi"],
    fil: ["Maaari ba naming gamitin ang mga cookie ng Google Analytics para makita kung aling mga pahina ang nakakatulong? Hangga’t hindi ka pumipili, nagbibilang lang ito ng mga pagbisita nang hindi nakikilala, walang cookie.", "Privacy", "Tanggapin", "Tanggihan", "Cookie settings"],
    ar: ["هل يمكننا استخدام ملفات تعريف ارتباط Google Analytics لنرى أي الصفحات مفيدة؟ إلى أن تختار، يحصي الزيارات بشكل مجهول فقط، بلا ملفات تعريف ارتباط.", "الخصوصية", "قبول", "رفض", "إعدادات ملفات تعريف الارتباط"],
    bn: ["কোন পাতা সাহায্য করছে তা দেখতে আমরা কি Google Analytics কুকি ব্যবহার করতে পারি? আপনি বেছে নেওয়ার আগে এটি শুধু কুকি ছাড়া নামহীনভাবে ভিজিট গোনে।", "গোপনীয়তা", "গ্রহণ করুন", "প্রত্যাখ্যান করুন", "কুকি সেটিংস"],
    id: ["Bolehkah kami memakai cookie Google Analytics untuk melihat halaman mana yang membantu? Sebelum Anda memilih, ia hanya menghitung kunjungan secara anonim, tanpa cookie.", "Privasi", "Terima", "Tolak", "Pengaturan cookie"],
    ur: ["کیا ہم Google Analytics کی کوکیز استعمال کر سکتے ہیں تاکہ دیکھ سکیں کون سے صفحات مفید ہیں؟ جب تک آپ نہ چنیں، یہ وزٹس صرف گمنام طور پر گنتا ہے، کوکیز کے بغیر۔", "رازداری", "قبول کریں", "مسترد کریں", "کوکی سیٹنگز"],
    fr: ["Pouvons-nous utiliser les cookies de Google Analytics pour voir quelles pages sont utiles ? Tant que vous n’avez pas choisi, il compte seulement les visites de façon anonyme, sans cookies.", "Confidentialité", "Accepter", "Refuser", "Paramètres des cookies"],
    de: ["Dürfen wir Cookies von Google Analytics verwenden, um zu sehen, welche Seiten helfen? Bis zu Ihrer Wahl zählt es Besuche nur anonym, ohne Cookies.", "Datenschutz", "Akzeptieren", "Ablehnen", "Cookie-Einstellungen"],
    ja: ["どのページが役立っているかを知るために Google Analytics の Cookie を使ってもよいですか？選択するまでは、Cookie を使わず匿名で訪問数を数えるだけです。", "プライバシー", "同意する", "拒否する", "Cookie 設定"],
    ko: ["어떤 페이지가 도움이 되는지 확인하기 위해 Google Analytics 쿠키를 사용해도 될까요? 선택하실 때까지는 쿠키 없이 익명으로 방문 수만 집계합니다.", "개인정보", "동의", "거부", "쿠키 설정"],
    vi: ["Chúng tôi có thể dùng cookie của Google Analytics để xem trang nào hữu ích không? Cho đến khi bạn chọn, nó chỉ đếm lượt truy cập ẩn danh, không dùng cookie.", "Quyền riêng tư", "Đồng ý", "Từ chối", "Cài đặt cookie"],
    ha: ["Za mu iya amfani da kukis na Google Analytics don ganin waɗanne shafuka ne ke taimakawa? Har sai kun zaɓa, yana ƙirga ziyara ne kawai ba tare da sanin ko wane ne ba, babu kukis.", "Sirri", "Karɓa", "Ƙi", "Saitunan kukis"],
    am: ["የትኞቹ ገጾች እንደሚጠቅሙ ለማየት የ Google Analytics ኩኪዎችን መጠቀም እንችላለን? እስኪመርጡ ድረስ ኩኪ ሳይጠቀም ጉብኝቶችን ማንነት ሳይለይ ብቻ ይቆጥራል።", "ግላዊነት", "ተቀበል", "አትቀበል", "የኩኪ ቅንብሮች"]
  };
  var lang = (d.documentElement.lang || "en").split("-")[0].toLowerCase(), t = T[lang] || T.en;
  if (!T[lang]) lang = "en";
  var privacy = (lang == "en" || lang == "vi" || lang == "ha" || lang == "am" ? "" : "/" + lang) + "/privacy/#analytics";   // vi ha am: home and About only (Z-1842)

  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  w.gtag = gtag;
  var no = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  gtag("consent", "default", mix(no, { analytics_storage: "denied", region: EEA }));
  gtag("consent", "default", mix(no, { analytics_storage: "granted" }));

  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  // Consent Mode v2 "advanced" (14.10.2026, owner: "as the best do today"): the tag loads for everyone. Until "Accept"
  // in the EEA/UK/CH — and after "Decline" — analytics_storage stays denied: Google gets cookieless pings only (no _ga
  // cookie, no identifier) and models those visits; "Accept" turns cookies on.
  var loaded = false;
  function tag() {
    if (loaded) return;
    loaded = true;
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    gtag("config", ID2, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = d.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    d.head.appendChild(s);
  }
  function load() {
    gtag("consent", "update", { analytics_storage: "granted" });
    tag();
  }
  function off() {
    gtag("consent", "update", { analytics_storage: "denied" });
    // the _ga cookies Google Analytics set (on .polyhelper.ai and on the bare host)
    d.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (!/^_ga/.test(n)) return;
      [location.hostname, "." + location.hostname.replace(/^www\./, "")].forEach(function (h) {
        d.cookie = n + "=; Max-Age=0; path=/; domain=" + h;
      });
      d.cookie = n + "=; Max-Age=0; path=/";
    });
  }

  var bar, pad;
  function show(on) {
    // the page gets room at the bottom for the banner, so it never sits on top of the last lines
    if (on) { pad = d.body.style.paddingBottom; bar.hidden = false; d.body.style.paddingBottom = bar.offsetHeight + 24 + "px"; }
    else { bar.hidden = true; d.body.style.paddingBottom = pad || ""; }
  }
  function banner() {
    if (bar) return show(true);
    var css = d.createElement("style");
    css.textContent = "#ph-consent{position:fixed;left:8px;right:8px;bottom:8px;z-index:50;max-width:none;margin:0 auto;padding:7px 9px;border-radius:10px;background:#fff;color:#1d1d1f;box-shadow:0 2px 16px rgba(0,0,0,.2);font:12px/1.3 system-ui,sans-serif;display:flex;align-items:center;gap:8px}#ph-consent[hidden]{display:none}#ph-consent p{margin:0;flex:1;min-width:0}#ph-consent a{color:inherit}#ph-consent div{display:flex;flex-direction:column;gap:4px;flex:0 0 auto}#ph-consent button{min-height:30px;padding:3px 12px;border:1px solid currentColor;border-radius:7px;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap}#ph-consent button:focus-visible{outline:2px solid #667eea;outline-offset:2px}@media(min-width:720px){#ph-consent{left:12px;right:12px;bottom:12px;max-width:1256px;font-size:12.5px;padding:6px 12px}#ph-consent div{flex-direction:row;gap:8px}}@media(prefers-color-scheme:dark){#ph-consent{background:#1d1d1f;color:#f5f5f7}}";
    d.head.appendChild(css);
    bar = d.createElement("section");
    bar.id = "ph-consent";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", t[4]);
    bar.innerHTML = '<p></p><div><button type="button" data-v="granted"></button><button type="button" data-v="denied"></button></div>';
    var p = bar.firstChild, a = d.createElement("a");
    p.textContent = t[0] + " ";
    a.href = privacy;
    a.textContent = t[1];
    p.appendChild(a);
    var b = bar.getElementsByTagName("button");
    b[0].textContent = t[2];
    b[1].textContent = t[3];
    bar.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) return;
      put(v);
      show(false);
      v == "granted" ? load() : (tag(), off());
    });
    d.body.appendChild(bar);
    show(true);
  }

  function settingsLink() {
    // The button lives only where a page asks for it (the privacy page): <p data-cookie-settings></p>. Not in the footer.
    var spot = d.querySelector("[data-cookie-settings]");
    if (!spot || spot.querySelector(".ph-cookie-settings")) return;
    var btn = d.createElement("button");
    btn.type = "button";
    btn.className = "ph-cookie-settings";
    btn.textContent = t[4];
    btn.style.cssText = "background:none;border:0;padding:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer";
    btn.addEventListener("click", banner);
    spot.appendChild(btn);
  }

  function start(country) {
    var c = get();
    if (c == "granted") return load();
    if (c == "denied") { tag(); return off(); }
    if (country && EEA.indexOf(country) < 0) return load();
    tag();
    banner();
  }

  // Our own visits never reach Analytics (owner, 15.10.2026): a browser opened once with ?team=1 stays marked
  // (localStorage "ph-team"; ?team=0 clears it), and a browser driven by a program (navigator.webdriver, headless —
  // the Trends engine, our checks) is skipped always. No address is written here: the code is public.
  function ours() {
    try {
      var m = /[?&]team=([01])/.exec(location.search);
      if (m) m[1] == "1" ? localStorage.setItem("ph-team", "1") : localStorage.removeItem("ph-team");
      if (localStorage.getItem("ph-team") == "1") return true;
    } catch (e) {}
    return !!navigator.webdriver || /Headless/.test(navigator.userAgent);
  }

  function run() {
    settingsLink();
    if (ours()) return;
    var c = get();
    if (c) return start(null);
    var done = false, finish = function (country) { if (!done) { done = true; start(country); } };
    setTimeout(function () { finish(null); }, 2500);
    try {
      fetch("/cdn-cgi/trace", { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; })
        .then(function (s) { var m = /(^|\n)loc=([A-Z]{2})/.exec(s); finish(m ? m[2] : null); }, function () { finish(null); });
    } catch (e) { finish(null); }
  }
  d.readyState == "loading" ? d.addEventListener("DOMContentLoaded", run) : run();
})();
