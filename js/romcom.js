/* Part 3: romcom cluster finder. Ported from the Romcom Cluster Finder site (Meher Un Nisa);
   data from ML/data/romcom.js (tools/ml/build_romcom.py). */
(function () {
  var root = document.querySelector(".rc");
  var PDIR = root.getAttribute("data-posters");
  var CL = [
    { n: "Small indie romcoms", c: "#F7A8C4", t: "#1F3D34", d: "Lower budgets and revenue, fewer votes, and often drama-leaning. Quieter, smaller releases." },
    { n: "Family & fantasy romcoms", c: "#7CCBA9", t: "#1F3D34", d: "Big-budget, high-grossing romcoms with a strong family or fantasy flavour." },
    { n: "Mainstream romcoms", c: "#C2417A", t: "#fff", d: "The big mainstream crowd-pleasers: high budget, high revenue, mostly 2000s and later. Where most of our favorites live." },
    { n: "Musical romcoms", c: "#2F6F5B", t: "#fff", d: "Every movie here is a musical. Slightly older, longer, and highly rated." }
  ];
  var POSTER = { "Clueless": "clueless.png", "Mean Girls": "mean-girls.png", "13 Going on 30": "13-going-on-30.png", "10 Things I Hate About You": "10-things.jpg",
    "How to Lose a Guy in 10 Days": "how-to-lose-a-guy.jpg", "The House Bunny": "house-bunny.jpg", "A Cinderella Story": "cinderella-story.jpg" };
  var D = null, ALL = [];
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var norm = function (s) { return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim(); };

  D = window.ROMCOM_DATA;
  if (!D) {
    $("res").style.display = "block"; $("rt").textContent = "Could not load the movie data"; $("rb").style.display = "none";
    $("rd").textContent = "ML/data/romcom.js is missing."; return;
  }
  D.movies.forEach(function (m, i) { m.core = true; m.i = i; });
  D.others.forEach(function (m) { m.core = false; });
  ALL = D.movies.concat(D.others);
  ALL.forEach(function (m) { m.k = norm(m.t); });
  $("favs").innerHTML = D.movies.filter(function (m) { return m.fav; }).map(function (m) {
    return '<button type="button" class="rc-pst" data-t="' + m.i + '"><img src="' + PDIR + POSTER[m.t] + '" alt="' + esc(m.t) + ' poster"><small>' + esc(m.t) + "</small></button>";
  }).join("");
  $("favs").onclick = function (e) { var b = e.target.closest("button"); if (b) { var m = D.movies[+b.dataset.t]; $("q").value = m.t; show(m); } };
  $("cls").innerHTML = CL.map(function (c, i) {
    var p = D.profile.filter(function (p) { return p.cluster === i; })[0];
    return '<div class="rc-cl" style="border-top:4px solid ' + c.c + '"><b>' + c.n + "</b><small>" + p.count + " movies in training set</small><br><small>" + c.d + "</small></div>";
  }).join("");
  $("lg").innerHTML = CL.map(function (c) { return '<span><i class="rc-dot" style="background:' + c.c + '"></i>' + c.n + "</span>"; }).join("") + "<span>★ = result</span>";

  function search(q) {
    q = norm(q); if (!q || !ALL.length) return [];
    var ex = [], st = [], has = [];
    ALL.forEach(function (m) { if (m.k === q) ex.push(m); else if (m.k.indexOf(q) === 0) st.push(m); else if (m.k.indexOf(q) >= 0) has.push(m); });
    var rank = function (a, b) { return (b.core - a.core) || ((b.fav || 0) - (a.fav || 0)) || (b.r - a.r); };
    return ex.sort(rank).concat(st.sort(rank), has.sort(rank)).slice(0, 8);
  }
  var cur = [], sel = -1;
  function renderSug() {
    var s = $("sug");
    if (!cur.length) { s.style.display = "none"; return; }
    s.innerHTML = cur.map(function (m, i) {
      return '<button type="button" data-i="' + i + '" class="' + (i === sel ? "on" : "") + '"><span>' + esc(m.t) + "</span><small>" + m.y + (m.core ? " · in training set" : "") + "</small></button>";
    }).join("");
    s.style.display = "block";
  }
  $("q").addEventListener("input", function (e) { cur = search(e.target.value); sel = -1; renderSug(); });
  $("q").addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { sel = Math.min(sel + 1, cur.length - 1); renderSug(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); renderSug(); e.preventDefault(); }
    else if (e.key === "Enter") {
      e.preventDefault(); // the page sits inside the ASP.NET form: stop the postback
      var m = cur[Math.max(sel, 0)];
      if (m) pick(m); else if (e.target.value.trim()) notFound(e.target.value);
    }
    else if (e.key === "Escape") { $("sug").style.display = "none"; }
  });
  $("sug").addEventListener("mousedown", function (e) { var b = e.target.closest("button"); if (b) { e.preventDefault(); pick(cur[+b.dataset.i]); } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".rc-search")) $("sug").style.display = "none"; });
  function pick(m) { $("q").value = m.t; $("sug").style.display = "none"; show(m); }

  function notFound(q) {
    $("res2").style.display = "none"; $("res").style.display = "block";
    $("rp").style.display = "none"; $("rt").textContent = "No match for “" + q.trim() + "”"; $("rm").textContent = "";
    $("rb").style.display = "none"; $("rd").textContent = "That title isn't in our dataset (it covers movies up to 2017). Check the spelling or try another movie.";
    $("rn").style.display = "none";
  }

  function show(m) {
    var c = CL[m.c];
    $("res").style.display = "block"; $("res2").style.display = "grid";
    $("rt").textContent = m.t;
    var rp = $("rp");
    if (m.fav && POSTER[m.t]) { rp.src = PDIR + POSTER[m.t]; rp.alt = m.t + " poster"; rp.style.display = "block"; } else rp.style.display = "none";
    $("rm").textContent = m.y + " · TMDB rating " + m.r + (m.g && m.g.length ? " · " + m.g.join(", ") : "");
    var b = $("rb"); b.style.display = "inline-block"; b.textContent = "Cluster " + m.c + ": " + c.n; b.style.background = c.c; b.style.color = c.t;
    $("rd").textContent = c.d;
    var n = $("rn");
    if (m.core) {
      n.style.display = m.d === -1 ? "block" : "none";
      if (m.d === -1) n.textContent = "DBSCAN also flags this one as an unusual romcom (noise point) that doesn't fit neatly into any dense group.";
    } else {
      n.style.display = "block";
      n.textContent = "This movie wasn't one of the 444 romcoms the model was trained on, so it was assigned to the nearest cluster centre by the trained model (K-Means predict). It may not be a romcom at all.";
    }
    $("tw").innerHTML = m.tw.map(function (j) {
      var t = D.movies[j];
      return '<li data-j="' + j + '"><span><i class="rc-dot" style="background:' + CL[t.c].c + '"></i><b>' + esc(t.t) + "</b></span><small>" + t.y + "</small></li>";
    }).join("");
    $("tw").onclick = function (e) { var li = e.target.closest("li"); if (li) { var t = D.movies[+li.dataset.j]; $("q").value = t.t; show(t); } };
    draw(m);
    window.scrollTo({ top: $("res").getBoundingClientRect().top + window.pageYOffset - 84, behavior: "smooth" });
  }

  function draw(sel) {
    var cv = $("map"), g = cv.getContext("2d"), W = cv.width, H = cv.height, pad = 20, pts = D.movies;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.yy); y1 = Math.max(y1, p.yy); });
    var X = function (v) { return pad + (v - x0) / (x1 - x0) * (W - 2 * pad); }, Y = function (v) { return H - pad - (v - y0) / (y1 - y0) * (H - 2 * pad); };
    g.clearRect(0, 0, W, H);
    pts.forEach(function (p) { g.globalAlpha = .45; g.fillStyle = CL[p.c].c; g.beginPath(); g.arc(X(p.x), Y(p.yy), 4, 0, 7); g.fill(); });
    g.globalAlpha = 1;
    pts.forEach(function (p) { if (p.fav) { g.fillStyle = "#1F3D34"; g.font = "11px system-ui"; g.fillText(p.t, X(p.x) + 6, Y(p.yy) - 5); } });
    var sx = Math.min(Math.max(X(sel.x), pad), W - pad), sy = Math.min(Math.max(Y(sel.yy), pad), H - pad);
    g.strokeStyle = "#1F3D34"; g.lineWidth = 2; g.fillStyle = "#FFE08A"; g.beginPath();
    for (var i = 0; i < 10; i++) { var r = i % 2 ? 7 : 16, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a)); }
    g.closePath(); g.fill(); g.stroke();
  }
})();
