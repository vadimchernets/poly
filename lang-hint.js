/* Language by browser: the root opens the person's language, other pages offer it in one quiet line.
   Owner 01.12.2026 (З-1790): «человек заходил, он определяла его язык и давала ему на его языке… Именно главную».
   - The root https://polyhelper.ai/ is the x-default (hreflang): a language-selector homepage, as Google designed
     x-default for. ONLY there, with no choice saved, the browser's first language that the site has (and that isn't
     English, the root's own) opens at once: location.replace to /<lang>/. Search engines crawl with no Accept-Language
     and render in English, so they get the English root with 200; the HTML is the same for every visitor and crawler.
   - Every other address (/ru/, /de/ …, /duo/, /go/ …) never moves by the browser's language (Bing marked a jump on
     /duo/ «Blocked», 15.11). Homepages show no line; the other pages, when the browser's language differs from the
     page's and the page has a version in it (<link rel="alternate" hreflang>), show ONE quiet line at the top, in the
     PAGE's language, the whole line one link: "This page is also available in other languages (Русский and others)".
   - A click on that line or on any language switcher (a[hreflang], .langsel a) is the person's explicit choice: it is
     kept on this device (localStorage "poly-lang"): the root then opens that choice (English on the root stays English),
     other pages stay and offer it in the line. The automatic root jump saves nothing.
   - × hides the line for this tab. Storage may be blocked: every access is in try/catch and the page works without it.
   check-site 4f runs this file in a fake browser: the jump happens on / only. Sends nothing. */
