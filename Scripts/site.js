/* Site script */
(function () {
  var NS = "http://www.w3.org/2000/svg";

  // Draw pins
  function header(groupId, x, y0, step, labels, labelSide, labelColor, fontSize) {
    var g = document.getElementById(groupId);
    if (!g) return;
    labels.forEach(function (name, i) {
      var y = y0 + i * step;
      var use = document.createElementNS(NS, "use");
      use.setAttribute("href", "#hpin");
      use.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", "#hpin");
      use.setAttribute("x", x); use.setAttribute("y", y);
      g.appendChild(use);
      var t = document.createElementNS(NS, "text");
      t.setAttribute("x", labelSide === "left" ? x - 10 : x + 10);
      t.setAttribute("y", y + 3);
      t.setAttribute("text-anchor", labelSide === "left" ? "end" : "start");
      t.setAttribute("font-family", "JetBrains Mono, monospace");
      t.setAttribute("font-size", fontSize);
      t.setAttribute("fill", labelColor);
      t.textContent = name;
      g.appendChild(t);
    });
  }
  if (document.getElementById("leftHeader")) {
    // ESP32 pins
    header("leftHeader", 52, 100, 17,
      ["EN","VP","VN","D34","D35","D32","D33","D25","D26","D27","D14","D12","D13","GND","VIN"], "right", "#9CA3AF", 7);
    header("rightHeader", 178, 100, 17,
      ["D23","D22","TX0","RX0","D21","D19","D18","D5","TX2","RX2","D4","D2","D15","GND","3V3"], "left", "#9CA3AF", 7);
    header("gyHeader", 446, 158, 14,
      ["VCC","GND","SCL","SDA","XDA","XCL","AD0","INT"], "right", "#DBEAFE", 7.5);
    // Highlight used pins
    var map = { D21: "#93C5FD", SDA: "#FFFFFF", D22: "#FCD34D", SCL: "#FFFFFF", "3V3": "#FCA5A5", VCC: "#FFFFFF", GND: "#E5E7EB" };
    document.querySelectorAll("#rightHeader text, #gyHeader text").forEach(function (t) {
      if (map[t.textContent]) { t.setAttribute("fill", map[t.textContent]); t.setAttribute("font-weight", "700"); }
    });
  }

  // View toggle
  var segButtons = document.querySelectorAll(".seg button[data-view]");
  var zoomBtn = document.getElementById("zoomBtn");
  segButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      segButtons.forEach(function (b) {
        b.classList.toggle("active", b === btn);
        var v = document.getElementById("view-" + b.getAttribute("data-view"));
        if (v) v.classList.toggle("d-none", b !== btn);
      });
      if (zoomBtn) zoomBtn.disabled = btn.getAttribute("data-view") !== "wiring";
    });
  });
  if (zoomBtn) {
    zoomBtn.addEventListener("click", function () {
      var stage = document.getElementById("view-wiring");
      var on = stage.classList.toggle("zoomed");
      zoomBtn.setAttribute("aria-pressed", on);
    });
  }

  // Y and N keys
  var yes = document.getElementById("yesBtn"), no = document.getElementById("noBtn");
  var status = document.getElementById("status");
  function answer(btn, isYes) {
    if (!btn) return;
    btn.classList.add("pressed");
    if (status) status.innerHTML = isYes
      ? '<span style="color:#059669;font-weight:600">Recorded: yes.</span> Loading the next check...'
      : '<span style="color:#DC2626;font-weight:600">Recorded: no.</span> Loading the next check...';
    btn.click();   // send answer
  }
  document.addEventListener("keydown", function (e) {
    if (!yes || !no) return;
    if (e.target.matches("input, textarea, select") || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = (e.key || "").toLowerCase();
    if (k === "y") { e.preventDefault(); answer(yes, true); }
    if (k === "n") { e.preventDefault(); answer(no, false); }
  });

  // Confirm delete
  document.querySelectorAll("[data-confirm]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (!window.confirm(el.getAttribute("data-confirm"))) { e.preventDefault(); e.stopImmediatePropagation(); }
    });
  });
})();
