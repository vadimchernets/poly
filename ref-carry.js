/* Carries the visit source (?ref= / ?utm_source=) to /app/beta/ links on any page. Static file: no cookies, no server calls. */
(function () {
    var src = "";
    try {
      var q = new URLSearchParams(location.search);
      src = (q.get("ref") || q.get("utm_source") || "").toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40);
      if (!src && /(^|\/)app\/beta\/?$/.test(location.pathname) && document.referrer) {
        /* /research/ pages carry no scripts, so a link from there arrives without ?ref=; the same-origin Referer still holds the full URL */
        try {
          var r = new URL(document.referrer);
          if (r.hostname === location.hostname) {
            var rq = new URLSearchParams(r.search);
            src = (rq.get("ref") || rq.get("utm_source") || "").toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40);
          }
        } catch (e) {}
      }
      if (src) { try { sessionStorage.setItem("poly_ref", src); window.polyRef = src; } catch (e) {} }
      else { try { src = sessionStorage.getItem("poly_ref") || ""; } catch (e) {} }
      /* Z-4476 (addendum 2, 6): the partner number of polyhelper.ai/<number> lives 30 days in the cookie poly_ref — /pay/ (custom_data.ref) and the
         Google Play badges take it later too */
      if (!src) {
        try {
          var ck = /(?:^|;\s*)poly_ref=([1-9][0-9]{4,7})(?:;|$)/.exec(document.cookie || "");
          if (ck) { src = ck[1]; window.polyRef = src; try { sessionStorage.setItem("poly_ref", src); } catch (e2) {} }
        } catch (e) {}
      }
      if (!src) return;
      /* Z-4405: a partner code (3-12 letters/digits, no separators) rides to the Google Play badges as the Install Referrer (referrer=ref%3D<CODE>);
         the App Store has no such door — iPhone gets the code from /r/<code> (clipboard). */
      if (/^[a-z0-9]{3,12}$/.test(src)) {
        var ps = document.querySelectorAll('a[href*="play.google.com/store/apps/details?id=ai.polyhelper."]');
        for (var j = 0; j < ps.length; j++) {
          try {
            var pu = new URL(ps[j].getAttribute("href"), location.href);
            if (pu.searchParams.get("referrer")) continue;
            pu.searchParams.set("referrer", "ref=" + src.toUpperCase());
            ps[j].setAttribute("href", pu.href);
          } catch (e) {}
        }
      }
      var as = document.querySelectorAll("a[href]");
      for (var i = 0; i < as.length; i++) {
        var u = new URL(as[i].getAttribute("href"), location.href);
        if (u.hostname !== location.hostname || !/(^|\/)app\/beta\/?$/.test(u.pathname)) continue;
        if (u.searchParams.get("ref") || u.searchParams.get("utm_source")) continue;
        u.searchParams.set("ref", src);
        as[i].setAttribute("href", u.pathname + u.search + u.hash);
      }
    } catch (e) {}
})();
