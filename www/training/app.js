(function () {
  var ORDER = ["safety", "coke", "sinter", "pellet", "bf"];
  var PL = {};
  // Merge operation & maintenance knowledge (om_*.js) into each plant.
  var AFTER = { heating: "battery", fuel: "kiln", pci: "tuyere" };
  window.PLANTS.forEach(function (p) {
    PL[p.id] = p;
    var om = (window.OM || {})[p.id] || {};
    p.areas.forEach(function (a) { var x = om[a.id]; if (x) ["ops", "maint", "fails", "kpi", "tips"].forEach(function (k) { if (x[k]) a[k] = x[k]; }); });
    ((window.OM_NEW || {})[p.id] || []).forEach(function (na) {
      var pos = -1;
      if (AFTER[na.id]) p.areas.forEach(function (a, i) { if (a.id === AFTER[na.id]) pos = i + 1; });
      if (pos < 0) p.areas.push(na); else p.areas.splice(pos, 0, na);
    });
    p.procedures.forEach(function (pr) { pr.type = pr.type || (p.id === "safety" ? "Safety" : "Operation"); });
    ((window.OM_PROCS || {})[p.id] || []).forEach(function (pr) { p.procedures.push(pr); });
    p.kpis = (window.OM_KPI || {})[p.id];
  });
  var NAV = {};
  var app = document.getElementById("app");
  var KEY = "nk_training_progress_v1";

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var ST = load();
  function pst(id) { ST[id] = ST[id] || { areas: {}, procs: {}, quiz: 0 }; return ST[id]; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function pct(id) {
    var p = PL[id], s = pst(id);
    var total = p.areas.length + p.procedures.length + 1;
    var done = Object.keys(s.areas).length + Object.keys(s.procs).length + (s.quiz >= 70 ? 1 : 0);
    return Math.round(100 * done / total);
  }
  function table(t) {
    if (!t) return "";
    return '<div class="tw"><table><thead><tr>' + t.head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      t.rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function list(items, cls) { return items && items.length ? '<ul class="' + (cls || "") + '">' + items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" : ""; }
  function header(title, back, color) {
    return '<header style="background:' + (color || "#263238") + '">' + (back ? '<a class="back" href="' + back + '">&#8592;</a>' : '<a class="back" href="../index.html" title="Back to Iron Making">&#8592;</a>') + "<h1>" + esc(title) + "</h1></header>";
  }
  function sceneBox(p, focus) {
    return '<div class="scene" id="scene"><svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid meet">' + window.SCENES[p.scene]() + "</svg></div>";
  }
  // animate viewBox to the focused area and highlight it
  function focusScene(focus) {
    var svg = document.querySelector("#scene svg");
    if (!svg) return;
    var all = svg.querySelectorAll(".area");
    for (var i = 0; i < all.length; i++) all[i].classList.toggle("dim", !!focus && all[i].id !== "a-" + focus);
    var to = [0, 0, 800, 450];
    if (focus) {
      var g = svg.querySelector("#a-" + focus);
      if (g) {
        g.classList.add("hl");
        var b = g.getBBox(), pad = 30, w = b.width + 2 * pad, h = b.height + 2 * pad;
        var ratio = 800 / 450;
        if (w / h > ratio) h = w / ratio; else w = h * ratio;
        var cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        to = [cx - w / 2, cy - h / 2, w, h];
      }
    }
    var from = [0, 0, 800, 450], t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / 1200), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      svg.setAttribute("viewBox", from.map(function (f, i) { return (f + (to[i] - f) * e).toFixed(1); }).join(" "));
      if (k < 1) requestAnimationFrame(step);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 350);
  }

  function home() {
    var cards = ORDER.map(function (id, i) {
      var p = PL[id], c = pct(id);
      return '<a class="card plant" href="#/p/' + id + '" style="--c:' + p.color + ';animation-delay:' + i * 0.08 + 's">' +
        '<div class="thumb"><svg viewBox="0 0 800 450">' + window.SCENES[p.scene]() + "</svg></div>" +
        '<div class="cbody"><h2>' + (i === 0 ? "Start here: " : "") + esc(p.name) + "</h2><p>" + p.areas.length + " areas · " + p.procedures.length + " practical procedures · quiz</p>" +
        '<div class="bar"><span style="width:' + c + '%"></span></div><small>' + c + "% complete</small></div></a>";
    }).join("");
    app.innerHTML = header("Training module") +
      '<main><section class="hero"><h2>Plant Training &amp; Certification</h2><p>Blast furnace, sinter, pellet and coke oven: area-wise training, animated process visuals, practical procedures, safety and certification tests.</p>' +
      '<p class="rule">Complete <b>Common Safety</b> first. Pass mark for every plant test: 70%.</p></section>' +
      '<a class="smarthero" href="#/smart/bf/casthouse"><span class="snew">NEW · SMART</span><span class="sic">🧠</span><h2>Smart Module</h2><p>Upload your own plant data: Excel, Word, PDF or CSV. Get a ready working procedure, suggestions and safety points for any area, offline on your phone.</p><span class="sgo">Try it now →</span></a>' + cards +
      '<a class="card psmc" href="#/psm"><div class="cbody"><h2>🛡 Safety: PSM Report Builder</h2><p>Enter area details, hazards, photos and documents. Get a standard Process Safety Management report (OSHA 1910.119, PHA, risk matrix, action plan) as PDF.</p></div></a>' +
      '<a class="card" href="#/videos"><div class="cbody"><h2>▶ Video library</h2><p>Researched process and safety / PSM videos for every plant.</p></div></a>' +
      '<a class="card" href="#/cert"><div class="cbody"><h2>My certificates</h2><p>Plant tests passed and certificates you can show to your in-charge.</p></div></a>' +
      '<footer>Developed by Niteen Kumar (NK) · Offline training app<br><small>Typical values are for training only. Always follow your plant SOPs and limits.</small></footer></main>';
  }

  function plant(id, tab) {
    var p = PL[id], s = pst(id);
    tab = tab || "overview";
    var tabs = [["overview", "Overview"], ["steps", "Process steps"], ["areas", "Areas"], ["procs", "Procedures"], ["emerg", "Emergency"], ["videos", "Videos"], ["quiz", "Final test"]];
    s.aq = s.aq || {}; s.pq = s.pq || {};
    var body = "";
    if (tab === "overview") {
      body = '<p class="lead">' + esc(p.intro) + "</p><h3>Process flow</h3><div class=\"flow\">" +
        p.flow.map(function (f, i) { return '<a href="#/p/' + id + "/step/" + i + '" style="animation-delay:' + (i * 0.6) + 's">' + esc(f) + "</a>"; }).join('<b class="arr">→</b>') + "</div>" +
        '<p class="small">Tap any step to see what to check, how to check it, and suggestions.</p>' +
        (p.quality ? "<h3>" + (id === "bf" ? "Furnace health indicators" : "Product quality targets") + "</h3>" + table(p.quality) : "") +
        (p.kpis ? "<h3>Plant productivity KPIs</h3>" + table(p.kpis) : "") +
        (id !== "safety" ? '<div class="note">Each area covers: purpose, key parameters, operator shift jobs, preventive maintenance, breakdowns and remedies, productivity KPIs, best practices, hazards and a section quiz.</div>' : "") +
        '<a class="btn" href="#/p/' + id + '/areas">Start area training →</a>';
    } else if (tab === "steps") {
      var S = (window.STEPS || {})[id] || [];
      body = '<p class="lead">Walk through the process step by step. Each step lists what to check, how to check it, how often, the OK limit and what to do if it is not OK, plus suggestions.</p>' +
        p.flow.map(function (f, i) { var st = S[i] || { c: [] }; var sq = (s.sq || {})[i];
          return '<a class="row" href="#/p/' + id + "/step/" + i + '"><span class="num">' + (i + 1) + "</span><span>" + esc(f) + "<small>" + st.c.length + " checks" + (sq != null ? " · quiz " + sq + "%" : "") + "</small></span></a>"; }).join("");
    } else if (tab === "areas") {
      body = p.areas.map(function (a, i) {
        var sq = s.aq[a.id];
        return '<a class="row" href="#/p/' + id + "/area/" + a.id + '"><span class="num">' + (i + 1) + "</span><span>" + esc(a.name) + "<small>" + (sq != null ? "Section quiz best: " + sq + "%" : "Section quiz not taken") + "</small></span>" + (s.areas[a.id] ? '<span class="tick">' + (sq >= 70 ? "★" : "✓") + "</span>" : "") + "</a>";
      }).join("");
    } else if (tab === "procs") {
      var types = [];
      p.procedures.forEach(function (pr) { if (types.indexOf(pr.type) < 0) types.push(pr.type); });
      body = types.map(function (ty) {
        return "<h3>" + esc(ty) + " procedures</h3>" + p.procedures.map(function (pr, i) {
          if (pr.type !== ty) return "";
          return '<a class="row" href="#/p/' + id + "/proc/" + i + '"><span class="num ' + ty.toLowerCase() + '">' + (i + 1) + "</span><span>" + esc(pr.title) + "<small>" + esc(pr.area) + " · " + pr.steps.length + " steps" + (s.pq[i] != null ? " · quiz " + s.pq[i] + "%" : "") + "</small></span>" + (s.procs[i] ? '<span class="tick">✓</span>' : "") + "</a>";
        }).join("");
      }).join("");
    } else if (tab === "emerg") {
      body = '<p class="lead">First actions in the most likely emergencies. Raise the alarm first, make yourself safe, then act only if trained.</p>' +
        p.emergencies.map(function (e) { return '<div class="emerg"><h4>⚠ ' + esc(e[0]) + "</h4><p>" + esc(e[1]) + "</p></div>"; }).join("");
    } else if (tab === "videos") {
      body = '<p class="lead">Process and safety videos for the ' + esc(p.name) + ".</p>" + window.videoList(id) +
        (id !== "safety" ? "<h3>Safety & PSM videos</h3>" + window.videoList("safety") : "") + '<a class="btn" href="#/psm">Open PSM report builder →</a>';
    } else if (tab === "quiz") {
      body = '<p class="lead">' + p.quiz.length + " questions. Pass mark 70%. Your best score: <b>" + (s.quiz || 0) + "%</b></p>" +
        '<a class="btn" href="#/p/' + id + '/test">Start the test →</a>';
    }
    app.innerHTML = header(p.name, "#/", p.color) + sceneBox(p) +
      '<nav class="tabs">' + tabs.map(function (t) { return '<a class="' + (t[0] === tab ? "on" : "") + '" href="#/p/' + id + "/" + t[0] + '">' + t[1] + "</a>"; }).join("") + "</nav><main>" + body + "</main>";
  }

  function area(id, aid) {
    var p = PL[id], a = p.areas.filter(function (x) { return x.id === aid; })[0];
    if (!a) return plant(id, "areas");
    var idx = p.areas.indexOf(a), next = p.areas[idx + 1];
    var s = pst(id); s.areas[aid] = 1; save(ST);
    var prev = p.areas[idx - 1];
    NAV = { prev: prev ? "#/p/" + id + "/area/" + prev.id : null, next: next ? "#/p/" + id + "/area/" + next.id : "#/p/" + id + "/procs", plant: id };
    app.innerHTML = header(a.name, "#/p/" + id + "/areas", p.color) + sceneBox(p) +
      "<main><p class=\"lead\">" + esc(a.purpose) + "</p>" +
      '<div id="typebox"></div>' +
      (a.equipment ? "<h3>Main equipment</h3><div class=\"chips\">" + a.equipment.map(function (e) { return "<span>" + esc(e) + "</span>"; }).join("") + "</div>" : "") +
      (a.table ? "<h3>Key parameters</h3>" + table(a.table) : "") +
      (a.list ? "<h3>Key points</h3>" + list(a.list) : "") +
      (a.note ? '<div class="note">' + esc(a.note) + "</div>" : "") +
      (a.problems ? "<h3>Common problems & first actions</h3>" + table({ head: ["Problem", "Sign", "First action"], rows: a.problems }) : "") +
      (a.ops ? '<h3 class="blue">👷 Operator shift jobs</h3><ol class="jobs">' + a.ops.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ol>" : "") +
      (a.maint ? '<h3 class="blue">🔧 Preventive maintenance schedule</h3>' + table(a.maint) : "") +
      (a.fails ? '<h3 class="blue">⚙ Common breakdowns & remedies</h3>' + table({ head: ["Breakdown", "Cause", "Remedy"], rows: a.fails }) : "") +
      (a.kpi ? '<h3 class="blue">📈 Productivity KPIs & levers</h3>' + table(a.kpi) : "") +
      (a.tips ? '<h3 class="blue">⭐ Best practices</h3>' + list(a.tips, "tips") : "") +
      (a.hazards ? '<h3 class="red">Hazards</h3>' + list(a.hazards, "haz") : "") +
      (a.controls ? '<h3 class="green">Safety controls</h3>' + list(a.controls, "ctl") : "") +
      (id !== "safety" ? '<a class="smartcard" href="#/smart/' + id + "/" + aid + '"><b>🧠 Smart Module: import your plant data</b><span>Upload Excel, Word, PDF or CSV data for this area. Get a working procedure, suggestions and safety considerations based on your data.</span></a>' : "") +
      '<div class="quizbox"><b>Section quiz</b><p>Check what you learned in this section before moving on.</p><a class="btn" href="#/p/' + id + "/aq/" + aid + '">Take the ' + esc(a.name) + " quiz →</a></div>" +
      '<div class="navbtns"><a class="btn ghost" href="#/p/' + id + '/areas">☰ All ' + esc(p.short) + ' sections</a>' + (next ? '<a class="btn ghost" href="#/p/' + id + "/area/" + next.id + '">Next: ' + esc(next.name) + " →</a>" : '<a class="btn ghost" href="#/p/' + id + '/procs">Go to practical procedures →</a>') + "</div></main>";
    focusScene(a.focus);
    typeBlock(id, a);
  }

  // ----- Type selector + in-depth module for the chosen type -----
  function typeBlock(id, a) {
    var box = document.getElementById("typebox");
    var T = ((window.TYPES || {})[id] || {})[a.id];
    if (!box || !T || !T.length) return;
    ST.cfg = ST.cfg || {};
    var key = id + "/" + a.id, sel = ST.cfg[key] || T[0].id;
    var t = T.filter(function (x) { return x.id === sel; })[0] || T[0];
    var L = function (arr, cls) { return arr && arr.length ? '<ul class="' + (cls || "") + '">' + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : ""; };
    var uid = "fl_" + a.id + "_" + t.id;
    box.innerHTML = '<div class="typesel"><b>Select the type used in your plant</b><div class="tchips">' +
      T.map(function (x) { return '<a data-t="' + x.id + '" class="' + (x.id === t.id ? "on" : "") + '">' + esc(x.n) + "</a>"; }).join("") + "</div></div>" +
      '<div class="tcard"><div class="tbadge">In-depth module</div><h2>' + esc(t.n) + '</h2><p class="ttag">' + esc(t.tag) + "</p><p>" + esc(t.what) + "</p>" +
      '<h3>▶ How it works (animated)</h3><div class="flowbox">' + window.flowSVG(t.flow, uid) + '</div><div class="fctl"><button class="btn ghost" id="fpp">⏸ Pause</button><small>Tap a step to jump</small></div>' +
      '<ol class="fsteps" id="' + uid + '_l">' + t.flow.map(function (f, i) { return '<li data-i="' + i + '"><b>' + esc(f[1]) + "</b> – " + esc(f[2]) + "</li>"; }).join("") + "</ol>" +
      (t.eq ? "<h3>Main equipment</h3><div class=\"chips\">" + t.eq.map(function (e) { return "<span>" + esc(e) + "</span>"; }).join("") + "</div>" : "") +
      (t.par ? "<h3>Key parameters</h3>" + table({ head: ["Parameter", "Typical value"], rows: t.par }) : "") +
      '<div class="pc"><div><h4>✔ Advantages</h4>' + L(t.pro, "ctl") + '</div><div><h4>✖ Limitations</h4>' + L(t.con, "haz") + "</div></div>" +
      (t.ops ? '<h3 class="blue">👷 Operating this type</h3>' + L(t.ops) : "") +
      (t.mnt ? '<h3 class="blue">🔧 Maintaining this type</h3>' + L(t.mnt) : "") +
      (t.saf ? '<h3 class="red">⚠ Safety for this type</h3>' + L(t.saf, "haz") : "") +
      (t.vid ? '<h3>🎬 Videos on this type</h3><div class="vids">' + t.vid.map(function (q) { return '<a class="vid" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(q) + '" target="_blank"><span class="play s">🔍</span><span>' + esc(q) + "<small>YouTube search</small></span></a>"; }).join("") + "</div>" : "") +
      (T.length > 1 ? "<h3>Compare all types</h3>" + table({ head: ["Type", "Recognise it by", "Main advantage", "Main limitation"], rows: T.map(function (x) { return [x.n, x.tag, (x.pro || [""])[0], (x.con || [""])[0]]; }) }) : "") +
      "</div><h3>General area knowledge</h3>";
    var ctl = window.flowPlay(uid, uid + "_l", t.flow.length);
    document.getElementById("fpp").onclick = function () { this.textContent = ctl.toggle() ? "⏸ Pause" : "▶ Play"; };
    var lis = box.querySelectorAll(".fsteps li, .fnode");
    for (var i = 0; i < lis.length; i++) lis[i].onclick = function () { ctl.show(+this.getAttribute("data-i")); };
    var ch = box.querySelectorAll(".tchips a");
    for (var j = 0; j < ch.length; j++) ch[j].onclick = function () { ST.cfg[key] = this.getAttribute("data-t"); save(ST); typeBlock(id, a); };
  }

  function stepPage(id, i) {
    var p = PL[id], S = (window.STEPS || {})[id] || [], st = S[i];
    if (!st || !p.flow[i]) return plant(id, "steps");
    var n = p.flow.length;
    NAV = { prev: i > 0 ? "#/p/" + id + "/step/" + (i - 1) : "#/p/" + id + "/steps", next: i < n - 1 ? "#/p/" + id + "/step/" + (i + 1) : "#/p/" + id + "/areas", plant: id };
    app.innerHTML = header(p.flow[i], "#/p/" + id + "/steps", p.color) + sceneBox(p) +
      '<main><div class="stepnav">' + p.flow.map(function (f, k) { return '<a href="#/p/' + id + "/step/" + k + '" class="' + (k === i ? "on" : k < i ? "done" : "") + '" title="' + esc(f) + '">' + (k + 1) + "</a>"; }).join("") + "</div>" +
      '<div class="sn">Process step ' + (i + 1) + " of " + n + "</div><h2 class=\"sth\">" + esc(p.flow[i]) + '</h2><p class="lead">' + esc(st.w) + "</p>" +
      '<h3 class="blue">🔍 Checks: what, how, when, OK limit, action</h3>' +
      st.c.map(function (c, k) {
        return '<div class="chk"><div class="chkh"><span class="cnum">' + (k + 1) + "</span><b>" + esc(c[0]) + "</b></div>" +
          '<div class="chkg"><div><small>How to check</small>' + esc(c[1]) + "</div><div><small>When / how often</small>" + esc(c[2]) + '</div><div class="ok"><small>OK when</small>' + esc(c[3]) + '</div><div class="nok"><small>If not OK</small>' + esc(c[4]) + "</div></div></div>";
      }).join("") +
      '<h3 class="blue">💡 Suggestions</h3>' + list(st.g, "tips") +
      '<div class="quizbox"><b>Step quiz</b><p>Test what to check at this step.</p><a class="btn" href="#/p/' + id + "/sq/" + i + '">Take the step quiz →</a></div>' +
      '<div class="navbtns">' + (i > 0 ? '<a class="btn ghost" href="#/p/' + id + "/step/" + (i - 1) + '">← ' + esc(p.flow[i - 1]) + "</a>" : "") + (i < n - 1 ? '<a class="btn" href="#/p/' + id + "/step/" + (i + 1) + '">' + esc(p.flow[i + 1]) + " →</a>" : '<a class="btn" href="#/p/' + id + '/areas">Area training →</a>') + "</div></main>";
    focusScene(st.f);
  }
  function stepQuestions(p, i) {
    var S = (window.STEPS || {})[p.id] || [], st = S[i], all = [];
    S.forEach(function (x) { x.c.forEach(function (c) { all.push(c); }); });
    var sh = function (a) { return a.slice().sort(function () { return Math.random() - .5; }); };
    var qs = [];
    st.c.forEach(function (c) {
      var wrongOk = sh(all.filter(function (x) { return x[3] !== c[3]; }).map(function (x) { return x[3]; })).slice(0, 3);
      var o = sh([c[3]].concat(wrongOk)); qs.push({ q: p.flow[i] + " – " + c[0] + ": when is it OK?", o: o, a: o.indexOf(c[3]), e: "How to check: " + c[1] + ". If not OK: " + c[4] + "." });
      var wrongHow = sh(all.filter(function (x) { return x[1] !== c[1]; }).map(function (x) { return x[1]; })).slice(0, 3);
      var o2 = sh([c[1]].concat(wrongHow)); qs.push({ q: p.flow[i] + " – how do you check " + c[0].toLowerCase() + "?", o: o2, a: o2.indexOf(c[1]), e: "Frequency: " + c[2] + "." });
    });
    return sh(qs).slice(0, 8);
  }
  function stepTest(id, i) {
    var p = PL[id];
    if (!((window.STEPS || {})[id] || [])[i]) return plant(id, "steps");
    runQuiz("Quiz: " + p.flow[i], "#/p/" + id + "/step/" + i, p.color, stepQuestions(p, i), function (res) {
      var s = pst(id); s.sq = s.sq || {}; if (res > (s.sq[i] || 0)) s.sq[i] = res; save(ST);
      return '<a class="btn ghost" href="#/p/' + id + "/step/" + i + '">Revise step</a>' + (i < p.flow.length - 1 ? '<a class="btn" href="#/p/' + id + "/step/" + (i + 1) + '">Next step →</a>' : '<a class="btn" href="#/p/' + id + '/areas">Area training →</a>');
    });
  }

  var FOCUS = { "Grinding": "grind","Coke oven battery": "battery", "By-product plant / battery": "byproduct", "Sinter strand": "strand", "Ignition hood": "ignition", "Rotary kiln": "kiln", "Balling": "balling", "Cast house": "casthouse", "Tuyere platform": "tuyere", "Hot blast stoves": "stoves", "All plants": "rules", "Bunkers, gas mains, tanks, kilns": "confined", "Gas zones": "gas" };
  function proc(id, i) {
    var p = PL[id], pr = p.procedures[i], cur = 0;
    if (!pr) return plant(id, "procs");
    NAV = { prev: i > 0 ? "#/p/" + id + "/proc/" + (i - 1) : null, next: i < p.procedures.length - 1 ? "#/p/" + id + "/proc/" + (i + 1) : "#/p/" + id + "/quiz", plant: id };
    app.innerHTML = header(pr.title, "#/p/" + id + "/procs", p.color) + sceneBox(p) +
      '<main><div class="chips ppe">' + pr.ppe.map(function (x) { return "<span>🦺 " + esc(x) + "</span>"; }).join("") + "</div>" +
      '<div class="permit">📋 ' + esc(pr.permit) + "</div>" +
      '<div class="progress"><span id="pbar"></span></div><div id="stepbox"></div>' +
      '<div class="navbtns"><button id="prev" class="btn ghost">← Back</button><button id="nxt" class="btn">Next →</button></div>' +
      '<div class="navbtns"><a class="btn ghost" href="#/p/' + id + '/procs">☰ All ' + esc(p.short) + ' procedures</a><a class="btn ghost" href="#/p/' + id + '/areas">Area sections</a></div><h3>All steps</h3><ol class="steps" id="allsteps">' + pr.steps.map(function (st, k) { return '<li data-k="' + k + '"><b>' + esc(st.t) + "</b> – " + esc(st.d) + "</li>"; }).join("") + "</ol></main>";
    focusScene(FOCUS[pr.area]);
    function show() {
      var st = pr.steps[cur];
      var box = document.getElementById("stepbox");
      box.innerHTML = '<div class="step"><div class="sn">Step ' + (cur + 1) + " of " + pr.steps.length + "</div><h3>" + esc(st.t) + "</h3><p>" + esc(st.d) + "</p>" + (st.w ? '<div class="warn">⚠ ' + esc(st.w) + "</div>" : "") + "</div>";
      document.getElementById("pbar").style.width = (100 * (cur + 1) / pr.steps.length) + "%";
      var lis = document.querySelectorAll("#allsteps li");
      for (var k = 0; k < lis.length; k++) { lis[k].className = k < cur ? "done" : k === cur ? "cur" : ""; }
      document.getElementById("prev").disabled = cur === 0;
      document.getElementById("nxt").textContent = cur === pr.steps.length - 1 ? "Finish → procedure quiz" : "Next →";
    }
    document.getElementById("prev").onclick = function () { if (cur > 0) { cur--; show(); } };
    document.getElementById("nxt").onclick = function () {
      if (cur < pr.steps.length - 1) { cur++; show(); }
      else { location.hash = "#/p/" + id + "/pq/" + i; }
    };
    var lis = document.querySelectorAll("#allsteps li");
    for (var k = 0; k < lis.length; k++) lis[k].onclick = function () { cur = +this.getAttribute("data-k"); show(); window.scrollTo(0, 0); };
    show();
  }

  function test(id) {
    var p = PL[id];
    // Final test = plant questions + a mix of section questions (operation, maintenance, KPIs).
    var mix = [];
    p.areas.forEach(function (a) { mix = mix.concat(window.areaQuiz(p, a).slice(0, 2)); });
    mix = mix.sort(function () { return Math.random() - .5; }).slice(0, 15);
    runQuiz(p.short + " test", "#/p/" + id + "/quiz", p.color, p.quiz.concat(mix), function (res) {
      var s = pst(id); if (res > (s.quiz || 0)) s.quiz = res; save(ST);
      return '<a class="btn ghost" href="#/p/' + id + '/areas">Revise areas</a><a class="btn" href="' + (res >= 70 ? "#/cert" : "#/p/" + id + "/test") + '">' + (res >= 70 ? "View certificate" : "Retry test") + "</a>";
    });
  }
  function areaTest(id, aid) {
    var p = PL[id], a = p.areas.filter(function (x) { return x.id === aid; })[0];
    if (!a) return plant(id, "areas");
    var idx = p.areas.indexOf(a), next = p.areas[idx + 1];
    runQuiz("Quiz: " + a.name, "#/p/" + id + "/area/" + aid, p.color, window.areaQuiz(p, a), function (res) {
      var s = pst(id); s.aq = s.aq || {}; if (res > (s.aq[aid] || 0)) s.aq[aid] = res; save(ST);
      return '<a class="btn ghost" href="#/p/' + id + "/area/" + aid + '">Revise section</a>' + (next ? '<a class="btn" href="#/p/' + id + "/area/" + next.id + '">Next section →</a>' : '<a class="btn" href="#/p/' + id + '/procs">Practical procedures →</a>');
    });
  }
  function procTest(id, i) {
    var p = PL[id], pr = p.procedures[i];
    if (!pr) return plant(id, "procs");
    runQuiz("Quiz: " + pr.title, "#/p/" + id + "/proc/" + i, p.color, window.procQuiz(pr), function (res) {
      var s = pst(id); s.pq = s.pq || {}; if (res > (s.pq[i] || 0)) s.pq[i] = res; if (res >= 70) s.procs[i] = 1; save(ST);
      return '<a class="btn ghost" href="#/p/' + id + "/proc/" + i + '">Repeat procedure</a><a class="btn" href="#/p/' + id + '/procs">All procedures →</a>';
    });
  }
  function runQuiz(title, back, color, list, done) {
    var qs = list.slice().sort(function () { return Math.random() - .5; });
    var cur = 0, score = 0;
    function show() {
      if (cur >= qs.length) {
        var res = Math.round(100 * score / qs.length);
        var btns = done(res);
        app.querySelector("main").innerHTML = '<div class="result ' + (res >= 70 ? "pass" : "fail") + '"><div class="big">' + res + "%</div><h3>" + (res >= 70 ? "Passed. Well done!" : "Not yet. Revise and try again.") + "</h3><p>" + score + " of " + qs.length + ' correct</p></div><div class="navbtns">' + btns + "</div>";
        return;
      }
      var q = qs[cur];
      app.querySelector("main").innerHTML = '<div class="sn">Question ' + (cur + 1) + " of " + qs.length + '</div><div class="progress"><span style="width:' + (100 * cur / qs.length) + '%"></span></div><h3 class="q">' + esc(q.q) + "</h3>" +
        q.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '">' + esc(o) + "</button>"; }).join("") + '<div id="exp"></div>';
      var bs = app.querySelectorAll(".opt");
      for (var k = 0; k < bs.length; k++) bs[k].onclick = function () {
        var pick = +this.getAttribute("data-k");
        for (var j = 0; j < bs.length; j++) { bs[j].disabled = true; if (j === q.a) bs[j].classList.add("right"); }
        if (pick === q.a) score++; else this.classList.add("wrong");
        document.getElementById("exp").innerHTML = '<div class="note">' + (pick === q.a ? "Correct. " : "Not quite. ") + esc(q.e) + '</div><button class="btn" id="go">' + (cur === qs.length - 1 ? "See result" : "Next question →") + "</button>";
        document.getElementById("go").onclick = function () { cur++; show(); window.scrollTo(0, 0); };
      };
    }
    app.innerHTML = header(title, back, color) + "<main></main>";
    show();
  }
  window.videoList = function (key) {
    return '<div class="vids">' + (window.VIDEOS[key] || []).map(function (v) {
      return '<a class="vid" href="' + v.u + '" target="_blank" rel="noopener"><span class="play' + (v.search ? " s" : "") + '">' + (v.search ? "🔍" : "▶") + "</span><span>" + esc(v.t) + "<small>" + esc(v.s) + "</small></span></a>";
    }).join("") + '</div><p class="small">Videos open in YouTube or your browser and need internet. "Search" links show the latest videos on that topic.</p>';
  };

  function cert() {
    var name = ST._name || "";
    var passed = ORDER.filter(function (id) { return pst(id).quiz >= 70; });
    app.innerHTML = header("My certificates", "#/") + '<main><label class="lbl2">Trainee name<input id="nm" value="' + esc(name) + '" placeholder="Enter your name"></label>' +
      (passed.length ? passed.map(function (id) {
        var p = PL[id];
        return '<div class="certc" style="--c:' + p.color + '"><div class="seal">NK</div><small>Certificate of Training</small><h2>' + esc(p.name) + '</h2><p>This certifies that</p><h3 class="cn">' + esc(name || "________") + "</h3><p>has completed the training module and passed the test with <b>" + pst(id).quiz + "%</b>.</p><small>Practical sign-off by area in-charge required before work authorisation.</small><div class=\"sig\">Niteen Kumar (NK)<br><small>Module developer</small></div></div>";
      }).join("") : '<p class="lead">No tests passed yet. Pass a plant test with 70% or more to unlock its certificate.</p>') + "</main>";
    document.getElementById("nm").oninput = function () {
      ST._name = this.value; save(ST);
      var cn = document.querySelectorAll(".cn");
      for (var i = 0; i < cn.length; i++) cn[i].textContent = this.value || "________";
    };
  }

  // Bottom navigation + "Go to section" drawer on every page.
  function drawNav() {
    var old = document.getElementById("bnav"); if (old) old.remove();
    var oldd = document.getElementById("drawer"); if (oldd) oldd.remove();
    var cur = location.hash || "#/";
    var bar = document.createElement("nav"); bar.id = "bnav";
    bar.innerHTML = '<a href="#/">🏠<small>Home</small></a>' +
      '<a class="' + (NAV.prev ? "" : "off") + '" href="' + (NAV.prev || "#") + '">◀<small>Previous</small></a>' +
      '<a id="secbtn" href="#">☰<small>Sections</small></a>' +
      '<a class="' + (NAV.next ? "" : "off") + '" href="' + (NAV.next || "#") + '">▶<small>Next</small></a>' +
      '<a href="#/psm">🛡<small>PSM</small></a>';
    document.body.appendChild(bar);
    var d = document.createElement("div"); d.id = "drawer";
    d.innerHTML = '<div class="dpanel"><div class="dhead"><b>Go to section</b><a id="dclose">✕</a></div>' +
      ORDER.map(function (id) {
        var p = PL[id];
        return '<details' + (NAV.plant === id ? " open" : "") + '><summary style="border-color:' + p.color + '">' + esc(p.name) + "</summary>" +
          '<div class="dtabs"><a href="#/p/' + id + '">Overview</a><a href="#/p/' + id + '/steps">Process steps</a><a href="#/p/' + id + '/procs">Procedures</a><a href="#/p/' + id + '/emerg">Emergency</a><a href="#/p/' + id + '/videos">Videos</a><a href="#/p/' + id + '/quiz">Final test</a>' + (id !== "safety" ? '<a class="dsm" href="#/smart/' + id + '/' + p.areas[0].id + '">🧠 Smart Module</a>' : "") + '</div>' +
          p.areas.map(function (a, i) { var u = "#/p/" + id + "/area/" + a.id; return '<a class="darea' + (cur === u ? " on" : "") + '" href="' + u + '">' + (i + 1) + ". " + esc(a.name) + "</a>"; }).join("") + "</details>";
      }).join("") +
      '<div class="dtabs extra"><a href="#/psm">PSM report builder</a><a href="#/videos">Video library</a><a href="#/cert">Certificates</a></div></div>';
    document.body.appendChild(d);
    document.getElementById("secbtn").onclick = function (e) { e.preventDefault(); d.classList.add("show"); };
    document.getElementById("dclose").onclick = function () { d.classList.remove("show"); };
    d.onclick = function (e) { if (e.target === d || e.target.tagName === "A" && e.target.id !== "dclose" && e.target.getAttribute("href")) d.classList.remove("show"); };
    var offs = bar.querySelectorAll("a.off"); for (var i = 0; i < offs.length; i++) offs[i].onclick = function (e) { e.preventDefault(); };
  }
  function route() {
    NAV = {};
    routeInner();
    var h = (location.hash || "#/").slice(2).split("/");
    if (h[0] === "p" && !NAV.plant) NAV.plant = h[1];
    if (h[0] === "p" && !h[2] || (h[0] === "p" && ["overview", "steps", "areas", "procs", "emerg", "videos", "quiz"].indexOf(h[2]) >= 0)) {
      var tabs = ["overview", "steps", "areas", "procs", "emerg", "videos", "quiz"], ti = Math.max(0, tabs.indexOf(h[2] || "overview")), oi = ORDER.indexOf(h[1]);
      NAV.prev = ti > 0 ? "#/p/" + h[1] + "/" + tabs[ti - 1] : (oi > 0 ? "#/p/" + ORDER[oi - 1] : null);
      NAV.next = ti < tabs.length - 1 ? "#/p/" + h[1] + "/" + tabs[ti + 1] : (oi < ORDER.length - 1 ? "#/p/" + ORDER[oi + 1] : null);
    }
    if (!h[0]) { NAV.next = "#/p/safety"; }
    drawNav();
  }
  function routeInner() {
    var h = (location.hash || "#/").slice(2).split("/");
    window.scrollTo(0, 0);
    if (h[0] === "p" && PL[h[1]]) {
      if (h[2] === "area") return area(h[1], h[3]);
      if (h[2] === "proc") return proc(h[1], +h[3]);
      if (h[2] === "test") return test(h[1]);
      if (h[2] === "step") return stepPage(h[1], +h[3]);
      if (h[2] === "sq") return stepTest(h[1], +h[3]);
      if (h[2] === "aq") return areaTest(h[1], h[3]);
      if (h[2] === "pq") return procTest(h[1], +h[3]);
      return plant(h[1], h[2]);
    }
    if (h[0] === "cert") return cert();
    window.__nkName = ST._name || "";
    if (h[0] === "smart") { NAV.plant = h[1]; return window.SMART(app, header, h[1], h[2]); }
    if (h[0] === "psm") {
      if (h[1] === "edit") return window.PSM.edit(app, header, h[2]);
      if (h[1] === "view") return window.PSM.view(app, header, h[2]);
      return window.PSM.list(app, header);
    }
    if (h[0] === "videos") {
      app.innerHTML = header("Video library", "#/") + "<main>" + ORDER.concat(["psm"]).map(function (k) { return "<h3>" + (k === "psm" ? "Process Safety Management (PSM)" : esc(PL[k].name)) + "</h3>" + window.videoList(k); }).join("") + "</main>";
      return;
    }
    home();
  }
  window.addEventListener("hashchange", route);
  route();
})();
