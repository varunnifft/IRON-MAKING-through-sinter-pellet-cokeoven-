// PSM (Process Safety Management) report builder based on the 14 elements of OSHA 29 CFR 1910.119,
// with a PHA (HAZOP-style) worksheet and 5x5 risk matrix. Reports are stored on the phone.
(function () {
  var KEY = "nk_psm_reports_v1";
  function all() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function store(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { alert("Phone storage is full. Remove some photos or old reports."); return false; } }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  var ELEMENTS = [
    ["c", "Employee participation", "Written plan for worker consultation; workers involved in PHA and have access to PSM information"],
    ["d", "Process safety information (PSI)", "Hazards of materials (SDS), technology (flow diagram, chemistry, limits), equipment (P&ID, materials, relief, electrical classification)"],
    ["e", "Process hazard analysis (PHA)", "HAZOP / What-if / FMEA by competent team; revalidated at least every 5 years; findings resolved"],
    ["f", "Operating procedures", "Written SOPs for start-up, normal, emergency shutdown, temporary operation; operating limits; certified annually"],
    ["g", "Training", "Initial and refresher training (at least every 3 years); competence verified and documented"],
    ["h", "Contractors", "Contractor safety performance checked; contractors briefed on hazards and emergency plan"],
    ["i", "Pre-startup safety review (PSSR)", "Before start-up of new or modified equipment: built to design, SOPs ready, PHA done, training done"],
    ["j", "Mechanical integrity", "Inspection and testing of vessels, piping, relief, controls, pumps; deficiencies corrected"],
    ["k", "Hot work permit", "Permit system for hot work on or near covered process"],
    ["l", "Management of change (MOC)", "Changes in chemicals, technology, equipment, procedures reviewed and approved before implementation"],
    ["m", "Incident investigation", "Investigation started within 48 hours; team; report and resolution of findings; kept 5 years"],
    ["n", "Emergency planning and response", "Emergency action plan; alarms; drills; rescue equipment"],
    ["o", "Compliance audits", "Audit at least every 3 years; findings documented and corrected"],
    ["p", "Trade secrets", "Information needed for PSM made available to those who need it"]
  ];
  var MATERIALS = {
    bf: [["Blast furnace gas", "~20-25% CO, N2, CO2, H2", "Toxic (CO), flammable, explosive with air"], ["Nitrogen", "N2", "Asphyxiant in purging and seals"], ["Oxygen (enrichment)", "O2", "Intensifies fire; oil-free systems"], ["Pulverised coal (PCI)", "Coal dust", "Dust explosion, fire in mills/bins"], ["Hot metal and slag", "1,450-1,520 °C liquid", "Burns, steam explosion with water"], ["Hot blast", "1,000-1,250 °C air, 3-4.5 bar", "Burns, high-pressure release"]],
    coke: [["Coke oven gas", "55-60% H2, 23-27% CH4, 5-8% CO", "Flammable (wide range), toxic CO, invisible flame"], ["Benzene / benzol", "C6H6", "Carcinogen, highly flammable"], ["Coal tar", "PAH mixture", "Carcinogen, fire, hot burns"], ["Ammonia / H2S", "NH3, H2S", "Toxic gases"], ["Sulphuric acid", "H2SO4", "Corrosive burns"], ["Coal dust", "Fine coal", "Dust explosion, spontaneous combustion"]],
    sinter: [["BF gas / mixed gas (ignition)", "CO-rich fuel gas", "Toxic, explosion in hood without flame"], ["Sinter waste gas", "CO, SO2, dust, dioxins", "Toxic, ESP explosion/fire"], ["Burnt lime", "CaO", "Exothermic with water, skin and eye burns"], ["Coke breeze dust", "Fine carbon", "Dust, fire"]],
    pellet: [["Kiln fuel (coal / gas / oil)", "Pulverised coal or fuel gas", "Dust explosion, flashback, fire"], ["Hot pellets", "~1,200 °C solids", "Burns, belt fires"], ["Bentonite / ore dust", "Fine dust", "Respiratory hazard"]],
    safety: [["Carbon monoxide", "CO", "Toxic asphyxiant"], ["Nitrogen", "N2", "Asphyxiant"]]
  };
  var L_TXT = ["", "Rare", "Unlikely", "Possible", "Likely", "Almost certain"];
  var S_TXT = ["", "Minor", "Moderate", "Serious", "Major", "Catastrophic"];
  function riskOf(s, l) { var r = s * l; return { r: r, lvl: r >= 15 ? "High" : r >= 8 ? "Medium" : "Low", col: r >= 15 ? "#e53935" : r >= 8 ? "#fb8c00" : "#43a047" }; }

  function blank(plantId, areaId) {
    var p = window.PLANTS.filter(function (x) { return x.id === plantId; })[0] || window.PLANTS[0];
    var a = p.areas.filter(function (x) { return x.id === areaId; })[0] || p.areas[0];
    var pha = (a.hazards || []).map(function (h) { return { node: a.name, dev: h, cause: "", cons: "", safe: "", s: 4, l: 3, rec: "", own: "", due: "" }; });
    if (!pha.length) pha.push({ node: a.name, dev: "", cause: "", cons: "", safe: "", s: 3, l: 3, rec: "", own: "", due: "" });
    var d = new Date().toISOString().slice(0, 10);
    return {
      id: "PSM-" + Date.now(), created: d, plant: p.id, area: a.id,
      company: "", site: "", dept: "", reportNo: "PSM/" + p.short.toUpperCase().replace(/\s/g, "") + "/" + d.replace(/-/g, "") , rev: "00", date: d,
      prepared: window.__nkName || "", reviewed: "", approved: "",
      scope: "Process safety review of " + a.name + " in the " + p.name + ".",
      desc: a.purpose || "", limits: a.table ? a.table.rows.map(function (r) { return r.join(" : "); }).join("\n") : "",
      method: "HAZOP / What-if", team: "",
      materials: (MATERIALS[p.id] || []).map(function (m) { return m.slice(); }),
      equipment: (a.equipment || []).join(", "),
      pha: pha,
      elements: ELEMENTS.map(function (e) { return { st: "", rem: "" }; }),
      summary: "", photos: [], docs: []
    };
  }

  function listPage(app, header) {
    var L = all();
    app.innerHTML = header("PSM Report Builder", "#/") + '<main><div class="hero"><h2>Process Safety Management report</h2><p>Fill in the area details, hazards and the 14 PSM elements (OSHA 29 CFR 1910.119). The app builds a standard PSM report with a PHA worksheet, 5×5 risk matrix, compliance score and action plan. Save it as PDF or share it.</p></div>' +
      '<h3>Start a new report</h3><label class="lbl2">Plant<select id="np">' + window.PLANTS.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + "</option>"; }).join("") + '</select></label><label class="lbl2">Area<select id="na"></select></label><button class="btn" id="go">Create report →</button>' +
      "<h3>Saved reports</h3>" + (L.length ? L.slice().reverse().map(function (r) { return '<a class="row" href="#/psm/edit/' + r.id + '"><span class="num">📄</span><span>' + esc(r.reportNo) + "<small>" + esc(r.date) + " · " + esc(r.areaName || r.area) + '</small></span></a>'; }).join("") : '<p class="lead">No reports yet.</p>') +
      '<h3>PSM reference videos & documents</h3>' + window.videoList("psm") + "</main>";
    var np = document.getElementById("np"), na = document.getElementById("na");
    function fill() { var p = window.PLANTS.filter(function (x) { return x.id === np.value; })[0]; na.innerHTML = p.areas.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + "</option>"; }).join(""); }
    np.onchange = fill; fill();
    document.getElementById("go").onclick = function () {
      var r = blank(np.value, na.value); r.areaName = na.options[na.selectedIndex].text;
      var L2 = all(); L2.push(r); if (store(L2)) location.hash = "#/psm/edit/" + r.id;
    };
  }

  function field(lbl, key, val, ta) {
    return '<label class="lbl2">' + lbl + (ta ? '<textarea data-k="' + key + '" rows="3">' + esc(val) + "</textarea>" : '<input data-k="' + key + '" value="' + esc(val) + '">') + "</label>";
  }
  function editPage(app, header, id) {
    var L = all(), r = L.filter(function (x) { return x.id === id; })[0];
    if (!r) { location.hash = "#/psm"; return; }
    function saveR() { var L2 = all().map(function (x) { return x.id === r.id ? r : x; }); store(L2); }
    var h = header("Edit " + r.reportNo, "#/psm") + "<main>" +
      '<div class="note">Fill what you know. Everything saves automatically on the phone. Tap "Generate report" at the end.</div>' +
      "<h3>1. Report details</h3>" + field("Company", "company", r.company) + field("Site / location", "site", r.site) + field("Department", "dept", r.dept) +
      field("Report number", "reportNo", r.reportNo) + field("Revision", "rev", r.rev) + field("Date", "date", r.date) +
      field("Prepared by", "prepared", r.prepared) + field("Reviewed by", "reviewed", r.reviewed) + field("Approved by", "approved", r.approved) +
      "<h3>2. Scope & process description</h3>" + field("Scope", "scope", r.scope, 1) + field("Process description", "desc", r.desc, 1) +
      field("Main equipment", "equipment", r.equipment, 1) + field("Safe operating limits (one per line)", "limits", r.limits, 1) +
      "<h3>3. Hazardous materials (PSI)</h3><div id=\"mats\"></div><button class=\"btn ghost\" id=\"addm\">+ Add material</button>" +
      "<h3>4. Process hazard analysis</h3>" + field("PHA method", "method", r.method) + field("PHA team (names, roles)", "team", r.team, 1) +
      (function(){var pp=window.PLANTS.filter(function(x){return x.id===r.plant;})[0];var aa=pp&&pp.areas.filter(function(x){return x.id===r.area;})[0];return aa&&aa.controls?'<div class="note"><b>Suggested safeguards for this area:</b> '+esc(aa.controls.join("; "))+'</div>':"";})() + '<div id="pha"></div><button class="btn ghost" id="addp">+ Add hazard row</button>' +
      "<h3>5. PSM elements (OSHA 1910.119)</h3><div id=\"els\"></div>" +
      "<h3>6. Area documents & photos</h3><p class=\"lead\">Attach site photos and document references (SOP, P&ID, permit, inspection certificate).</p>" +
      '<label class="btn ghost">📷 Add photos<input type="file" id="ph" accept="image/*" multiple hidden></label> <label class="btn ghost">📎 Add documents<input type="file" id="dc" multiple hidden></label>' +
      '<div id="att"></div>' +
      "<h3>7. Summary / conclusion</h3>" + field("Summary (optional – auto text used if blank)", "summary", r.summary, 1) +
      '<div class="navbtns"><a class="btn ghost" id="del">Delete</a><a class="btn" href="#/psm/view/' + r.id + '">Generate report →</a></div></main>';
    app.innerHTML = h;
    var ins = app.querySelectorAll("[data-k]");
    for (var i = 0; i < ins.length; i++) ins[i].oninput = function () { r[this.getAttribute("data-k")] = this.value; saveR(); };

    function drawMats() {
      document.getElementById("mats").innerHTML = r.materials.map(function (m, i) {
        return '<div class="pcard"><input data-m="' + i + ',0" value="' + esc(m[0]) + '" placeholder="Material"><input data-m="' + i + ',1" value="' + esc(m[1]) + '" placeholder="Composition / state"><input data-m="' + i + ',2" value="' + esc(m[2]) + '" placeholder="Hazards"><a class="x" data-dm="' + i + '">✕</a></div>';
      }).join("");
      bind("[data-m]", function (el) { var p = el.getAttribute("data-m").split(","); r.materials[+p[0]][+p[1]] = el.value; });
      clk("[data-dm]", function (el) { r.materials.splice(+el.getAttribute("data-dm"), 1); saveR(); drawMats(); });
    }
    function sel(name, i, v, txt) { return '<select data-p="' + i + "," + name + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + (n == v ? " selected" : "") + ">" + n + " " + txt[n] + "</option>"; }).join("") + "</select>"; }
    function drawPha() {
      document.getElementById("pha").innerHTML = r.pha.map(function (p, i) {
        var rk = riskOf(p.s, p.l);
        return '<div class="pcard"><b>Row ' + (i + 1) + '</b> <span class="rk" style="background:' + rk.col + '">Risk ' + rk.r + " " + rk.lvl + '</span><a class="x" data-dp="' + i + '">✕</a>' +
          '<input data-p="' + i + ',node" value="' + esc(p.node) + '" placeholder="Node / equipment">' +
          '<input data-p="' + i + ',dev" value="' + esc(p.dev) + '" placeholder="Hazard / deviation (e.g. CO leak, high pressure)">' +
          '<input data-p="' + i + ',cause" value="' + esc(p.cause) + '" placeholder="Cause">' +
          '<input data-p="' + i + ',cons" value="' + esc(p.cons) + '" placeholder="Consequence">' +
          '<textarea data-p="' + i + ',safe" rows="2" placeholder="Existing safeguards">' + esc(p.safe) + "</textarea>" +
          '<div class="two"><label>Severity' + sel("s", i, p.s, S_TXT) + "</label><label>Likelihood" + sel("l", i, p.l, L_TXT) + "</label></div>" +
          '<textarea data-p="' + i + ',rec" rows="2" placeholder="Recommendation / action">' + esc(p.rec) + "</textarea>" +
          '<div class="two"><input data-p="' + i + ',own" value="' + esc(p.own) + '" placeholder="Action owner"><input type="date" data-p="' + i + ',due" value="' + esc(p.due) + '"></div></div>';
      }).join("");
      bind("[data-p]", function (el) { var p = el.getAttribute("data-p").split(","); r.pha[+p[0]][p[1]] = (p[1] === "s" || p[1] === "l") ? +el.value : el.value; if (p[1] === "s" || p[1] === "l") drawPha(); });
      clk("[data-dp]", function (el) { r.pha.splice(+el.getAttribute("data-dp"), 1); saveR(); drawPha(); });
    }
    function drawEls() {
      document.getElementById("els").innerHTML = ELEMENTS.map(function (e, i) {
        var v = r.elements[i];
        return '<div class="pcard"><b>' + (i + 1) + ". " + esc(e[1]) + "</b> <small>(1910.119(" + e[0] + "))</small><p class=\"hint\">" + esc(e[2]) + "</p>" +
          '<div class="seg">' + ["Yes", "Partial", "No", "N/A"].map(function (s) { return '<a data-e="' + i + '" data-v="' + s + '" class="' + (v.st === s ? "on " + s : "") + '">' + s + "</a>"; }).join("") + "</div>" +
          '<input data-er="' + i + '" value="' + esc(v.rem) + '" placeholder="Evidence / remarks"></div>';
      }).join("");
      clk("[data-e]", function (el) { r.elements[+el.getAttribute("data-e")].st = el.getAttribute("data-v"); saveR(); drawEls(); });
      bind("[data-er]", function (el) { r.elements[+el.getAttribute("data-er")].rem = el.value; });
    }
    function drawAtt() {
      document.getElementById("att").innerHTML = '<div class="thumbs">' + r.photos.map(function (p, i) { return '<div><img src="' + p.d + '"><input data-pc="' + i + '" value="' + esc(p.c) + '" placeholder="Caption"><a class="x" data-dph="' + i + '">✕</a></div>'; }).join("") + "</div>" +
        r.docs.map(function (d, i) { return '<div class="pcard">📎 ' + esc(d.n) + ' <small>' + esc(d.sz) + '</small><input data-dr="' + i + '" value="' + esc(d.ref) + '" placeholder="Document no. / remarks"><a class="x" data-dd="' + i + '">✕</a></div>'; }).join("");
      bind("[data-pc]", function (el) { r.photos[+el.getAttribute("data-pc")].c = el.value; });
      bind("[data-dr]", function (el) { r.docs[+el.getAttribute("data-dr")].ref = el.value; });
      clk("[data-dph]", function (el) { r.photos.splice(+el.getAttribute("data-dph"), 1); saveR(); drawAtt(); });
      clk("[data-dd]", function (el) { r.docs.splice(+el.getAttribute("data-dd"), 1); saveR(); drawAtt(); });
    }
    function bind(q, f) { var e = app.querySelectorAll(q); for (var i = 0; i < e.length; i++) e[i].oninput = e[i].onchange = function () { f(this); saveR(); }; }
    function clk(q, f) { var e = app.querySelectorAll(q); for (var i = 0; i < e.length; i++) e[i].onclick = function () { f(this); }; }
    document.getElementById("addm").onclick = function () { r.materials.push(["", "", ""]); saveR(); drawMats(); };
    document.getElementById("addp").onclick = function () { r.pha.push({ node: r.areaName || "", dev: "", cause: "", cons: "", safe: "", s: 3, l: 3, rec: "", own: "", due: "" }); saveR(); drawPha(); };
    document.getElementById("del").onclick = function () { if (confirm("Delete this report?")) { store(all().filter(function (x) { return x.id !== r.id; })); location.hash = "#/psm"; } };
    document.getElementById("ph").onchange = function () {
      var files = [].slice.call(this.files).slice(0, 8 - r.photos.length);
      files.forEach(function (f) {
        var rd = new FileReader();
        rd.onload = function () {
          var img = new Image();
          img.onload = function () {
            var c = document.createElement("canvas"), k = Math.min(1, 900 / Math.max(img.width, img.height));
            c.width = img.width * k; c.height = img.height * k;
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            r.photos.push({ d: c.toDataURL("image/jpeg", 0.6), c: f.name.replace(/\.[^.]+$/, "") });
            saveR(); drawAtt();
          };
          img.src = rd.result;
        };
        rd.readAsDataURL(f);
      });
    };
    document.getElementById("dc").onchange = function () {
      [].slice.call(this.files).forEach(function (f) { r.docs.push({ n: f.name, sz: Math.round(f.size / 1024) + " KB", ref: "" }); });
      saveR(); drawAtt();
    };
    drawMats(); drawPha(); drawEls(); drawAtt();
  }

  function viewPage(app, header, id) {
    var r = all().filter(function (x) { return x.id === id; })[0];
    if (!r) { location.hash = "#/psm"; return; }
    var p = window.PLANTS.filter(function (x) { return x.id === r.plant; })[0];
    var counts = { High: 0, Medium: 0, Low: 0 }, grid = {};
    r.pha.forEach(function (x) { var k = riskOf(x.s, x.l); counts[k.lvl]++; grid[x.s + "_" + x.l] = (grid[x.s + "_" + x.l] || 0) + 1; });
    var sc = { Yes: 1, Partial: 0.5, No: 0 }, num = 0, den = 0, gaps = [];
    r.elements.forEach(function (e, i) { if (e.st && e.st !== "N/A") { den++; num += sc[e.st]; } if (e.st === "No" || e.st === "Partial" || !e.st) gaps.push(ELEMENTS[i][1] + (e.st ? " (" + e.st + ")" : " (not assessed)")); });
    var comp = den ? Math.round(100 * num / den) : 0;
    var summary = r.summary || ("A process safety review of " + (r.areaName || r.area) + " (" + p.name + ") was carried out on " + r.date + " using " + r.method + ". " + r.pha.length + " hazard scenarios were assessed: " + counts.High + " high, " + counts.Medium + " medium and " + counts.Low + " low risk. PSM element compliance is " + comp + "% across " + den + " assessed elements. " + (counts.High ? "High-risk scenarios need action before continued operation without additional controls." : "No high-risk scenarios remain at the assessed controls."));
    var mx = "<table class=\"mx\"><tr><th>S \\ L</th>" + [1, 2, 3, 4, 5].map(function (l) { return "<th>" + l + "<br><small>" + L_TXT[l] + "</small></th>"; }).join("") + "</tr>" +
      [5, 4, 3, 2, 1].map(function (s) { return "<tr><th>" + s + " <small>" + S_TXT[s] + "</small></th>" + [1, 2, 3, 4, 5].map(function (l) { var k = riskOf(s, l); return '<td style="background:' + k.col + '">' + (grid[s + "_" + l] || "") + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
    var actions = r.pha.map(function (x, i) { return { i: i + 1, x: x, k: riskOf(x.s, x.l) }; }).filter(function (o) { return o.x.rec; }).sort(function (a, b) { return b.k.r - a.k.r; });
    var html = '<div class="report" id="report">' +
      '<div class="rhead"><div class="seal">NK</div><h1>PROCESS SAFETY MANAGEMENT REPORT</h1><p>' + esc(r.company || "[Company]") + " · " + esc(r.site || "[Site]") + "</p></div>" +
      '<table class="meta"><tr><th>Report no.</th><td>' + esc(r.reportNo) + "</td><th>Revision</th><td>" + esc(r.rev) + "</td></tr><tr><th>Plant</th><td>" + esc(p.name) + "</td><th>Area / unit</th><td>" + esc(r.areaName || r.area) + "</td></tr><tr><th>Department</th><td>" + esc(r.dept) + "</td><th>Date</th><td>" + esc(r.date) + "</td></tr><tr><th>Standard</th><td colspan=3>OSHA 29 CFR 1910.119 elements; PHA by " + esc(r.method) + "</td></tr></table>" +
      "<h2>1. Executive summary</h2><p>" + esc(summary) + "</p>" +
      '<div class="kpis"><div><b>' + r.pha.length + "</b>Scenarios</div><div style=\"color:#e53935\"><b>" + counts.High + "</b>High risk</div><div style=\"color:#fb8c00\"><b>" + counts.Medium + "</b>Medium</div><div style=\"color:#43a047\"><b>" + counts.Low + "</b>Low</div><div><b>" + comp + "%</b>PSM compliance</div></div>" +
      "<h2>2. Scope</h2><p>" + esc(r.scope) + "</p>" +
      "<h2>3. Process safety information</h2><h3>3.1 Process description</h3><p>" + esc(r.desc) + "</p><h3>3.2 Main equipment</h3><p>" + esc(r.equipment || "—") + "</p>" +
      "<h3>3.3 Safe operating limits</h3>" + (r.limits ? "<ul>" + r.limits.split("\n").filter(Boolean).map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" : "<p>—</p>") +
      "<h3>3.4 Hazardous materials</h3><table><tr><th>Material</th><th>Composition / state</th><th>Hazards</th></tr>" + r.materials.map(function (m) { return "<tr><td>" + esc(m[0]) + "</td><td>" + esc(m[1]) + "</td><td>" + esc(m[2]) + "</td></tr>"; }).join("") + "</table>" +
      "<h2>4. Process hazard analysis</h2><p><b>Method:</b> " + esc(r.method) + "<br><b>Team:</b> " + esc(r.team || "—") + "</p>" +
      "<table class=\"pha\"><tr><th>#</th><th>Node</th><th>Hazard / deviation</th><th>Cause</th><th>Consequence</th><th>Safeguards</th><th>S</th><th>L</th><th>Risk</th><th>Recommendation</th></tr>" +
      r.pha.map(function (x, i) { var k = riskOf(x.s, x.l); return "<tr><td>" + (i + 1) + "</td><td>" + esc(x.node) + "</td><td>" + esc(x.dev) + "</td><td>" + esc(x.cause) + "</td><td>" + esc(x.cons) + "</td><td>" + esc(x.safe) + "</td><td>" + x.s + "</td><td>" + x.l + '</td><td style="background:' + k.col + ';color:#fff">' + k.r + " " + k.lvl + "</td><td>" + esc(x.rec) + "</td></tr>"; }).join("") + "</table>" +
      "<h3>4.1 Risk matrix (number of scenarios)</h3>" + mx + "<p class=\"small\">Risk = Severity × Likelihood. Low 1-7, Medium 8-14, High 15-25.</p>" +
      "<h2>5. PSM element compliance</h2><table><tr><th>#</th><th>Element (1910.119)</th><th>Status</th><th>Evidence / remarks</th></tr>" +
      ELEMENTS.map(function (e, i) { var v = r.elements[i]; var c = { Yes: "#43a047", Partial: "#fb8c00", No: "#e53935" }[v.st] || "#90a4ae"; return "<tr><td>" + (i + 1) + "</td><td>" + esc(e[1]) + " (" + e[0] + ")</td><td style=\"color:" + c + ';font-weight:700">' + esc(v.st || "Not assessed") + "</td><td>" + esc(v.rem) + "</td></tr>"; }).join("") + "</table>" +
      "<p><b>Compliance score:</b> " + comp + "% (Yes = 1, Partial = 0.5, No = 0; N/A excluded)</p>" +
      (gaps.length ? "<h3>5.1 Gaps to close</h3><ul>" + gaps.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul>" : "") +
      "<h2>6. Action plan</h2>" + (actions.length ? "<table><tr><th>PHA #</th><th>Action</th><th>Risk</th><th>Owner</th><th>Target date</th><th>Status</th></tr>" + actions.map(function (o) { return "<tr><td>" + o.i + "</td><td>" + esc(o.x.rec) + '</td><td style="background:' + o.k.col + ';color:#fff">' + o.k.lvl + "</td><td>" + esc(o.x.own) + "</td><td>" + esc(o.x.due) + "</td><td>Open</td></tr>"; }).join("") + "</table>" : "<p>No recommendations recorded.</p>") +
      "<h2>7. Attachments</h2>" + (r.docs.length ? "<table><tr><th>Document</th><th>Reference / remarks</th></tr>" + r.docs.map(function (d) { return "<tr><td>" + esc(d.n) + "</td><td>" + esc(d.ref) + "</td></tr>"; }).join("") + "</table>" : "") +
      (r.photos.length ? '<div class="rphotos">' + r.photos.map(function (ph, i) { return "<figure><img src=\"" + ph.d + "\"><figcaption>Photo " + (i + 1) + ": " + esc(ph.c) + "</figcaption></figure>"; }).join("") + "</div>" : "") + (!r.docs.length && !r.photos.length ? "<p>None.</p>" : "") +
      "<h2>8. Sign-off</h2><table class=\"sign\"><tr><th>Prepared by</th><th>Reviewed by</th><th>Approved by</th></tr><tr><td>" + esc(r.prepared) + "<br><br>Sign / date:</td><td>" + esc(r.reviewed) + "<br><br>Sign / date:</td><td>" + esc(r.approved) + "<br><br>Sign / date:</td></tr></table>" +
      '<p class="small">Generated with Iron Making Training module (developed by Niteen Kumar). Values and risk ratings must be verified by the PHA team against plant data.</p></div>';
    html = html.replace(/<table/g, '<div class="tw rtw"><table').replace(/<\/table>/g, "</table></div>");
    app.innerHTML = header(r.reportNo, "#/psm/edit/" + r.id) + '<main><div class="navbtns noprint"><a class="btn ghost" href="#/psm/edit/' + r.id + '">✎ Edit</a><button class="btn" id="pdf">Save as PDF / Print</button><button class="btn ghost" id="shr">Share text</button></div>' + html + "</main>";
    document.getElementById("pdf").onclick = function () {
      if (window.Android && Android.printPage) Android.printPage(r.reportNo); else window.print();
    };
    document.getElementById("shr").onclick = function () {
      var txt = document.getElementById("report").innerText;
      if (window.Android && Android.shareText) Android.shareText(r.reportNo, txt);
      else if (navigator.share) navigator.share({ title: r.reportNo, text: txt });
      else { navigator.clipboard && navigator.clipboard.writeText(txt); alert("Report text copied."); }
    };
  }

  window.PSM = { list: listPage, edit: editPage, view: viewPage };
})();
