/* Click-to-play YouTube for the Duo demo: the cover is a plain link to YouTube (works without JS); a click puts in the
   youtube-nocookie player and starts it (the visitor's own click, no autoplay on load). Same player/URL form as the trends pages. */
(function () {
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest(".yt-lite a") : null;
    if (!a) return;
    var box = a.parentNode, id = box.getAttribute("data-yt");
    if (!/^[A-Za-z0-9_-]{11}$/.test(id || "")) return;
    e.preventDefault();
    var L = (box.getAttribute("data-lang") || "en"), f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&playsinline=1&autoplay=1&hl=" + L + "&cc_lang_pref=" + L;
    f.title = a.getAttribute("aria-label") || "";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    box.innerHTML = "";
    box.appendChild(f);
    f.focus();
  });
})();
