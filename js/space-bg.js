/* Animated space background for the asteroid page: drifting star layers (with scroll parallax),
   twinkling, shooting stars and a few slowly tumbling asteroids. Draws once, without motion,
   when the visitor asks for reduced motion. */
(function () {
  var cv = document.getElementById("sky");
  if (!cv || !cv.getContext) return;
  var g = cv.getContext("2d");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, dpr = 1, stars = [], rocks = [], meteors = [], nextMeteor = 0, last = 0, running = true;
  var LAYERS = [{ n: 0.00018, v: 3, r: [0.4, 0.9], a: 0.55, p: 0.03 }, { n: 0.00009, v: 8, r: [0.7, 1.3], a: 0.75, p: 0.08 }, { n: 0.00003, v: 18, r: [1.1, 1.9], a: 0.95, p: 0.16 }];
  var TINTS = ["255,255,255", "255,255,255", "255,255,255", "190,230,255", "255,226,170", "210,200,255"];
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth || window.innerWidth; H = cv.clientHeight || window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = [];
    LAYERS.forEach(function (L, li) {
      var n = Math.round(W * H * L.n);
      for (var i = 0; i < n; i++) stars.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(L.r[0], L.r[1]), l: li, ph: rnd(0, 6.28), f: rnd(0.6, 2.2), c: TINTS[(Math.random() * TINTS.length) | 0] });
    });
    rocks = [];
    for (var k = 0; k < 4; k++) rocks.push(makeRock(true));
    if (still) draw(0, 0);
  }
  function makeRock(anywhere) {
    var n = 9, pts = [], s = rnd(5, 13);
    for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; pts.push([Math.cos(a) * s * rnd(0.7, 1.15), Math.sin(a) * s * rnd(0.7, 1.15)]); }
    return { x: anywhere ? rnd(0, W) : W + 30, y: rnd(0, H), vx: -rnd(6, 16), vy: rnd(-3, 3), rot: rnd(0, 6.28), vr: rnd(-0.4, 0.4), pts: pts, s: s };
  }
  function spawnMeteor() {
    // heading down and to the left
    meteors.push({ x: rnd(W * 0.35, W + 100), y: rnd(-60, H * 0.35), vx: -rnd(650, 950), vy: rnd(260, 420), life: 0, max: rnd(0.7, 1.2), len: rnd(90, 170) });
  }

  function draw(t, dt) {
    g.clearRect(0, 0, W, H);
    var sy = window.pageYOffset || 0;
    // stars
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], L = LAYERS[s.l];
      s.x -= L.v * dt; s.y += L.v * 0.25 * dt;
      if (s.x < -2) s.x += W + 4; if (s.y > H + 2) s.y -= H + 4;
      var y = ((s.y - sy * L.p) % H + H) % H;
      var a = L.a * (0.65 + 0.35 * Math.sin(t * s.f + s.ph));
      g.fillStyle = "rgba(" + s.c + "," + a.toFixed(3) + ")";
      g.beginPath(); g.arc(s.x, y, s.r, 0, 6.283); g.fill();
      if (s.r > 1.5) { g.fillStyle = "rgba(" + s.c + "," + (a * 0.15).toFixed(3) + ")"; g.beginPath(); g.arc(s.x, y, s.r * 3, 0, 6.283); g.fill(); }
    }
    // tumbling asteroids
    for (var k = 0; k < rocks.length; k++) {
      var r = rocks[k];
      r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt;
      if (r.x < -40 || r.y < -40 || r.y > H + 40) rocks[k] = r = makeRock(false);
      g.save(); g.translate(r.x, r.y); g.rotate(r.rot);
      g.beginPath(); r.pts.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
      var gr = g.createLinearGradient(-r.s, -r.s, r.s, r.s); gr.addColorStop(0, "rgba(150,160,185,.55)"); gr.addColorStop(1, "rgba(40,48,70,.55)");
      g.fillStyle = gr; g.fill(); g.strokeStyle = "rgba(200,210,235,.18)"; g.lineWidth = 1; g.stroke();
      g.restore();
    }
    // shooting stars
    if (!still && t > nextMeteor) { spawnMeteor(); nextMeteor = t + rnd(2.5, 6.5); }
    for (var m = meteors.length - 1; m >= 0; m--) {
      var e = meteors[m];
      e.life += dt; e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.life > e.max) { meteors.splice(m, 1); continue; }
      var fade = Math.sin(Math.PI * e.life / e.max), sp = Math.hypot(e.vx, e.vy);
      var tx = e.x - e.vx / sp * e.len, ty = e.y - e.vy / sp * e.len;
      var lg = g.createLinearGradient(e.x, e.y, tx, ty);
      lg.addColorStop(0, "rgba(255,255,255," + (0.9 * fade).toFixed(3) + ")"); lg.addColorStop(0.3, "rgba(90,209,255," + (0.45 * fade).toFixed(3) + ")"); lg.addColorStop(1, "rgba(90,209,255,0)");
      g.strokeStyle = lg; g.lineWidth = 1.6; g.lineCap = "round";
      g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(tx, ty); g.stroke();
    }
  }

  function frame(ms) {
    if (!running) return;
    var t = ms / 1000, dt = last ? Math.min(0.05, t - last) : 0; last = t;
    draw(t, dt);
    requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener("resize", resize);
  if (still) { window.addEventListener("scroll", function () { draw(0, 0); }, { passive: true }); return; }
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden; last = 0;
    if (running) requestAnimationFrame(frame);
  });
  requestAnimationFrame(frame);
})();
