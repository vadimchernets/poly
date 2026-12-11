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
      if (!src) return;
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
