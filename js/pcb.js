/* Part 2: PCB defect inspector, laid out like the romcom finder.
   Data from ML/data/pcb.js, images from ML/img/pcb (tools/ml/build_pcb.py). */
(function () {
  var D = window.PCB_DATA;
  var $ = function (id) { return document.getElementById(id); };
  if (!D) { $("res").style.display = "block"; $("rt").textContent = "Could not load the defect data"; $("rb").style.display = "none"; return; }
  var IMG = document.querySelector(".pcb").getAttribute("data-img");
  var CL = {
    missing_hole: { n: "Missing hole", c: "#e2b15a", d: "A hole that should have been drilled through the board is not there." },
    mouse_bite: { n: "Mouse bite", c: "#f59e8b", d: "Small bites eaten out of the edge of a copper trace, making it thin and weak." },
    open_circuit: { n: "Open circuit", c: "#7cc8f2", d: "A trace is cut, so current cannot flow from one end to the other." },
    short: { n: "Short", c: "#c3a6ff", d: "Copper bridges two traces that should be separate." },
    spur: { n: "Spur", c: "#7be3a0", d: "A thin spike of copper sticks out of a trace towards its neighbour." },
    spurious_copper: { n: "Spurious copper", c: "#f0c987", d: "A stray patch of copper is left where the board should be bare." }
  };
  var cl = function (k) { return CL[D.classes[k]]; };
  var T = D.test, COLS = D.sprite.cols, ROWS = Math.ceil(T.length / COLS);
  function sprite(el, j) {
    var c = j % COLS, r = Math.floor(j / COLS);
    el.style.backgroundImage = "url('" + IMG + "crops.jpg')";
    el.style.backgroundSize = (COLS * 100) + "% " + (ROWS * 100) + "%";
    el.style.backgroundPosition = (c / (COLS - 1) * 100) + "% " + (r / (ROWS - 1) * 100) + "%";
  }
  var randomOf = function (k) { var ids = []; T.forEach(function (t, j) { if (t.a === k) ids.push(j); }); return ids[Math.floor(Math.random() * ids.length)]; };

  // ---------- the 6 type tiles ----------
  $("picks").innerHTML = D.classes.map(function (c, k) { return '<button type="button" class="pc-tile" data-k="' + k + '"><i></i><small>' + CL[c].n + "</small></button>"; }).join("");
  [].forEach.call($("picks").children, function (b) {
    var k = +b.dataset.k, j = 0;
    for (var i = 0; i < T.length; i++) if (T[i].a === k && T[i].p === k) { j = i; break; }
    sprite(b.firstChild, j);
  });
  $("picks").onclick = function (e) { var b = e.target.closest("button"); if (b) { var j = randomOf(+b.dataset.k); $("q").value = "#" + j; show(j); } };

  // ---------- search: a number, or a type name ----------
  var norm = function (s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ""); };
  function search(q) {
    var num = q.replace(/[#\s]/g, "");
    if (/^\d+$/.test(num)) {
      var out = [];
      for (var j = 0; j < T.length && out.length < 8; j++) if (String(j).indexOf(num) === 0) out.push(j);
      return out;
    }
    var n = norm(q); if (!n) return [];
    var ks = D.classes.map(function (c, k) { return k; }).filter(function (k) { return norm(cl(k).n).indexOf(n) >= 0 || norm(D.classes[k]).indexOf(n) >= 0; });
    var res = [];
    ks.forEach(function (k) { for (var j = 0; j < T.length && res.length < 8; j++) if (T[j].a === k && res.filter(function (x) { return T[x].a === k; }).length < Math.ceil(8 / ks.length)) res.push(j); });
    return res;
  }
  var cur = [], sel = -1;
  function renderSug() {
    var s = $("sug");
    if (!cur.length) { s.style.display = "none"; return; }
    s.innerHTML = cur.map(function (j, i) {
      var t = T[j];
      return '<button type="button" data-i="' + i + '" class="' + (i === sel ? "on" : "") + '"><span>Defect #' + j + " · " + cl(t.a).n + "</span><small>" + (t.a === t.p ? "model is right" : "model is wrong") + "</small></button>";
    }).join("");
    s.style.display = "block";
  }
  $("q").addEventListener("input", function (e) { cur = search(e.target.value); sel = -1; renderSug(); });
  $("q").addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { sel = Math.min(sel + 1, cur.length - 1); renderSug(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); renderSug(); e.preventDefault(); }
    else if (e.key === "Enter") {
      e.preventDefault(); // the page sits inside the ASP.NET form: stop the postback
      var num = e.target.value.replace(/[#\s]/g, "");
      if (/^\d+$/.test(num) && +num < T.length && sel < 0) pick(+num);
      else if (cur.length) pick(cur[Math.max(sel, 0)]);
      else if (e.target.value.trim()) notFound(e.target.value.trim());
    }
    else if (e.key === "Escape") $("sug").style.display = "none";
  });
  $("sug").addEventListener("mousedown", function (e) { var b = e.target.closest("button"); if (b) { e.preventDefault(); pick(cur[+b.dataset.i]); } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".pc-search")) $("sug").style.display = "none"; });
  function pick(j) { $("q").value = "#" + j; $("sug").style.display = "none"; show(j); }

  function notFound(q) {
    $("res2").style.display = "none"; $("res").style.display = "block";
    $("rp").style.display = "none"; $("rt").textContent = "No match for “" + q + "”"; $("rm").textContent = "";
    $("rb").style.display = "none"; $("rn").style.display = "none"; $("again").style.display = "none";
    $("rd").textContent = "Type a number from 0 to " + (T.length - 1) + ", or a defect type such as short, spur or mouse bite.";
  }

  // ---------- result ----------
  var shown = -1;
  function show(j) {
    var t = T[j], p = cl(t.p), a = cl(t.a), ok = t.a === t.p;
    shown = j;
    $("res").style.display = "block"; $("res2").style.display = "grid";
    var rp = $("rp"); rp.style.display = "block"; sprite(rp, j);
    $("rt").textContent = "Defect #" + j;
    $("rm").textContent = "From photo " + t.f + " · board " + t.f.split("_")[0] + " · " + t.w + " × " + t.h + " px";
    var b = $("rb"); b.style.display = "inline-block"; b.textContent = "SVC says: " + p.n; b.style.background = p.c;
    $("rd").textContent = p.d;
    var n = $("rn"); n.style.display = "block"; n.className = "pc-note " + (ok ? "ok" : "bad");
    n.textContent = ok ? "Correct: this really is a " + a.n.toLowerCase() + "." : "Wrong: this is actually a " + a.n.toLowerCase() + ". " + a.d;
    $("again").style.display = "inline-block";
    $("rf").innerHTML = t.rf.map(function (r) {
      var c = cl(r[0]);
      return '<div class="pc-rf"><span><i class="pc-dot" style="background:' + c.c + '"></i>' + c.n + '</span><div class="bar"><i style="width:' + (r[1] * 100) + "%;background:" + c.c + '"></i></div><b>' + Math.round(r[1] * 100) + "%</b></div>";
    }).join("");
    var img = $("boardImg"), box = $("box");
    box.style.display = "none";
    img.onload = function () {
      box.style.left = (t.box[0] * 100) + "%"; box.style.top = (t.box[1] * 100) + "%";
      box.style.width = ((t.box[2] - t.box[0]) * 100) + "%"; box.style.height = ((t.box[3] - t.box[1]) * 100) + "%";
      box.style.display = "block";
    };
    img.src = IMG + "boards/" + t.b + ".jpg";
    if (img.complete && img.naturalWidth) img.onload();
    $("cap").textContent = "The whole photo, with the defect boxed in red.";
    window.scrollTo({ top: $("res").getBoundingClientRect().top + window.pageYOffset - 84, behavior: "smooth" });
  }
  $("again").addEventListener("click", function () { var j = randomOf(T[shown].a); $("q").value = "#" + j; show(j); });

  // ---------- the 6 types ----------
  $("cls").innerHTML = D.classes.map(function (c, k) {
    var pc = D.per_class[k];
    return '<div class="pc-type" style="border-top:4px solid ' + CL[c].c + '"><b>' + CL[c].n + "</b><small>" + D.counts[k] + " defects · model gets " + Math.round(pc.r * 100) + "% of them right</small><br><small>" + CL[c].d + "</small></div>";
  }).join("");
})();
