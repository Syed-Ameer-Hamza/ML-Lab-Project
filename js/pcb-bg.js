/* Animated circuit-board background for the PCB page: copper traces routed on a grid with 45-degree
   bends, vias, pads and a few ICs, with signal pulses running along the traces. The board is drawn once
   to an off-screen canvas; each frame only adds the pulses. No motion under prefers-reduced-motion. */
(function () {
  var cv = document.getElementById("board-bg");
  if (!cv || !cv.getContext) return;
  var g = cv.getContext("2d");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var GRID = 28, W = 0, H = 0, dpr = 1, traces = [], pulses = [], flashes = [], board = null, last = 0, running = true;
  var DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var ri = function (a, b) { return Math.floor(rnd(a, b + 1)); };

  // one trace: straight runs joined by short 45-degree doglegs, like a routed PCB track
  function makeTrace() {
    var x = ri(-2, Math.ceil(W / GRID) + 2) * GRID, y = ri(-2, Math.ceil(H / GRID) + 2) * GRID;
    var d = ri(0, 3) * 2, pts = [[x, y]], segs = ri(2, 4);
    for (var s = 0; s < segs; s++) {
      var n = ri(2, 7);
      x += DIRS[d][0] * GRID * n; y += DIRS[d][1] * GRID * n; pts.push([x, y]);
      if (s < segs - 1) {
        var turn = Math.random() < 0.5 ? 1 : -1, dd = (d + turn + 8) % 8, k = ri(1, 2);
        x += DIRS[dd][0] * GRID * k; y += DIRS[dd][1] * GRID * k; pts.push([x, y]);
        d = (d + 2 * turn + 8) % 8;
      }
    }
    var len = 0, cum = [0];
    for (var i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(len); }
    return { pts: pts, len: len, cum: cum, w: Math.random() < 0.25 ? 5 : 3 };
  }
  function at(tr, dist) {
    for (var i = 1; i < tr.pts.length; i++) {
      if (dist <= tr.cum[i]) {
        var f = (dist - tr.cum[i - 1]) / (tr.cum[i] - tr.cum[i - 1] || 1), a = tr.pts[i - 1], b = tr.pts[i];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      }
    }
    return tr.pts[tr.pts.length - 1];
  }

  function drawBoard() {
    board = document.createElement("canvas");
    board.width = W * dpr; board.height = H * dpr;
    var b = board.getContext("2d");
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.lineCap = "round"; b.lineJoin = "round";
    traces.forEach(function (t) {
      b.strokeStyle = "rgba(214,150,74,.09)"; b.lineWidth = t.w;
      b.beginPath(); t.pts.forEach(function (p, i) { if (i) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); }); b.stroke();
    });
    // pads and vias at both ends of every trace
    traces.forEach(function (t) {
      [t.pts[0], t.pts[t.pts.length - 1]].forEach(function (p, i) {
        if (i === 0 && Math.random() < 0.5) {
          b.fillStyle = "rgba(226,177,90,.12)"; b.fillRect(p[0] - 6, p[1] - 4, 12, 8); // SMD pad
        } else {
          b.fillStyle = "rgba(226,177,90,.15)"; b.beginPath(); b.arc(p[0], p[1], 5.5, 0, 6.283); b.fill();
          b.fillStyle = "rgba(11,13,13,.95)"; b.beginPath(); b.arc(p[0], p[1], 2.3, 0, 6.283); b.fill(); // drill hole
        }
      });
    });
    // a few ICs with silkscreen outlines and pin rows
    var chips = Math.max(2, Math.round(W * H / 380000));
    for (var c = 0; c < chips; c++) {
      // ICs go on the right side, away from the text column
      var cw = ri(3, 6) * GRID, ch = ri(2, 3) * GRID, cx = ri(Math.floor(W * 0.62 / GRID), Math.floor(W / GRID) - 7) * GRID, cy = ri(1, Math.floor(H / GRID) - 4) * GRID;
      b.fillStyle = "rgba(255,255,255,.025)"; b.fillRect(cx, cy, cw, ch);
      b.strokeStyle = "rgba(255,255,255,.07)"; b.lineWidth = 1; b.strokeRect(cx - 4.5, cy - 4.5, cw + 9, ch + 9);
      b.fillStyle = "rgba(255,255,255,.08)"; b.beginPath(); b.arc(cx + 8, cy + 8, 2.5, 0, 6.283); b.fill();
      b.fillStyle = "rgba(226,177,90,.12)";
      for (var px = cx + 7; px < cx + cw - 4; px += 11) { b.fillRect(px, cy - 9, 5, 7); b.fillRect(px, cy + ch + 2, 5, 7); }
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth || window.innerWidth; H = cv.clientHeight || window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    traces = [];
    var n = Math.round(W * H / 40000);
    for (var i = 0; i < n; i++) traces.push(makeTrace());
    drawBoard();
    pulses = [];
    var p = Math.round(n * 0.25);
    for (var k = 0; k < p; k++) pulses.push(newPulse(true));
    flashes = [];
    if (still) paint(0);
  }
  function newPulse(anywhere) {
    var t = traces[(Math.random() * traces.length) | 0];
    return { t: t, d: anywhere ? rnd(0, t.len) : 0, v: rnd(70, 150), tail: rnd(40, 80), c: "255,206,130" };
  }

  function paint(dt) {
    g.clearRect(0, 0, W, H);
    g.drawImage(board, 0, 0, W, H);
    if (still) return;
    g.lineCap = "round";
    for (var i = 0; i < pulses.length; i++) {
      var p = pulses[i];
      p.d += p.v * dt;
      if (p.d >= p.t.len) { var e = p.t.pts[p.t.pts.length - 1]; flashes.push({ x: e[0], y: e[1], life: 0, c: p.c }); pulses[i] = p = newPulse(false); }
      // glowing tail along the copper
      var steps = 8, head = at(p.t, p.d);
      for (var s = 1; s <= steps; s++) {
        var a = at(p.t, Math.max(0, p.d - p.tail * (s - 1) / steps)), b2 = at(p.t, Math.max(0, p.d - p.tail * s / steps));
        g.strokeStyle = "rgba(" + p.c + "," + (0.4 * (1 - s / steps)).toFixed(3) + ")"; g.lineWidth = p.t.w;
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke();
      }
      var rg = g.createRadialGradient(head[0], head[1], 0, head[0], head[1], 9);
      rg.addColorStop(0, "rgba(255,240,210,.85)"); rg.addColorStop(0.35, "rgba(" + p.c + ",.45)"); rg.addColorStop(1, "rgba(" + p.c + ",0)");
      g.fillStyle = rg; g.beginPath(); g.arc(head[0], head[1], 9, 0, 6.283); g.fill();
    }
    // a pad lights up when a pulse arrives
    for (var f = flashes.length - 1; f >= 0; f--) {
      var fl = flashes[f]; fl.life += dt;
      if (fl.life > 0.6) { flashes.splice(f, 1); continue; }
      var k = 1 - fl.life / 0.6;
      g.strokeStyle = "rgba(" + fl.c + "," + (0.7 * k).toFixed(3) + ")"; g.lineWidth = 1.5;
      g.beginPath(); g.arc(fl.x, fl.y, 6 + 10 * (1 - k), 0, 6.283); g.stroke();
    }
  }

  function frame(ms) {
    if (!running) return;
    var t = ms / 1000, dt = last ? Math.min(0.05, t - last) : 0; last = t;
    paint(dt);
    requestAnimationFrame(frame);
  }
  resize();
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
  if (still) return;
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden; last = 0;
    if (running) requestAnimationFrame(frame);
  });
  requestAnimationFrame(frame);
})();