(function () {
  var KEY = "poly-lang";
  // Each language named in itself (the guessed one goes into the line).
  var NAME = { en: "English", de: "Deutsch", es: "Español", fr: "Français", pt: "Português", ru: "Русский", uk: "Українська",
    hi: "हिन्दी", ja: "日本語", ko: "한국어", zh: "中文", cs: "Čeština", ar: "العربية", bn: "বাংলা",
    id: "Bahasa Indonesia", ur: "اردو", sw: "Kiswahili", fil: "Filipino", vi: "Tiếng Việt", ha: "Hausa", am: "አማርኛ", tr: "Türkçe", th: "ไทย", ms: "Bahasa Melayu", uz: "Oʻzbekcha", el: "Ελληνικά", te: "తెలుగు", mr: "मराठी", ta: "தமிழ்", it: "Italiano", bg: "Български", sk: "Slovenčina", nl: "Nederlands", ro: "Română", pl: "Polski" };
  // [the line with {l} for the guessed language, close label] — in the page's language.
  var T = {
    en: ["This page is also available in other languages ({l} and others)", "Close"],
    de: ["Diese Seite gibt es auch in anderen Sprachen ({l} und weitere)", "Schließen"],
    es: ["Esta página también está disponible en otros idiomas ({l} y otros)", "Cerrar"],
    fr: ["Cette page existe aussi dans d’autres langues ({l} et autres)", "Fermer"],
    pt: ["Esta página também está disponível em outros idiomas ({l} e outros)", "Fechar"],
    ru: ["Эта страница есть и на других языках ({l} и другие)", "Закрыть"],
    uk: ["Ця сторінка доступна й іншими мовами ({l} та інші)", "Закрити"],
    hi: ["यह पेज दूसरी भाषाओं में भी उपलब्ध है ({l} और अन्य)", "बंद करें"],
    sw: ["Ukurasa huu unapatikana pia katika lugha nyingine ({l} na nyinginezo)", "Funga"],
    fil: ["Available din ang pahinang ito sa ibang mga wika ({l} at iba pa)", "Isara"],
    ja: ["このページは他の言語でもご覧いただけます（{l} ほか）", "閉じる"],
    ko: ["이 페이지는 다른 언어로도 볼 수 있습니다 ({l} 외)", "닫기"],
    zh: ["此页面还有其他语言版本（{l} 等）", "关闭"],
    cs: ["Tato stránka je k dispozici i v dalších jazycích ({l} a další)", "Zavřít"],
    ar: ["هذه الصفحة متوفرة أيضًا بلغات أخرى ({l} وغيرها)", "إغلاق"],
    bn: ["এই পাতাটি অন্য ভাষাতেও আছে ({l} এবং আরও)", "বন্ধ করুন"],
    id: ["Halaman ini juga tersedia dalam bahasa lain ({l} dan lainnya)", "Tutup"],
    ur: ["یہ صفحہ دوسری زبانوں میں بھی دستیاب ہے ({l} اور دیگر)", "بند کریں"],
    vi: ["Trang này cũng có bằng các ngôn ngữ khác ({l} và các ngôn ngữ khác)", "Đóng"],
    ha: ["Wannan shafin yana nan a wasu harsuna ma ({l} da sauransu)", "Rufe"],
    am: ["ይህ ገጽ በሌሎች ቋንቋዎችም ይገኛል ({l} እና ሌሎች)", "ዝጋ"],
    tr: ["Bu sayfa başka dillerde de var ({l} ve diğerleri)", "Kapat"],
    th: ["หน้านี้มีภาษาอื่นด้วย ({l} และอื่น ๆ)", "ปิด"],
    ms: ["Halaman ini juga ada dalam bahasa lain ({l} dan banyak lagi)", "Tutup"],
    uz: ["Bu sahifa boshqa tillarda ham bor ({l} va boshqalar)", "Yopish"],
    el: ["Αυτή η σελίδα διατίθεται και σε άλλες γλώσσες ({l} και άλλες)", "Κλείσιμο"],
    te: ["ఈ పేజీ ఇతర భాషల్లోనూ అందుబాటులో ఉంది ({l} తదితర భాషలు)", "మూసివేయండి"],
    mr: ["हे पान इतर भाषांमध्येही उपलब्ध आहे ({l} आणि इतर भाषा)", "बंद करा"],
    ta: ["இந்தப் பக்கம் {l} உள்ளிட்ட பிற மொழிகளிலும் கிடைக்கும்", "மூடுங்கள்"],
    it: ["Questa pagina è disponibile anche in altre lingue ({l} e altre)", "Chiudi"],
    bg: ["Тази страница е достъпна и на други езици ({l} и други)", "Затворете"],
    sk: ["Táto stránka je dostupná aj v ďalších jazykoch ({l} a ďalšie)", "Zavrieť"],
    nl: ["Deze pagina is ook beschikbaar in andere talen ({l} en meer)", "Sluiten"],
    ro: ["Această pagină este disponibilă și în alte limbi ({l} și altele)", "Închideți"],
    pl: ["Ta strona jest dostępna także w innych językach ({l} i innych)", "Zamknij"]
  };
  // Tagalog (tl) is what some browsers report for Filipino: the Filipino pages (fil) serve it (02.12.2026).
  function code(s) { var c = String(s || "").toLowerCase().split(/[-_]/)[0]; return c === "tl" ? "fil" : c; }
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }
  try {
    var path = location.pathname;
    var page = code(document.documentElement.getAttribute("lang")) || "en";
    // The root only: the x-default homepage. Nothing else may jump by the browser's language (check-site 4f).
    var root = path === "/" || path === "/index.html";
    // A homepage: the root or /<the page's own language>/ (not /go/, which is English and only two letters long).
    var home = root || path === "/" + page + "/" || path === "/" + page + "/index.html";
    var alt = {}, links = document.querySelectorAll('link[rel="alternate"][hreflang]'), i;
    for (i = 0; i < links.length; i++) {
      var c = code(links[i].getAttribute("hreflang"));
      if (!c || c === "x" || alt[c]) continue;
      try { alt[c] = new URL(links[i].getAttribute("href"), location.href).pathname; } catch (e) {}
    }
    // The person picks a language (strip, menu or footer list): remembered on this device.
    document.addEventListener("click", function (e) {
      try {
        var a = e.target && e.target.closest && e.target.closest("a[hreflang], .langsel a");
        if (!a) return;
        var l = code(a.getAttribute("hreflang") || a.getAttribute("lang"));
        if (l && NAME[l]) set("localStorage", KEY, l);
      } catch (x) {}
    }, true);
    var keep = location.search + location.hash; // ?ref= and the like travel with the person
    // An explicit, saved choice. Followed on the root only; any other address the person opened (a shared link, a search
    // result) stays as it is and only offers the chosen language in the line.
    var saved = code(get("localStorage", KEY));
    if (root && saved && saved !== page && alt[saved] && alt[saved] !== path) { location.replace(alt[saved] + keep); return; }
    if (saved && saved === page) return; // the person chose this language: no jump, no line
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
    var codes = [];
    for (i = 0; i < list.length; i++) codes.push(code(list[i]));
    // The root, nothing saved: the browser's first language we have, in the browser's order; the page's own (English)
    // met first — stay. Ukrainian ahead of Russian (CLDR dropped the uk-to-ru fallback).
    if (root && !saved) {
      var first = null;
      for (i = 0; i < codes.length; i++) { if (codes[i] === page) break; if (alt[codes[i]]) { first = codes[i]; break; } }
      if (first === "ru" && codes.indexOf("uk") >= 0 && alt.uk) first = "uk";
      if (first && alt[first] !== path) { location.replace(alt[first] + keep); return; }
    }
    if (home) return; // homepages: no line
    if (get("sessionStorage", "poly-lang-strip") === "off") return;
    // The guessed language for the line: the browser's first one we have for this page (Ukrainian ahead of any other).
    // The page's own language met first — the person reads it: no line.
    var guess = (saved && alt[saved] && NAME[saved]) ? saved : null;
    if (!guess && codes.indexOf("uk") >= 0 && page !== "uk" && alt.uk) guess = "uk";
    if (!guess) for (i = 0; i < codes.length; i++) { if (codes[i] === page) break; if (alt[codes[i]] && NAME[codes[i]]) { guess = codes[i]; break; } }
    if (!guess) return;
    var w = T[page] || T.en;
    var show = function () {
      if (!document.body || document.getElementById("lang-strip")) return;
      // Quiet, in the page's own type: its font and colour, a hair-line under it, no bold, no bright colour.
      var bar = document.createElement("div");
      bar.id = "lang-strip";
      bar.setAttribute("data-nosnippet", "");
      bar.style.cssText = "position:relative;z-index:6;display:flex;align-items:center;justify-content:center;gap:6px;" +
        "padding:6px 12px;margin:0;font-family:inherit;font-size:14px;line-height:1.4;font-weight:400;color:inherit;" +
        "background:rgb(127 127 127 / .07);border-bottom:1px solid rgb(127 127 127 / .18)";
      var a = document.createElement("a");
      a.href = alt[guess] + keep;
      a.hreflang = guess;
      a.textContent = w[0].replace("{l}", NAME[guess]);
      a.style.cssText = "min-width:0;color:inherit;opacity:.8;font-weight:400;text-decoration:underline;" +
        "text-decoration-thickness:1px;text-underline-offset:3px";
      var x = document.createElement("button");
      x.type = "button";
      x.textContent = "×";
      x.setAttribute("aria-label", w[1]);
      x.style.cssText = "flex:none;background:none;border:0;color:inherit;opacity:.55;font:inherit;font-size:18px;line-height:1;" +
        "min-width:44px;min-height:44px;margin:-8px 0;padding:0;cursor:pointer";
      x.addEventListener("click", function () { set("sessionStorage", "poly-lang-strip", "off"); bar.remove(); });
      bar.appendChild(a);
      bar.appendChild(x);
      document.body.insertBefore(bar, document.body.firstChild);
    };
    if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
  } catch (e) {}
})();
