/* Poly — the install block of polyhelper.ai/<lang>/go (council 24.11.2026, plan 2.1-2.3; site/build-install.py).
   The phone sends one link: /<lang>/go#k=<pair>&ai=<ai>. The part after # never leaves this browser. This script reads
   it, picks the computer's system, and makes the installer file right here, with the language, the AI and the pair
   inside: Windows — "Install Poly.cmd", Linux — install-poly.sh. Each of them runs the one line below (install.sh /
   install.ps1 from polyhelper.ai). Nothing is sent anywhere.
   Mac (decision R-020, 29.11.2026): the signed and notarized «Install Poly.app» from /dl/mac/install-poly-<lang>.zip — the
   app is named in the page's language and reads the language from its name; a link with a pair also shows
   poly-install://setup?lang=…&ai=…&k=…, which hands the pair and the AI to the app (scripts/mac-installer/). */
(function () {
  "use strict";
  var box = document.getElementById("install");
  if (!box) { return; }
  var lang = box.getAttribute("data-lang") || "en";
  var AIS = ["claude", "codex", "opencode", "gemini", "grok", "kimi", "auto"];
  // the languages site/dl/mac/ has a zip for (scripts/mac-installer/build.sh, config/languages.json; site/check-site.sh compares)
  var MAC_ZIPS = ["en", "zh", "hi", "es", "ar", "fr", "bn", "pt", "ru", "id", "ur", "de", "ja", "ko", "uk", "sw", "fil", "vi", "ha", "am", "tr", "th", "ms", "uz", "pl", "cs", "ro", "sk", "nl", "bg", "it", "el"];

  function fromHash() {
    var out = { k: "", ai: "auto" };
    var h = (location.hash || "").replace(/^#/, "").split("&");
    for (var i = 0; i < h.length; i++) {
      var kv = h[i].split("=");
      var key = decodeURIComponent(kv[0] || ""), val = decodeURIComponent(kv.slice(1).join("=") || "");
      if (key === "k") { out.k = val.replace(/[^0-9A-Za-z-]/g, "").slice(0, 64); }
      if (key === "ai") { val = val.toLowerCase(); out.ai = AIS.indexOf(val) >= 0 ? val : (val === "agy" ? "gemini" : "auto"); }
    }
    return out;
  }

  function systemOf() {
    var ua = (navigator.userAgent || "") + " " + (navigator.platform || "");
    var uad = navigator.userAgentData && navigator.userAgentData.platform ? navigator.userAgentData.platform : "";
    var cros = /CrOS/.test(ua);   // Chromebook: Linux must be turned on first (data-cros step on #poly-open)
    var touchMac = /Mac/.exec(ua) && navigator.maxTouchPoints > 1;
    if (/Android|iPhone|iPad|iPod/i.exec(ua) || touchMac) { return "phone"; }
    if (cros) { return "cros"; }
    if (/Win/i.exec(uad + " " + ua)) { return "win"; }
    if (/Mac/i.exec(uad + " " + ua)) { return "mac"; }
    return "linux";
  }

  function isSafari() {
    var ua = navigator.userAgent || "";
    return /Safari\//.test(ua) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS|OPR|Brave|YaBrowser/.test(ua);
  }

  var onLinux = false;   // set by show()
  function lineSh(p) {
    // Z-3657: a fresh Ubuntu desktop has no curl (wget it has): on Linux the line takes whichever there is
    var u = "https://vadimchernets.github.io/poly/install.sh", get = onLinux ? "(if command -v curl >/dev/null 2>&1; then curl -fsSL " + u + "; else wget -qO- " + u + "; fi)" : "curl -fsSL " + u;
    return get + " | sh -s -- --lang " + lang + " --ai " + p.ai + (p.k ? " --pair " + p.k : "");
  }
  function linePs(p) {
    return "$env:POLY_LANG='" + lang + "'; $env:POLY_AI='" + p.ai + "'; $env:POLY_PAIR='" + p.k + "'; irm https://vadimchernets.github.io/poly/install.ps1 | iex";
  }

  function macPairLink(p) {
    return "poly-install://setup?lang=" + lang + "&ai=" + encodeURIComponent(p.ai) + "&k=" + encodeURIComponent(p.k);
  }

  function installer(os, p) {
    if (os === "win") {
      // council INSTALL-NEWCOMER-2911 (five families + the follow-up of three): no -ExecutionPolicy Bypass - the policy guards .ps1
      // files, not the text iex runs, and Bypass is what antivirus heuristics read as a trojan's handwriting
      var cmd = "@echo off\r\npowershell -NoProfile -Command \"" + linePs(p) + "\"\r\npause\r\n";
      return { name: "Install Poly.cmd", blob: new Blob([cmd], { type: "application/octet-stream" }) };
    }
    var sh = "#!/bin/sh\n" + lineSh(p) + "\n";
    return { name: "install-poly.sh", blob: new Blob([sh], { type: "application/x-sh" }) };
  }

  var dl = document.getElementById("poly-dl");
  var hint = document.getElementById("poly-hint");
  var phone = document.getElementById("poly-phone");
  var lineEl = document.getElementById("poly-line");
  var aiSh = document.getElementById("poly-ai-sh");
  var aiPs = document.getElementById("poly-ai-ps");
  var url = null;
  var downloaded = false;   // «Download» was pressed: the «Link with your phone» step appears

  var lastOs = "";   // the system shown now: the free way keeps the choice of the person
  function show(os) {
    var p = fromHash(); lastOs = os;
    var shown = os === "phone" ? "mac" : (os === "cros" ? "linux" : os);
    onLinux = shown === "linux";
    var gm = document.getElementById("go-more"); if (gm && (onLinux || p.ai === "opencode")) { gm.open = true; }   // a downloaded .sh opens in a text editor: the Terminal way is open at once
    // Z-3661: a phone installs nothing itself — it sends the link to the computer; the download and its hints are for a computer
    var onPhone = systemOf() === "phone";
    if (phone) { phone.hidden = !onPhone; }
    ["poly-hint", "poly-guard", "go-more"].forEach(function (id) { var x = document.getElementById(id); if (x) { x.hidden = onPhone; } });
    // the free way (#ai=opencode, no pair): the signed installers take no AI from the page, so the ready line stands instead of the download
    var free = p.ai === "opencode" && !p.k && !onPhone && !onLinux;
    if (dl) { dl.parentNode.hidden = onPhone || free; }
    ["poly-hint", "poly-guard"].forEach(function (id) { var y = document.getElementById(id); if (y && free) { y.hidden = true; } });
    if (lineEl) { lineEl.textContent = shown === "win" ? linePs(p) : lineSh(p); }
    if (p.k && aiSh) { aiSh.textContent = lineSh(p); }
    if (p.k && aiPs) { aiPs.textContent = linePs(p); }
    // council MAC-TRANSITION 01.12.2026 (check round, Opus 4): Safari's steps only in Safari; Chrome, Firefox, Edge — the other text
    var hk = shown === "mac" && os !== "phone" && !isSafari() ? "data-mac-other" : "data-" + shown;
    if (hint) { hint.textContent = hint.getAttribute(hk) || hint.getAttribute("data-" + shown) || hint.textContent; }
    var how = document.getElementById("poly-open");   // council INSTALL-NEWCOMER-2911: how to open PowerShell / Terminal, for this system only
    if (how) { how.textContent = os === "phone" ? "" : (how.getAttribute(os === "cros" ? "data-cros" : "data-" + shown) || ""); how.hidden = !how.textContent; }
    var lead = document.getElementById("poly-lead");   // council 27.11.2026 (MOVE-TO-LAPTOP-2611, second): the promise to link the phone only when the link carries a key
    if (lead && p.k && lead.getAttribute("data-key")) { lead.textContent = lead.getAttribute("data-key"); }
    // council 26.11 (MOVE-TO-LAPTOP-2611): the button names this computer's system; the picture of its one window
    if (dl && dl.getAttribute("data-" + shown)) { dl.textContent = dl.getAttribute("data-" + shown); }
    var figs = document.querySelectorAll(".os-fig");
    for (var f = 0; f < figs.length; f++) { figs[f].hidden = onPhone || free || figs[f].getAttribute("data-for") !== shown; }
    var macPair = document.getElementById("poly-mac-pair");
    if (macPair) {
      macPair.hidden = !((shown === "mac" || shown === "win") && os !== "phone" && p.k && downloaded);   // the last step: after «Download»
      var when = macPair.querySelector("p.small");   // the Mac hint has steps 1-3 and this is «4.»; the Windows hint has no numbers
      if (when) {
        if (!when.getAttribute("data-when")) { when.setAttribute("data-when", when.textContent); }
        var wt = when.getAttribute("data-when");
        when.textContent = shown === "win" ? wt.replace(/^\s*[0-9\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u09e6-\u09ef]+\s*[.)\u3001\uff0e\u06d4]?\s*/, "") : wt;
      }
      var a = macPair.querySelector("a");
      if (a) { a.setAttribute("href", p.k ? macPairLink(p) : "#install"); }
    }
    if (dl && shown === "mac") {
      if (url) { URL.revokeObjectURL(url); url = null; }
      // council MAC-TRANSITION 01.12.2026 (follow-up): a site language without its own Mac zip gets the English one, never a 404
      var zl = MAC_ZIPS.indexOf(lang) >= 0 ? lang : "en";
      dl.href = "/dl/mac/install-poly-" + zl + ".zip";
      dl.setAttribute("download", "install-poly-" + zl + ".zip");
    } else if (dl && shown === "win") {
      // Z-1717: the signed Install Poly.exe (Azure Artifact Signing); the exe reads its language from its name
      if (url) { URL.revokeObjectURL(url); url = null; }
      // 27.12.2026: the exe is built for the same languages as the Mac zip; a newer site language gets the English one, never a 404
      var wl = MAC_ZIPS.indexOf(lang) >= 0 ? lang : "en";
      dl.href = "/dl/win/install-poly-" + wl + ".exe";
      dl.setAttribute("download", "install-poly-" + wl + ".exe");
    } else if (dl && window.Blob && window.URL && window.TextEncoder) {
      var f = installer(shown, p);
      if (url) { URL.revokeObjectURL(url); }
      url = URL.createObjectURL(f.blob);
      dl.href = url;
      dl.setAttribute("download", f.name);
    }
  }

  // council INSTALL-NEWCOMER-2911: the row of eleven languages above the button keeps the phone's link (#k=…&ai=…)
  // (set on load and on every hash change, so a new tab or a copied link carries it too)
  function keepHash() {
    var langs = document.querySelectorAll(".langsel a[hreflang]");
    for (var j = 0; j < langs.length; j++) { langs[j].setAttribute("href", langs[j].getAttribute("href").split("#")[0] + (location.hash || "")); }
  }
  keepHash();
  window.addEventListener("hashchange", keepHash);
  var picks = box.querySelectorAll("a[data-os]");
  for (var i = 0; i < picks.length; i++) {
    picks[i].addEventListener("click", function (ev) { ev.preventDefault(); show(this.getAttribute("data-os")); });
  }
  // Z-3606: the choice at the top (phone / Windows / Mac / Claude Code or Codex): the system is set, the page scrolls to the one button;
  // «already have Claude Code or Codex» opens «Other ways» at the step for a working Claude app
  var gos = document.querySelectorAll("#go-pick a[data-go]");
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  for (var g = 0; g < gos.length; g++) {
    gos[g].addEventListener("click", function (ev) {
      ev.preventDefault();
      var go = this.getAttribute("data-go"), to = phone && !phone.hidden ? phone : dl;
      if (go === "code") {
        // Z-2511: the short path of three steps (Claude Code / Codex tabs, one copy button) instead of the install block
        to = document.getElementById("code-path");
        if (to) { to.hidden = false; } else { to = document.getElementById("helper"); }   // no short path on the page: the helper block
      } else { show(go === "phone" ? systemOf() : go); }
      if (to) {
        to.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: go === "code" ? "start" : "center" });
        if (go !== "code" && dl && dl.focus) { dl.focus({ preventScroll: true }); }
        if (go === "code") { var hh = to.querySelector("h2"); if (hh) { hh.focus({ preventScroll: true }); } }
      }
    });
  }
  // the Claude Code / Codex tabs of the short path
  var cpath = document.getElementById("code-path");
  if (cpath) {
    var pickCode = function (which) {
      var ws = cpath.querySelectorAll("[data-code-way]"), bs = cpath.querySelectorAll("[data-code-ai]"), x;
      for (x = 0; x < ws.length; x++) { ws[x].hidden = ws[x].getAttribute("data-code-way") !== which; }
      for (x = 0; x < bs.length; x++) { bs[x].setAttribute("aria-pressed", bs[x].getAttribute("data-code-ai") === which ? "true" : "false"); }
    };
    var cb = cpath.querySelectorAll("[data-code-ai]");
    for (var q = 0; q < cb.length; q++) { cb[q].addEventListener("click", function () { pickCode(this.getAttribute("data-code-ai")); }); }
    if (location.hash === "#code-path") { cpath.hidden = false; }
  }
  // Z-3657: a button of the home page (Windows, Mac, Linux) opens this page as ?os=...: that system is set, the page goes to the one button
  var asked = (/[?&]os=(win|mac|linux)(&|$)/.exec(location.search) || [])[1] || "";
  function start() {
    var sys = systemOf(); show(asked === "linux" && sys === "cros" ? "cros" : (asked || sys));   // a Chromebook keeps its «turn on Linux first» step
  }
  window.addEventListener("hashchange", start);
  var send = document.getElementById("go-send");
  if (send) {
    send.addEventListener("click", function () {   // the pair key of the link (#k=...) goes along: the computer links with this phone
      var full = location.origin + location.pathname + (location.hash || "");
      if (navigator.share) { navigator.share({ title: "Poly", url: full }).catch(function () {}); return; }
      if (navigator.clipboard) { navigator.clipboard.writeText(full).then(function () { send.textContent = send.getAttribute("data-copied"); }).catch(function () {}); }
    });
  }
  if (dl) {
    dl.addEventListener("click", function () {   // never re-runs show(): the Windows/Linux file's blob URL stays alive for the download
      downloaded = true;
      var m = document.getElementById("poly-mac-pair");
      var sys = systemOf();   // Z-3780: Windows too - its window has no code field, this button carries the pair
      if (m && (sys === "mac" || sys === "win") && fromHash().k && dl.getAttribute("href").indexOf("/dl/" + sys + "/") === 0) { m.hidden = false; }
    });
  }
  // «Install with the free AI»: the same page as /go#ai=opencode (the pair of the link stays), then the ready line in sight
  function toLine() {
    var line = systemOf() === "phone" ? phone : document.getElementById("poly-open");
    if (line) { line.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); }
  }
  var freeBtn = document.getElementById("go-free");
  if (freeBtn) {
    freeBtn.addEventListener("click", function (ev) {
      ev.preventDefault();
      var k = fromHash().k, sys = lastOs;
      location.hash = (k ? "k=" + k + "&" : "") + "ai=opencode";
      setTimeout(function () { show(sys); toLine(); }, 60);
    });
  }
  start();
  if (fromHash().ai === "opencode" && !fromHash().k) { window.addEventListener("load", toLine); }
  if (asked && dl) { window.addEventListener("load", function () { dl.scrollIntoView({ block: "center" }); }); }
})();
