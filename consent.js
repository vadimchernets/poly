/* Site analytics without cookies and without any banner (owner, 08.12.2026: "I don't want it to appear on our site at all").
   One file for every page: scripts/site-consent.py puts <script src="/consent.js?v=…" defer> before </head> of each
   published page. The file name is kept so that no page has to change. Rules:
   - Google Analytics 4 with Consent Mode v2: ad_storage, ad_user_data, ad_personalization, analytics_storage are denied
     by default everywhere, so gtag sends cookieless pings only (gcs=G100): no _ga cookie, no identifier.
   - Cloudflare Web Analytics (cookieless) is added from here too (public site token; skipped if Cloudflare already put its beacon in the page).
   - No banner, no choice, no "Cookie settings".
   - Our own visits never reach the counters (owner, 15.10.2026): a browser opened once with ?team=1 stays marked
     (localStorage "ph-team"; ?team=0 clears it), and a browser driven by a program (navigator.webdriver, headless) is skipped.
     No address is written here: the code is public. */
(function () {
  var ID = "G-M66DN2RV52", ID2 = "G-R7RFSMKXFD", CF_TOKEN = "5e7cc0c5f5f54063858ade362b2d9153", w = window, d = document;

  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  w.gtag = gtag;
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });

  function ours() {
    var m = /[?&](?:team|ours)=([01])(?:&|$)/.exec(location.search);
    try {
      if (m) m[1] == "1" ? localStorage.setItem("ph-team", "1") : localStorage.removeItem("ph-team");
      if (localStorage.getItem("ph-team") == "1") return true;
    } catch (e) {}
    return !!(m && m[1] === '1') || !!navigator.webdriver || /Headless|PolyOurs/.test(navigator.userAgent);
  }

  function tag() {
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    gtag("config", ID2, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = d.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    d.head.appendChild(s);
    if (CF_TOKEN && !d.querySelector("script[src*=\"cloudflareinsights.com/beacon\"]")) {
      var b = d.createElement("script");
      b.defer = true;
      b.src = "https://static.cloudflareinsights.com/beacon.min.js";
      b.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_TOKEN }));
      d.head.appendChild(b);
    }
  }

  if (!ours()) tag();
})();
