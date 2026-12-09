// Section quizzes: hand-written questions for text-only sections + auto-built questions from every
// parameter table, hazard list, control list and procedure, so every section and procedure has a quiz.
(function () {
  var HAND = {
    rules: [
      { q: "Before working on a conveyor you must:", o: ["Ask the operator to watch it", "Apply LOTO: isolate, lock, tag and try", "Switch it off at the panel only", "Work quickly"], a: 1, e: "Life-saving rule 2." },
      { q: "Above what height is a full body harness mandatory?", o: ["0.5 m", "1.8 m", "6 m", "Never"], a: 1, e: "Life-saving rule 4." },
      { q: "A near miss should be reported:", o: ["Only if someone is hurt", "The same shift", "At the monthly meeting", "Never"], a: 1, e: "Near misses show where the next injury will happen." }
    ],
    confined: [
      { q: "Isolation of a confined space for gas must be by:", o: ["Closing a valve", "Blinds / spectacle blinds", "A notice board", "Opening a manhole"], a: 1, e: "Valves can pass gas." },
      { q: "Safe oxygen range for entry:", o: ["15-18%", "19.5-23.5%", "25-30%", "Any"], a: 1, e: "Below 19.5% is oxygen-deficient; above 23.5% is a fire risk." },
      { q: "The standby person at the entry should:", o: ["Enter to help at once", "Stay outside, keep contact and raise rescue", "Go for tea", "Close the manhole"], a: 1, e: "Standby never enters without rescue equipment and backup." }
    ],
    height: [
      { q: "100% tie-off means:", o: ["Using one lanyard sometimes", "One lanyard always attached while moving", "Tying tools only", "No harness"], a: 1, e: "Double lanyard lets you move while always connected." },
      { q: "Combustibles must be removed within what distance for hot work?", o: ["1 m", "11 m (35 ft)", "100 m", "None"], a: 1, e: "Sparks travel far." },
      { q: "Scaffold may be used only when it carries:", o: ["A red tag", "A green tag", "No tag", "A paint mark"], a: 1, e: "Green tag = inspected and safe." }
    ],
    molten: [
      { q: "Why are tools preheated before touching molten metal?", o: ["To clean them", "To drive off moisture and avoid explosion", "To make them heavier", "No reason"], a: 1, e: "Trapped moisture flashes to steam." },
      { q: "A jam on a running belt should be cleared:", o: ["By hand quickly", "With a rod while running", "After stopping and isolating", "By kicking"], a: 2, e: "Never reach into running equipment." },
      { q: "To look into a taphole or tuyere use:", o: ["Bare eyes", "Cobalt-blue or shaded glass", "Sunglasses", "Mobile camera"], a: 1, e: "Protects from intense light and IR." }
    ],
    top: [
      { q: "The rotating chute on a bell-less top is used to:", o: ["Cool the gas", "Distribute burden in rings", "Inject coal", "Tap the furnace"], a: 1, e: "Ring distribution controls gas flow." },
      { q: "Top bunker is pressurised before the lower seal opens to:", o: ["Equal furnace top pressure", "Cool material", "Weigh coke", "Test CO"], a: 0, e: "Otherwise gas blows back through the bunker." },
      { q: "Who may work on top valves?", o: ["Anyone free", "SCBA-equipped, permit-holding team", "Visitors", "Only contractors"], a: 1, e: "CO near valves often exceeds 100 ppm." }
    ],
    body: [
      { q: "Rising H2 in top gas can indicate:", o: ["Water leak from cooling", "Good operation", "High coke rate", "Low blast"], a: 0, e: "Water reacting with coke makes H2." },
      { q: "A sudden rise in hearth bottom temperature warns of:", o: ["Hearth wear", "Better productivity", "Low Si", "Nothing"], a: 0, e: "Inform the section head at once." }
    ],
    sgp: [
      { q: "If SGP granulation water fails, slag must go to:", o: ["Same tank anyway", "Emergency slag pit", "The cast house floor", "Ladle"], a: 1, e: "Molten slag in low water explodes." },
      { q: "Who controls wagon movement in hot metal logistics?", o: ["Anyone nearby", "The signal person", "Crane operator", "No one"], a: 1, e: "Nobody between moving wagons." }
    ],
    pcooler: [
      { q: "Hot air from the annular cooler is used as:", o: ["Waste", "Secondary air to kiln and heat for grate", "Cooling water", "Breathing air"], a: 1, e: "Heat recovery saves fuel." },
      { q: "Why are hot pellet spills especially dangerous?", o: ["They roll far", "They are cold", "They are light", "They dissolve"], a: 0, e: "Stay off spill walkways; wear covered footwear." }
    ]
  };
  var NOT_HAZ = ["Good housekeeping", "Adequate lighting", "Trained operator on duty", "Clear walkways", "Updated SOP displayed"];
  var UNSAFE = ["Bypass the interlock to save time", "Clean a running conveyor by hand", "Enter without gas test if no smell", "Remove guards during operation", "Work alone in a CO zone", "Use water on molten metal spill"];

  function shuffle(a) { return a.map(function (x) { return [Math.random(), x]; }).sort(function (p, q) { return p[0] - q[0]; }).map(function (x) { return x[1]; }); }
  function mk(q, right, wrongs, e) {
    var w = [];
    wrongs.forEach(function (x) { if (x !== right && w.indexOf(x) < 0) w.push(x); });
    w = shuffle(w).slice(0, 3);
    if (w.length < 2) return null;
    var o = shuffle([right].concat(w));
    return { q: q, o: o, a: o.indexOf(right), e: e || "" };
  }
  function pool(plant, col) {
    var p = [];
    plant.areas.forEach(function (a) { if (a.table) a.table.rows.forEach(function (r) { if (r[col]) p.push(r[col]); }); });
    return p;
  }
  window.areaQuiz = function (plant, a) {
    var qs = (HAND[a.id] || []).slice();
    if (a.table && a.table.head.length >= 2) {
      var rows = a.table.rows, h = a.table.head, all = pool(plant, 1);
      shuffle(rows.slice()).slice(0, 4).forEach(function (r) {
        var others = rows.filter(function (x) { return x !== r; }).map(function (x) { return x[1]; });
        if (others.length < 3) others = others.concat(shuffle(all));
        var q = mk(h[0] + ": " + r[0] + " – which " + h[1].toLowerCase() + " is correct?", r[1], others, r[2] ? r[2] : "");
        if (q) qs.push(q);
      });
    }
    // Type questions: recognise each type from its description
    var TT = ((window.TYPES || {})[plant.id] || {})[a.id];
    if (TT && TT.length > 1) {
      var names = TT.map(function (x) { return x.n; });
      shuffle(TT.slice()).slice(0, 3).forEach(function (x) {
        var qt = mk("Which " + a.name + " type is this: \"" + x.tag + "\"?", x.n, names, x.what);
        if (qt) qs.push(qt);
        if (x.par && x.par.length) { var pr = x.par[0]; var qp = mk(x.n + " – " + pr[0] + ": typical value?", pr[1], TT.map(function (y) { return y.par && y.par[0] ? y.par[0][1] : ""; }).concat(["Not measured", "Zero"]).filter(Boolean), ""); if (qp) qs.push(qp); }
      });
    }
    // Operation & maintenance questions
    function tq(t, ansCol, n, tmpl) {
      if (!t || t.rows.length < 3) return;
      var col = t.rows.map(function (x) { return x[ansCol]; });
      shuffle(t.rows.slice()).slice(0, n).forEach(function (r) {
        var q = mk(tmpl(r), r[ansCol], col, t.head.map(function (hd, i) { return hd + ": " + r[i]; }).join(" | "));
        if (q) qs.push(q);
      });
    }
    tq(a.maint, 1, 2, function (r) { return "Maintenance – " + r[0] + ": which preventive task is correct?"; });
    tq(a.kpi, 1, 2, function (r) { return "KPI – " + r[0] + ": what is the typical target?"; });
    if (a.fails) tq({ head: ["Breakdown", "Cause", "Remedy"], rows: a.fails }, 2, 2, function (r) { return "Breakdown – " + r[0] + ": what is the correct remedy?"; });
    if (a.ops && a.ops.length >= 2) {
      var op = shuffle(a.ops.slice())[0];
      var qo = mk("Which is a correct operator shift job in " + a.name + "?", op, UNSAFE, "Shift jobs: " + a.ops.join(" "));
      if (qo) qs.push(qo);
    }
    if (a.hazards && a.hazards.length) {
      var hz = shuffle(a.hazards.slice())[0];
      var q2 = mk("Which of these is a hazard in " + a.name + "?", hz, NOT_HAZ, "Listed hazards for this area: " + a.hazards.join("; ") + ".");
      if (q2) qs.push(q2);
    }
    if (a.controls && a.controls.length) {
      var ct = shuffle(a.controls.slice())[0];
      var q3 = mk("Which is a correct safety control in " + a.name + "?", ct, UNSAFE, "The other options are unsafe acts.");
      if (q3) qs.push(q3);
    }
    if (a.list && !HAND[a.id] && a.list.length >= 2) {
      var li = shuffle(a.list.slice())[0];
      var q4 = mk("Which statement is correct for " + a.name + "?", li, UNSAFE, "");
      if (q4) qs.push(q4);
    }
    return qs;
  };
  window.procQuiz = function (pr) {
    var qs = [], st = pr.steps, titles = st.map(function (s) { return s.t; });
    for (var k = 0; k < st.length - 1 && qs.length < 3; k += Math.max(1, Math.floor(st.length / 3))) {
      var q = mk("In '" + pr.title + "', what comes right after '" + st[k].t + "'?", st[k + 1].t, titles.filter(function (t, i) { return i !== k && i !== k + 1; }), "Correct order: " + titles.join(" → "));
      if (q) qs.push(q);
    }
    var w = st.filter(function (s) { return s.w; });
    if (w.length) {
      var s1 = w[0];
      var q2 = mk("Which step carries this warning: \"" + s1.w + "\"", s1.t, titles, "");
      if (q2) qs.push(q2);
    }
    qs.push(mk("Which permit / authorisation is needed for '" + pr.title + "'?", pr.permit, ["No permit needed", "Verbal OK from any colleague", "Only a phone call", "Visitor pass"], ""));
    return qs.filter(Boolean);
  };
})();
