/* Poly — the helper block of polyhelper.ai/<lang>/go (council 25.11.2026, the install-AI council C6/E; site/build-install.py).
   The phone's link ends with #k=<pair>&ai=<ai>: ai=codex shows the ChatGPT steps (Work, then Codex), anything else — Claude
   (Cowork, then "</> Code"). The part after # never leaves this browser. */
(function () {
  "use strict";
  var box = document.getElementById("helper");
  if (!box) { return; }
  var ai = "claude";
  var h = (location.hash || "").replace(/^#/, "").split("&");
  for (var i = 0; i < h.length; i++) {
    var kv = h[i].split("=");
    if (decodeURIComponent(kv[0] || "") === "ai" && decodeURIComponent(kv.slice(1).join("=") || "").toLowerCase() === "codex") { ai = "codex"; }
  }
  var ways = box.querySelectorAll(".helper-way");
  for (var j = 0; j < ways.length; j++) { ways[j].hidden = ways[j].getAttribute("data-ai") !== ai; }
})();
