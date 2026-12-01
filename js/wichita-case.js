/* wichita-case.js — wires the bifid exhibit's "Analyst's assumptions" panel
   (#wichita-case-file) to the pure functions in bifid-math.js. All cipher
   logic lives in BifidMath; this file only reads the controls and writes the
   aria-live readout. */
(function () {
  "use strict";
  function mount(doc, B) {
    var form = doc.getElementById("wichita-controls");
    if (!form || !B) return;
    var $ = function (id) { return doc.getElementById(id); };

    function assumptions() {
      var square = form.querySelector('input[name="wichita-square"]:checked');
      var order = form.querySelector('input[name="wichita-order"]:checked');
      return {
        raderSquare: !!square && square.value === "rader",
        colRow: !!order && order.value === B.COL_ROW,
        restoreP: $("wichita-restore-p").checked,
        lineBreak: $("wichita-line-break").checked
      };
    }

    function render() {
      var a = assumptions();
      var r = B.analyse(a);
      var W = B.WICHITA;
      $("wichita-ct1").textContent = a.restoreP ? W.firstCorrected : W.first;
      $("wichita-ct2").textContent = a.lineBreak
        ? W.second.slice(0, W.lineLength) + " | " + W.second.slice(W.lineLength)
        : W.second;
      $("wichita-pt1").textContent = r.first;
      $("wichita-pt2").textContent = r.second;
      // Each message has its own lock: say which one is open, in words as well
      // as a symbol, so the live region announces it plainly.
      [[r.firstReads, "wichita-status1", W.plaintexts[0]], [r.secondReads, "wichita-status2", W.plaintexts[1]]]
        .forEach(function (m) {
          var el = $(m[1]);
          el.dataset.reads = String(m[0]);
          el.textContent = m[0] ? "✓ Readable: " + m[2] : "✗ Still scrambled";
        });
      var verdict = $("wichita-verdict");
      verdict.dataset.solved = String(r.solved);
      verdict.textContent = r.solved
        ? "Both groups read: " + W.plaintexts[0] + " / " + W.plaintexts[1] + ". Every assumption now matches what the writer actually did."
        : (r.firstReads || r.secondReads
          ? "One message is open, the other is still locked. Both read only when every assumption matches what the writer actually did."
          : "No readable plaintext yet. Both groups read only when every assumption matches what the writer actually did.");
    }

    form.addEventListener("change", render);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    render();
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { mount: mount };
  else if (typeof document !== "undefined") {
    var run = function () { mount(document, window.BifidMath); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
    else run();
  }
})();
