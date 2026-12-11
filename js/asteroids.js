/* Part 1: asteroid speed predictor, laid out like the romcom finder.
   Data and model weights come from ML/data/asteroids.js (tools/ml/build_asteroids.py). */
(function () {
  var D = window.ASTEROID_DATA;
  var $ = function (id) { return document.getElementById(id); };
  if (!D) { $("res").style.display = "block"; $("rt").textContent = "Could not load the asteroid data"; $("rb").style.display = "none"; return; }
  var C = { ann: "#ffc861", svr: "#5ad1ff", ridge: "#a78bfa", line: "rgba(140,170,255,.14)", dim: "#6b7a9c", mute: "#93a1c0" };
  var f2 = function (v) { return Number(v).toFixed(2); };

  // row: [id, date, actual, ann, svr, ridge, isTest, diameterKm, missMillionKm, hazardous]
  var byId = {}, IDS = [];
  D.rows.forEach(function (r) { if (!byId[r[0]]) { byId[r[0]] = []; IDS.push(String(r[0])); } byId[r[0]].push(r); });
  var isTest = function (id) { return byId[id].some(function (r) { return r[6]; }); };
  var vmax = Math.ceil(D.vel.max / 5) * 5;

  // ---------- quick picks ----------
  var PICKS = [2446862, 3723955, 3514799, 3444370, 3426410];
  $("picks").innerHTML = PICKS.map(function (id) {
    return '<button type="button" class="sp-pick" data-id="' + id + '"><b>' + id + "</b><small>" + f2(byId[id][0][2]) + " km/s</small></button>";
  }).join("");
  $("picks").onclick = function (e) { var b = e.target.closest("button"); if (b) { $("q").value = b.dataset.id; show(+b.dataset.id, 0); } };

  // ---------- search with suggestions ----------
  function search(q) {
    q = q.replace(/\D/g, ""); if (!q) return [];
    var st = [], has = [];
    IDS.forEach(function (id) { if (id.indexOf(q) === 0) st.push(id); else if (id.indexOf(q) > 0) has.push(id); });
    var rank = function (a, b) { return isTest(b) - isTest(a); };
    return st.sort(rank).concat(has.sort(rank)).slice(0, 8);
  }
  var cur = [], sel = -1;
  function renderSug() {
    var s = $("sug");
    if (!cur.length) { s.style.display = "none"; return; }
    s.innerHTML = cur.map(function (id, i) {
      var n = byId[id].length;
      return '<button type="button" data-i="' + i + '" class="' + (i === sel ? "on" : "") + '"><span>' + id + "</span><small>" + n + " visit" + (n > 1 ? "s" : "") + (isTest(id) ? " · new to the model" : " · in training set") + "</small></button>";
    }).join("");
    s.style.display = "block";
  }
  $("q").addEventListener("input", function (e) { cur = search(e.target.value); sel = -1; renderSug(); });
  $("q").addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { sel = Math.min(sel + 1, cur.length - 1); renderSug(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); renderSug(); e.preventDefault(); }
    else if (e.key === "Enter") {
      e.preventDefault(); // the page sits inside the ASP.NET form: stop the postback
      var v = e.target.value.trim();
      if (byId[v]) pick(v); else if (cur.length) pick(cur[Math.max(sel, 0)]); else if (v) notFound(v);
    }
    else if (e.key === "Escape") $("sug").style.display = "none";
  });
  $("sug").addEventListener("mousedown", function (e) { var b = e.target.closest("button"); if (b) { e.preventDefault(); pick(cur[+b.dataset.i]); } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".sp-search")) $("sug").style.display = "none"; });
  function pick(id) { $("q").value = id; $("sug").style.display = "none"; show(+id, 0); }

  function notFound(q) {
    $("res2").style.display = "none"; $("res").style.display = "block";
    $("rt").textContent = "No asteroid with ID “" + q + "”"; $("rm").textContent = ""; $("rv").innerHTML = "";
    $("rb").style.display = "none"; $("rn").style.display = "none";
    $("rd").textContent = "IDs are the 7-digit NEO Reference numbers from the NASA data. Check the number or tap one of the asteroids above.";
  }

  // ---------- result ----------
  function show(id, v) {
    var rs = byId[id], r = rs[v];
    $("res").style.display = "block"; $("res2").style.display = "grid";
    $("rt").textContent = "Asteroid " + id;
    $("rm").textContent = rs.length + " close approach" + (rs.length > 1 ? "es" : "") + " in the data · up to " + rs[0][7] + " km wide" + (rs[0][9] ? " · potentially hazardous" : "");
    $("rv").innerHTML = rs.length > 1 ? rs.map(function (x, i) { return '<button type="button" data-v="' + i + '" class="' + (i === v ? "on" : "") + '">' + x[1] + "</button>"; }).join("") : "";
    $("rv").onclick = function (e) { var b = e.target.closest("button"); if (b) show(id, +b.dataset.v); };
    var b = $("rb"); b.style.display = "inline-block"; b.textContent = "ANN predicts " + f2(r[3]) + " km/s";
    $("rd").innerHTML = "Real speed on " + r[1] + ": <b>" + f2(r[2]) + " km/s</b>, so the prediction is off by " + f2(Math.abs(r[3] - r[2])) + " km/s. It missed Earth by " + f2(r[8]) + " million km.";
    var n = $("rn");
    n.style.display = r[6] ? "none" : "block";
    n.textContent = "This close approach was in the training set, so the model has already seen it. Try an asteroid marked “new to the model” for a fair test.";
    $("models").innerHTML = [["Actual", r[2], "rgba(232,238,249,.7)"], ["ANN", r[3], C.ann], ["SVR", r[4], C.svr], ["Ridge", r[5], C.ridge]].map(function (m) {
      return '<div class="sp-row"><span>' + m[0] + '</span><div class="bar"><i style="width:' + Math.min(100, m[1] / vmax * 100) + "%;background:" + m[2] + '"></i><s style="left:' + Math.min(100, r[2] / vmax * 100) + '%"></s></div><b>' + f2(m[1]) + "</b></div>";
    }).join("");
    drawMap(r);
    window.scrollTo({ top: $("res").getBoundingClientRect().top + window.pageYOffset - 84, behavior: "smooth" });
  }

  function drawMap(r) {
    var cv = $("map"), g = cv.getContext("2d"), W = cv.width, H = cv.height, pad = 34, lim = 45;
    var X = function (v) { return pad + v / lim * (W - pad - 14); }, Y = function (v) { return H - pad - v / lim * (H - pad - 14); };
    g.clearRect(0, 0, W, H);
    g.strokeStyle = C.line; g.fillStyle = C.dim; g.font = "11px system-ui"; g.textAlign = "center";
    [0, 10, 20, 30, 40].forEach(function (t) {
      g.beginPath(); g.moveTo(X(t), Y(0)); g.lineTo(X(t), Y(lim)); g.stroke(); g.fillText(t, X(t), H - pad + 16);
      g.beginPath(); g.moveTo(X(0), Y(t)); g.lineTo(X(lim), Y(t)); g.stroke(); g.textAlign = "right"; g.fillText(t, pad - 6, Y(t) + 4); g.textAlign = "center";
    });
    g.fillStyle = "rgba(255,200,97,.4)";
    D.test_pts.forEach(function (p) { g.beginPath(); g.arc(X(p[0]), Y(Math.max(0, Math.min(lim, p[1]))), 2.4, 0, 7); g.fill(); });
    g.setLineDash([6, 5]); g.strokeStyle = "rgba(90,209,255,.8)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(lim), Y(lim)); g.stroke(); g.setLineDash([]); g.lineWidth = 1;
    var sx = X(Math.min(lim, r[2])), sy = Y(Math.max(0, Math.min(lim, r[3])));
    g.strokeStyle = "#0a1230"; g.lineWidth = 2; g.fillStyle = "#FFE08A"; g.beginPath();
    for (var i = 0; i < 10; i++) { var rr = i % 2 ? 7 : 16, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(sx + rr * Math.cos(a), sy + rr * Math.sin(a)); }
    g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1;
  }

  // ---------- make your own asteroid: the trained models run here ----------
  var M = D.model, F = M.features, vals = {};
  D.sliders.forEach(function (s) { vals[s.f] = s.med; });
  var SL = [["Eccentricity", "Eccentricity", "", 3], ["Semi Major Axis", "Size of the orbit", " AU", 2], ["Inclination", "Tilt", "°", 1]];
  var info = function (f) { return D.sliders.filter(function (s) { return s.f === f; })[0]; };
  $("sliders").innerHTML = SL.map(function (s, i) {
    var o = info(s[0]);
    return '<div class="sp-sl"><div><span>' + s[1] + '</span><b id="v' + i + '"></b></div><input type="range" id="s' + i + '" min="' + o.min + '" max="' + o.max + '" step="' + ((o.max - o.min) / 200) + '" value="' + vals[s[0]] + '"></div>';
  }).join("") + '<p class="sp-small">Everything else stays at the typical (median) asteroid.</p>';
  SL.forEach(function (s, i) {
    $("s" + i).addEventListener("input", function (e) {
      vals[s[0]] = parseFloat(e.target.value);
      // Kepler's third law: mean motion follows the orbit size
      if (s[0] === "Semi Major Axis") { var mm = info("Mean Motion"); vals["Mean Motion"] = Math.min(mm.max, Math.max(mm.min, 0.9856 / Math.pow(vals[s[0]], 1.5))); }
      lab();
    });
  });
  function scaled() { return F.map(function (f, i) { var v = (f in vals) ? vals[f] : M.median[i]; return (v - M.mean[i]) / M.scale[i]; }); }
  function ann(x) {
    var h = x;
    for (var L = 0; L < M.ann.W.length; L++) {
      var W = M.ann.W[L], o = M.ann.b[L].slice();
      for (var i = 0; i < h.length; i++) { if (!h[i]) continue; for (var j = 0; j < o.length; j++) o[j] += h[i] * W[i][j]; }
      if (L < M.ann.W.length - 1) for (var k = 0; k < o.length; k++) o[k] = Math.max(0, o[k]);
      h = o;
    }
    return h[0];
  }
  function svr(x) {
    var s = M.svr.b;
    for (var i = 0; i < M.svr.sv.length; i++) { var d = 0, v = M.svr.sv[i]; for (var j = 0; j < x.length; j++) { var t = v[j] - x[j]; d += t * t; } s += M.svr.a[i] * Math.exp(-M.svr.g * d); }
    return s;
  }
  function ridge(x) { var s = M.ridge.b; for (var i = 0; i < x.length; i++) s += M.ridge.w[i] * x[i]; return s; }
  function lab() {
    SL.forEach(function (s, i) { $("v" + i).textContent = vals[s[0]].toFixed(s[3]) + s[2]; });
    var x = scaled();
    $("live").innerHTML = "<span>ANN predicts <b>" + f2(Math.max(0, ann(x))) + "</b> km/s</span><small>SVR " + f2(Math.max(0, svr(x))) + " · Ridge " + f2(Math.max(0, ridge(x))) + "</small>";
    var a = vals["Semi Major Axis"], e = vals["Eccentricity"], inc = vals["Inclination"];
    var W = 400, H = 260, cx = 250, cy = 130, k = 100 / Math.max(1.2, a * (1 + e)) * 1.05;
    var b = a * Math.sqrt(1 - e * e) * Math.max(0.35, Math.cos(inc * Math.PI / 180));
    $("orbit").innerHTML =
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + k + '" fill="none" stroke="#5ee0a8" stroke-opacity=".6" stroke-dasharray="4 4"/>' +
      '<ellipse cx="' + (cx - a * e * k) + '" cy="' + cy + '" rx="' + (a * k) + '" ry="' + (b * k) + '" fill="none" stroke="#5ad1ff" stroke-width="2"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="#ffc861" opacity=".15"/><circle cx="' + cx + '" cy="' + cy + '" r="8" fill="#ffc861"/>' +
      '<circle cx="' + (cx + k) + '" cy="' + cy + '" r="4.5" fill="#5ee0a8"/><circle cx="' + (cx + a * (1 - e) * k) + '" cy="' + cy + '" r="4.5" fill="#fff"/>' +
      '<text x="12" y="22" fill="#93a1c0" font-size="12" font-family="system-ui">Sun, Earth\'s orbit (dashed) and your asteroid</text>';
  }
  lab();

  // ---------- the 7 models ----------
  var ABOUT = { "ANN (64-32)": "Neural network, two hidden layers", "SVR (RBF)": "Support vector regression, tuned", "Closed form": "Normal equation, written by us",
    "Linear (sklearn)": "Plain linear regression", "Ridge": "Linear + L2 penalty, tuned", "Lasso": "Linear + L1 penalty, tuned", "Gradient descent (scratch)": "Linear model trained by our own loop" };
  var best = D.results.reduce(function (p, q) { return q.r2 > p.r2 ? q : p; });
  $("cls").innerHTML = D.results.slice().sort(function (p, q) { return q.r2 - p.r2; }).map(function (r) {
    return '<div class="sp-m' + (r === best ? " best" : "") + '"><b>' + r.m + "</b><small>R² " + r.r2.toFixed(3) + " · off by " + f2(r.mae) + " km/s on average</small><br><small>" + (ABOUT[r.m] || "") + "</small></div>";
  }).join("");
})();
