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
  // Two tabs, always on the page (З-2511): a person who comes straight to /go with Codex finds its steps without the phone's link.
  var tabs = document.createElement("p");
  tabs.className = "buttons helper-tabs";
  var names = { claude: "Claude", codex: "Codex (ChatGPT)" };
  function pick(which) {
    for (var j = 0; j < ways.length; j++) { ways[j].hidden = ways[j].getAttribute("data-ai") !== which; }
    var bs = tabs.querySelectorAll("button");
    for (var b = 0; b < bs.length; b++) { bs[b].setAttribute("aria-pressed", bs[b].getAttribute("data-ai") === which ? "true" : "false"); }
  }
  ["claude", "codex"].forEach(function (k) {
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "copy"; btn.setAttribute("data-ai", k); btn.textContent = names[k];
    btn.addEventListener("click", function () { pick(k); });
    tabs.appendChild(btn);
  });
  if (ways.length) { ways[0].parentNode.insertBefore(tabs, ways[0]); }
  pick(ai);
})();
