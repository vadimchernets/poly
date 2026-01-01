/* Poly — copy buttons. One file, nothing external, nothing sent anywhere. */
(function () {
  "use strict";

  function textOf(el) {
    // Inside <pre> the text sits as-is; for everything else we take the visible text.
    return el.textContent.replace(/ /g, " ");
  }

  function selectNode(el) {
    try {
      var sel = window.getSelection();
      var range = document.createRange();
      range.selectNodeContents(el);
      sel.removeAllRanges();
      sel.addRange(range);
      return true;
    } catch (e) {
      return false;
    }
  }

  function legacyCopy(text, sourceEl) {
    // Fallback path: hide the text in a field, select it, and ask the browser to copy it.
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "readonly");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    var done = false;
    try {
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      done = document.execCommand("copy");
    } catch (e) {
      done = false;
    }
    document.body.removeChild(ta);
    if (!done && sourceEl) {
      // Didn't work at all — reveal the text and select it so the person can press Ctrl+C themselves.
      var box = sourceEl.closest ? sourceEl.closest("details") : null;
      if (box) { box.open = true; }
      done = selectNode(sourceEl) ? "selected" : false;
    }
    return done;
  }

  function say(button, message) {
    var status = document.getElementById(button.getAttribute("aria-describedby"));
    if (status) { status.textContent = message; }
  }

  function flash(button, label) {
    var original = button.getAttribute("data-label");
    if (original === null) {
      original = button.textContent;
      button.setAttribute("data-label", original);
    }
    button.textContent = label;
    window.clearTimeout(button._backTimer);
    button._backTimer = window.setTimeout(function () {
      button.textContent = original;
    }, 5000);
  }

  function wire(button) {
    var target = document.querySelector(button.getAttribute("data-copy-target"));
    if (!target) { return; }

    button.addEventListener("click", function () {
      var text = textOf(target);
      var okWord = button.getAttribute("data-copied") || "OK";
      var failWord = button.getAttribute("data-fallback") || "";

      function ok() {
        flash(button, okWord);
        say(button, okWord);
      }

      function fallback() {
        var r = legacyCopy(text, target);
        if (r === true) {
          ok();
        } else if (r === "selected") {
          say(button, failWord);
        } else {
          var box = target.closest ? target.closest("details") : null;
          if (box) { box.open = true; }
          say(button, failWord);
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, fallback);
      } else {
        fallback();
      }
    });
  }

  var buttons = document.querySelectorAll("button.copy[data-copy-target]");
  for (var i = 0; i < buttons.length; i++) { wire(buttons[i]); }
})();
