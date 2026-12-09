// SMART MODULE: import plant data (Excel .xlsx, Word .docx, PDF, CSV, TXT) and generate a working
// procedure, suggestions and safety considerations for the selected plant area and type.
// Everything runs offline on the phone. Rule-based engine using the app's knowledge base.
// Libraries: JSZip (MIT) and pdf.js (Apache-2.0), bundled in lib/.
(function () {
  var KEY = "nk_smart_reports_v1";
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function loadScript(src) {
    return new Promise(function (ok, bad) {
      if (document.querySelector('script[src="' + src + '"]')) return ok();
      var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error("Could not load " + src)); }; document.head.appendChild(s);
    });
  }

  // ---------------- FILE READERS -> {name, kind, rows:[[cell]], note} ----------------
  function readAB(f) { return new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = bad; r.readAsArrayBuffer(f); }); }
  function readTxt(f) { return new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = bad; r.readAsText(f); }); }
  function xml(s) { return new DOMParser().parseFromString(s, "application/xml"); }
  function byTag(node, tag) { return [].slice.call(node.getElementsByTagNameNS("*", tag)); }
  function colIdx(ref) { var m = /^([A-Z]+)/.exec(ref || "A"), n = 0; for (var i = 0; i < m[1].length; i++) n = n * 26 + m[1].charCodeAt(i) - 64; return n - 1; }

  function readXlsx(ab) {
    return JSZip.loadAsync(ab).then(function (z) {
      var ssP = z.file("xl/sharedStrings.xml") ? z.file("xl/sharedStrings.xml").async("string") : Promise.resolve("");
      return ssP.then(function (ss) {
        var shared = ss ? byTag(xml(ss), "si").map(function (si) { return byTag(si, "t").map(function (t) { return t.textContent; }).join(""); }) : [];
        var sheets = Object.keys(z.files).filter(function (n) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); }).sort();
        return Promise.all(sheets.map(function (n) { return z.file(n).async("string"); })).then(function (docs) {
          var rows = [];
          docs.forEach(function (d, si) {
            byTag(xml(d), "row").forEach(function (r) {
              var out = [];
              byTag(r, "c").forEach(function (c) {
                var t = c.getAttribute("t"), v = byTag(c, "v")[0], is = byTag(c, "t");
                var val = t === "s" && v ? shared[+v.textContent] : t === "inlineStr" ? is.map(function (x) { return x.textContent; }).join("") : v ? v.textContent : "";
                out[colIdx(c.getAttribute("r"))] = val;
              });
              for (var i = 0; i < out.length; i++) if (out[i] == null) out[i] = "";
              if (out.join("").trim()) rows.push(out);
            });
            if (si < docs.length - 1) rows.push(["---"]);
          });
          return rows;
        });
      });
    });
  }
  function readDocx(ab) {
    return JSZip.loadAsync(ab).then(function (z) { return z.file("word/document.xml").async("string"); }).then(function (s) {
      var d = xml(s), rows = [], body = byTag(d, "body")[0];
      [].slice.call(body.childNodes).forEach(function (n) {
        if (n.localName === "tbl") byTag(n, "tr").forEach(function (tr) { rows.push(byTag(tr, "tc").map(function (tc) { return byTag(tc, "t").map(function (t) { return t.textContent; }).join(""); })); });
        else if (n.localName === "p") { var t = byTag(n, "t").map(function (x) { return x.textContent; }).join(""); if (t.trim()) rows.push(splitLine(t)); }
      });
      return rows;
    });
  }
  function readPdf(ab) {
    return loadScript("lib/pdflib.js").then(function () {
      return pdfjsLib.getDocument({ data: new Uint8Array(ab), isEvalSupported: false }).promise;
    }).then(function (pdf) {
      var ps = []; for (var i = 1; i <= Math.min(pdf.numPages, 60); i++) ps.push(pdf.getPage(i).then(function (p) { return p.getTextContent(); }));
      return Promise.all(ps).then(function (contents) {
        var rows = [];
        contents.forEach(function (tc) {
          var lines = {};
          tc.items.forEach(function (it) { if (!it.str || !it.str.trim()) return; var y = Math.round(it.transform[5] / 3) * 3; (lines[y] = lines[y] || []).push({ x: it.transform[4], w: it.width, s: it.str }); });
          Object.keys(lines).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) {
            var its = lines[y].sort(function (a, b) { return a.x - b.x; }), cells = [], cur = "", lastEnd = null;
            its.forEach(function (it) { if (lastEnd != null && it.x - lastEnd > 12) { cells.push(cur.trim()); cur = ""; } cur += (cur && lastEnd != null && it.x - lastEnd > 1.5 ? " " : "") + it.s; lastEnd = it.x + it.w; });
            cells.push(cur.trim()); rows.push(cells.filter(function (c) { return c !== ""; }));
          });
        });
        return rows;
      });
    });
  }
  function splitCSV(line, d) {
    var out = [], cur = "", q = false;
    for (var i = 0; i < line.length; i++) { var ch = line[i]; if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; } else if (ch === d && !q) { out.push(cur); cur = ""; } else cur += ch; }
    out.push(cur); return out.map(function (s) { return s.trim(); });
  }
  function splitLine(t) {
    if (t.indexOf("\t") >= 0) return t.split("\t").map(function (s) { return s.trim(); });
    var p = t.split(/\s{2,}|\s*[:=|]\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
    return p.length ? p : [t.trim()];
  }
  function readText(txt, isCsv) {
    var lines = txt.split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (isCsv) { var d = [",", ";", "\t"].sort(function (a, b) { return (lines[0] || "").split(b).length - (lines[0] || "").split(a).length; })[0]; return lines.map(function (l) { return splitCSV(l, d); }); }
    return lines.map(splitLine);
  }
  function readFile(f) {
    var n = f.name.toLowerCase(), ext = n.split(".").pop();
    var done = function (kind) { return function (rows) { return { name: f.name, kind: kind, rows: rows }; }; };
    if (ext === "xlsx" || ext === "xlsm") return loadScript("lib/jszip.min.js").then(function () { return readAB(f); }).then(readXlsx).then(done("Excel"));
    if (ext === "docx") return loadScript("lib/jszip.min.js").then(function () { return readAB(f); }).then(readDocx).then(done("Word"));
    if (ext === "pdf") return readAB(f).then(readPdf).then(done("PDF"));
    if (ext === "csv") return readTxt(f).then(function (t) { return readText(t, true); }).then(done("CSV"));
    if (ext === "txt" || ext === "md" || ext === "log") return readTxt(f).then(function (t) { return readText(t, false); }).then(done("Text"));
    if (ext === "xls" || ext === "doc") return Promise.resolve({ name: f.name, kind: "Old format", rows: [], note: "Old ." + ext + " format cannot be read. Open it and Save As ." + ext + "x, or as PDF / CSV." });
    if (/^(jpg|jpeg|png|webp|heic)$/.test(ext)) return Promise.resolve({ name: f.name, kind: "Image", rows: [], note: "Photos cannot be read as text. Type the values in the paste box, or upload the source Excel/PDF." });
    return Promise.resolve({ name: f.name, kind: "Unknown", rows: [], note: "This file type is not supported." });
  }

  // ---------------- KNOWLEDGE: parameters with typical ranges ----------------
  var STOP = { the: 1, of: 1, in: 1, at: 1, to: 1, a: 1, and: 1, for: 1, typical: 1, value: 1, per: 1, by: 1, on: 1, with: 1, from: 1 };
  var SYN = {
    "hot blast temperature": ["hbt", "hot blast temp", "blast temp", "blast temperature"], "pci rate": ["pci", "coal injection", "injection rate"],
    "productivity": ["productivity", "t/m3", "thm/m3"], "coke rate": ["coke rate", "coke consumption", "dry coke rate"], "fuel rate": ["fuel rate"],
    "gas utilisation": ["eta co", "ηco", "co utilisation", "co utilization", "gas utilization", "etaco"], "raft": ["raft", "flame temperature", "flame temp"],
    "hm si": ["si", "silicon", "hm si"], "hot metal temperature": ["hm temp", "hot metal temp", "metal temp", "hmt"], "blast pressure": ["blast pressure", "blast pr", "bp"],
    "top pressure": ["top pressure", "top pr"], "o2 enrichment": ["o2 enrichment", "oxygen enrichment", "o2 enrich", "oxygen"], "slag rate": ["slag rate", "slag volume"],
    "dome temperature": ["dome temp", "dome temperature"], "waste gas temperature": ["waste gas temp", "wg temp"], "burn-through point": ["btp", "burn through"],
    "main suction": ["main suction", "suction"], "strand speed": ["strand speed", "machine speed"], "bed height": ["bed height", "bed depth"], "flue temperature": ["flue temp", "flue temperature"],
    "coking time": ["coking time"], "csr": ["csr"], "cri": ["cri"], "tumbler index": ["ti", "tumbler"], "rdi": ["rdi"], "ri": ["ri", "reducibility"], "basicity": ["basicity", "b2", "cao/sio2"],
    "feo": ["feo"], "mean size": ["mean size", "msd", "avg size"], "cold crushing strength": ["ccs", "cold crushing"], "blaine": ["blaine"], "moisture": ["moisture", "h2o"],
    "ignition temperature": ["ignition temp"], "solid fuel rate": ["solid fuel", "coke breeze rate", "fuel rate"], "taphole length": ["taphole length", "th length"],
    "casting rate": ["casting rate"], "glass content": ["glass content", "glassiness"], "water:slag ratio": ["water slag ratio", "water:slag", "w/s ratio"], "ash": ["ash"], "sulphur": ["sulphur", "sulfur"]
  };
  function toks(s) { return String(s).toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z0-9ηµ%:/+ ]/g, " ").split(/\s+/).filter(function (w) { return w && !STOP[w]; }); }
  function parseNum(s) { var m = String(s).replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; }
  function parseRange(s) {
    var t = String(s).replace(/,/g, "").toLowerCase(), nums = (t.match(/\d+(\.\d+)?/g) || []).map(parseFloat);
    if (!nums.length) return null;
    if (/last|windbox|plant|design|stable|specific|zero|as low|per month|±/.test(t)) return null;
    if (/below|less than|under|max|<|up to/.test(t)) return { lo: null, hi: nums[nums.length - 1] };
    if (/above|more than|over|min|>|or more/.test(t)) return { lo: nums[0], hi: null };
    if (/±/.test(t)) return null;
    if (nums.length >= 2 && /\d\s*(-|–|to)\s*\d/.test(t)) return { lo: nums[0], hi: nums[1] };
    return { lo: nums[0] * 0.9, hi: nums[0] * 1.1 };
  }
  function synFor(name) {
    var nm = String(name).toLowerCase().replace(/\s*\(.*?\)/g, "").trim(), nt = toks(nm), keys = [nm];
    Object.keys(SYN).forEach(function (s) {
      var list = SYN[s];
      if (nm === s || nm.indexOf(s + " ") === 0 || list.indexOf(nm) >= 0 || nt.some(function (w) { return w === s || (list.indexOf(w) >= 0 && w.length >= 2 && nt.length <= 3); })) keys = keys.concat(list, [s]);
    });
    return keys.filter(function (k, i) { return keys.indexOf(k) === i; });
  }
  function knowledge(plant, area, type) {
    var K = [];
    function add(name, typ, advice, src, local) { var r = parseRange(typ); if (!r) return; K.push({ name: name, typ: typ, range: r, advice: advice || "", src: src, local: local, keys: synFor(name) }); }
    if (type && type.par) type.par.forEach(function (p) { add(p[0], p[1], "", type.n, 1); });
    plant.areas.forEach(function (a) {
      var local = a === area ? 1 : 0;
      if (a.table && a.table.head.length > 1 && /value|target|typical|range|share|temperature/i.test(a.table.head[1])) a.table.rows.forEach(function (r) { add(r[0], r[1], r[2], a.name, local); });
      if (a.kpi) a.kpi.rows.forEach(function (r) { add(r[0], r[1], r[2], a.name, local); });
    });
    if (plant.kpis) plant.kpis.rows.forEach(function (r) { if (r[1].indexOf("/") < 0) add(r[0], r[1], r[2], "Plant KPI", 0); });
    if (plant.quality && /target|normal/i.test(plant.quality.head[1])) plant.quality.rows.forEach(function (r) { add(r[0], r[1], r[2], "Quality", 0); });
    var seen = {}; return K.filter(function (k) { var id = k.name.toLowerCase(); if (seen[id]) return false; seen[id] = 1; return true; }).sort(function (a, b) { return b.local - a.local; });
  }
  function labelMatches(label, k, wantPos) {
    var L = " " + String(label).toLowerCase().replace(/[^a-z0-9ηµ%:/+. ]/g, " ").replace(/\s+/g, " ") + " ";
    var long = L.length > 45;
    for (var i = 0; i < k.keys.length; i++) {
      var key = k.keys[i].replace(/[^a-z0-9ηµ%:/+ ]/g, " ").replace(/\s+/g, " ").trim();
      if (!key) continue;
      if (key.length <= 3 || long) { var p = L.indexOf(" " + key + " "); if (p < 0 && !long) continue; if (p < 0) { p = L.indexOf(" " + key); if (p < 0 || key.length <= 3) continue; } return wantPos ? { pos: p + key.length + 1, L: L } : true; }
      var kt = toks(key); if (kt.length && kt.every(function (w) { return L.indexOf(w) >= 0; })) return wantPos ? { pos: -1, L: L } : true;
    }
    return false;
  }
  function numAfter(m) {
    // number right after the label (within 25 chars), not a serial number like "no. 45"
    var seg = m.L.slice(m.pos, m.pos + 25), mm = /^[\s:=(),°a-z%/.-]{0,12}?(-?\d[\d,]*(\.\d+)?)/.exec(seg);
    if (!mm) return null;
    var before = seg.slice(0, mm.index + mm[0].length - mm[1].length);
    if (/\bno\.?\s*$|#\s*$|number\s*$/.test(before)) return null;
    return parseFloat(mm[1].replace(/,/g, ""));
  }

  // ---------------- ANALYSIS ----------------
  function analyse(plant, area, type, files, pasted) {
    var rows = []; files.forEach(function (f) { f.rows.forEach(function (r) { rows.push(r.map(String)); }); });
    if (pasted && pasted.trim()) readText(pasted, false).forEach(function (r) { rows.push(r); });
    var K = knowledge(plant, area, type), found = {};
    function record(k, v, where) { if (v == null || isNaN(v)) return; (found[k.name] = found[k.name] || { k: k, vals: [], where: where }).vals.push(v); }
    // Row-oriented: label cell followed by number
    rows.forEach(function (r) {
      for (var c = 0; c < r.length; c++) {
        var cell = r[c]; if (!cell || parseNum(cell) != null && cell.replace(/[\d.,\s%-]/g, "").length < 2) continue;
        K.forEach(function (k) {
          if (found[k.name] && found[k.name].col) return;
          var m = labelMatches(cell, k, true); if (!m) return;
          var v = null;
          if (m.pos >= 0) v = numAfter(m);
          if (v == null && cell.length <= 45) { for (var j = c + 1; j < r.length && v == null; j++) v = parseNum(r[j]); if (v == null) v = parseNum(cell.replace(/^[^\d]*/, "")); }
          record(k, v, cell.length > 60 ? cell.slice(0, 60) + "…" : cell);
        });
      }
    });
    // Column-oriented (log sheets): header row with labels, numbers below -> average of column
    rows.forEach(function (hdr, hi) {
      var nextNums = []; for (var q = hi + 1; q < rows.length && q < hi + 400; q++) { if (rows[q][0] === "---") break; nextNums.push(rows[q]); }
      hdr.forEach(function (cell, ci) {
        K.forEach(function (k) {
          if (!cell || cell.length > 45 || !labelMatches(cell, k)) return;
          var col = nextNums.map(function (r) { return parseNum(r[ci]); }).filter(function (v) { return v != null; });
          if (col.length >= 3) { found[k.name] = { k: k, vals: col, where: cell + " (column, " + col.length + " readings)", col: 1 }; }
        });
      });
    });
    var params = Object.keys(found).map(function (n) {
      var f = found[n], vals = f.vals, v = f.col ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : vals[vals.length - 1];
      var r = f.k.range, st = r.lo != null && v < r.lo ? "LOW" : r.hi != null && v > r.hi ? "HIGH" : "OK";
      var spread = f.col ? Math.max.apply(null, vals) - Math.min.apply(null, vals) : 0;
      return { name: f.k.name, v: Math.round(v * 100) / 100, typ: f.k.typ, st: st, advice: f.k.advice, src: f.k.src, where: f.where, n: vals.length, min: f.col ? Math.round(Math.min.apply(null, vals) * 100) / 100 : null, max: f.col ? Math.round(Math.max.apply(null, vals) * 100) / 100 : null, spread: spread };
    }).filter(function (p, i, arr) { return !arr.slice(0, i).some(function (q) { return q.where === p.where && q.v === p.v; }); }).sort(function (a, b) { return (a.st === "OK") - (b.st === "OK"); });
    var allText = rows.map(function (r) { return r.join(" "); }).join("\n"), low = allText.toLowerCase();
    // Equipment mentioned
    var eqList = [].concat(area.equipment || [], type && type.eq || []);
    plant.areas.forEach(function (a) { (a.equipment || []).forEach(function (e) { eqList.push(e); }); });
    var eqFound = []; eqList.forEach(function (e) { var main = toks(e.replace(/\(.*?\)/g, "")).slice(0, 2); if (main.length && main.every(function (w) { return w.length > 2 && low.indexOf(w) >= 0; }) && eqFound.indexOf(e) < 0) eqFound.push(e); });
    // Issue lines in the data
    var issues = rows.map(function (r) { return r.join(" ").trim(); }).filter(function (l) { return /breakdown|failure|failed|leak|delay|trip|stoppage|choke|chok|jam|damage|abnormal|hot spot|hanging|slip|crack|vibration|overheat|not working|poor|critical|accident|incident|near miss/i.test(l); }).slice(0, 25);
    return { params: params, eqFound: eqFound, issues: issues, text: allText, rows: rows.length, missing: K.filter(function (k) { return k.local && !found[k.name]; }).slice(0, 8) };
  }

  var HAZ = [
    [/\bco\b|carbon monoxide|bf gas|bfg|coke oven gas|\bcog\b|mixed gas|top gas|fuel gas/i, "Gas (CO) safety", ["Wear a bump-tested personal CO monitor; work in pairs in gas zones.", "Gas line work: isolate (blind / goggle valve / water seal), purge with N2 or steam, test CO & O2 before work.", "Never rescue a collapsed person without SCBA; raise the alarm first."]],
    [/molten|hot metal|\bslag\b|tapping|taphole|ladle|runner|trough|cast house/i, "Molten metal & slag", ["Keep runners, tools, ladles and pits dry: water + molten metal = explosion.", "Aluminised PPE and face shield in the line of fire.", "Never granulate or dump slag without proven water flow / dry pit."]],
    [/confined|vessel|tank|bunker|hopper|chute|duct|manhole|dust catcher|kiln inside|drum inside|sump/i, "Confined space", ["Confined space permit, blinds, ventilation, gas test (O2, LEL, CO, H2S), standby person and rescue tripod."]],
    [/height|platform|scaffold|ladder|furnace top|stove top|bunker top|gallery/i, "Work at height", ["Full body harness, 100% tie-off above 1.8 m; green-tag scaffolds; barricade below."]],
    [/weld|gas cutting|cutting|hot work|grinding|brazing/i, "Hot work", ["Hot work permit, gas test, remove combustibles within 11 m, fire watcher for 30 minutes after."]],
    [/conveyor|belt|pulley|crusher|drum|rotating|screen|feeder|mill|pallet|sprocket/i, "Rotating equipment & conveyors", ["LOTO with lock, tag and try before any work; guards and pull cords tested; never clean a running belt."]],
    [/crane|hoist|sling|lifting|eot|grab/i, "Cranes & lifting", ["Certified crane and slings, trained operator, one banksman, nobody under the load."]],
    [/oxygen|\bo2\b|enrichment/i, "Oxygen", ["Oil-free oxygen fittings; oxygen trips first on blast loss; no smoking or ignition near O2 leaks."]],
    [/nitrogen|\bn2\b|purg|inert/i, "Nitrogen asphyxiation", ["Check O2 (19.5-23.5%) before entering any N2-purged space; N2 gives no warning."]],
    [/coal|pci|pulveri[sz]ed|dust/i, "Dust / coal dust explosion", ["Keep coal systems inerted; control mill outlet temperature; housekeeping of dust layers; earthing."]],
    [/electric|panel|mcc|motor|\besp\b|high voltage|\bkv\b|transformer|cable/i, "Electrical", ["Electrical permit, rack-out and test for dead, arc-rated PPE for switching."]],
    [/pressure|steam|compressed air|receiver|boiler|hydraulic/i, "Stored pressure", ["Depressurise and vent before opening; check relief valves and statutory test dates."]],
    [/acid|benzol|benzene|ammonia|\btar\b|h2s|caustic|chemical/i, "Chemicals", ["Chemical PPE, SDS at site, safety shower and spill kit; respirator for benzene/H2S areas."]],
    [/water leak|leak|hot water|scald/i, "Leaks & hot water", ["Report leaks at once; near molten metal treat any water leak as an explosion risk."]]
  ];

  function generate(plant, area, type, A, fileNames) {
    var tn = type ? type.n : "";
    var ppe = [], permits = [];
    plant.procedures.forEach(function (p) { if (p.area && area.name && (p.area.toLowerCase().indexOf(area.name.toLowerCase().split(" ")[0]) >= 0)) { p.ppe.forEach(function (x) { if (ppe.indexOf(x) < 0) ppe.push(x); }); if (permits.indexOf(p.permit) < 0) permits.push(p.permit); } });
    if (!ppe.length) ppe = ["Helmet with chin strap", "Safety shoes", "FR coverall", "Goggles", "Personal CO monitor in gas areas"];
    var low = A.text.toLowerCase() + " " + (area.name + " " + tn + " " + (area.purpose || "")).toLowerCase();
    var safety = [];
    HAZ.forEach(function (h) { if (h[0].test(low)) safety.push({ t: h[1], items: h[2], fromData: h[0].test(A.text) }); });
    var areaSafety = [].concat(area.hazards || [], type && type.saf || []);
    var uniq = function (arr) { var o = []; arr.forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); return o; };
    var ops = uniq([].concat(type && type.ops || [], area.ops || []));
    var checks = uniq(A.eqFound.map(function (e) { return "Check " + e + ": condition, guards, lubrication, interlocks (found in your data)."; }).concat((area.ops || []).filter(function (o) { return /^check|^confirm|^inspect/i.test(o); })));
    var maint = uniq([].concat(type && type.mnt || [], (area.maint ? area.maint.rows.map(function (r) { return r[0] + ": " + r[1] + " (" + r[2] + ")"; }) : [])));
    var abn = (area.problems || []).concat(area.fails || []);
    // Suggestions
    var sug = [];
    A.params.forEach(function (p) {
      if (p.st === "LOW") sug.push({ lvl: "high", t: p.name + " is LOW: your value " + p.v + " vs typical " + p.typ + ".", d: (p.advice ? "Levers: " + p.advice + ". " : "") + "Check the related equipment and raw material quality, then correct in small steps." });
      else if (p.st === "HIGH") sug.push({ lvl: "high", t: p.name + " is HIGH: your value " + p.v + " vs typical " + p.typ + ".", d: (p.advice ? "Related: " + p.advice + ". " : "") + "Find the cause before the next shift; confirm the instrument reading." });
      if (p.n >= 3 && p.min != null && p.max != null && p.v && (p.max - p.min) / Math.abs(p.v) > 0.2) sug.push({ lvl: "med", t: p.name + " varies a lot (" + p.min + " to " + p.max + ").", d: "Stability matters more than peak value: tighten control and find the reason for swings." });
    });
    A.issues.slice(0, 10).forEach(function (l) {
      var m = abn.filter(function (r) { return toks(r[0]).some(function (w) { return w.length > 3 && l.toLowerCase().indexOf(w) >= 0; }); })[0];
      sug.push({ lvl: "med", t: "Issue in your data: \"" + l.slice(0, 140) + "\"", d: m ? "Known cause: " + m[m.length - 2] + ". Remedy: " + m[m.length - 1] + "." : "Record root cause, action owner and target date; add it to the maintenance plan." });
    });
    A.missing.slice(0, 5).forEach(function (k) { sug.push({ lvl: "low", t: "No value found for " + k.name + " (typical " + k.typ + ").", d: "Start recording it every shift; it is a key control parameter for this area." }); });
    (area.tips || []).concat(type && type.pro ? [] : []).slice(0, 3).forEach(function (t) { sug.push({ lvl: "low", t: "Best practice", d: t }); });
    if (!sug.length) sug.push({ lvl: "low", t: "All detected parameters are within typical range.", d: "Keep the current practice and watch trends." });
    return { ppe: ppe, permits: permits, safety: safety, areaSafety: areaSafety, ops: ops, checks: checks, maint: maint, abn: abn, sug: sug, tn: tn, files: fileNames };
  }

  function reportHTML(plant, area, type, A, G, meta) {
    var tbl = function (head, rows) { return '<div class="tw rtw"><table><tr>' + head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr>" + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</table></div>"; };
    var col = { LOW: "#e53935", HIGH: "#fb8c00", OK: "#43a047" };
    var paramRows = A.params.map(function (p) { return [esc(p.name), "<b>" + esc(p.v) + "</b>" + (p.n > 1 ? "<br><small>avg of " + p.n + " (" + esc(p.min) + "–" + esc(p.max) + ")</small>" : ""), esc(p.typ), '<span class="stb" style="background:' + col[p.st] + '">' + p.st + "</span>", "<small>" + esc(p.where) + "</small>"]; });
    var limitRows = A.params.map(function (p) { return [esc(p.name), esc(p.typ), esc(p.v)]; }).concat(A.missing.map(function (k) { return [esc(k.name), esc(k.typ), "<small>not in data</small>"]; }));
    var n = 0, H = function (t) { n++; return "<h2>" + n + ". " + t + "</h2>"; };
    return '<div class="report" id="report"><div class="rhead"><div class="seal">NK</div><h1>WORKING PROCEDURE & DATA REVIEW</h1><p>' + esc(plant.name) + " · " + esc(area.name) + (G.tn ? " · " + esc(G.tn) : "") + "</p></div>" +
      '<table class="meta"><tr><th>Doc no.</th><td>' + esc(meta.no) + "</td><th>Date</th><td>" + esc(meta.date) + "</td></tr><tr><th>Prepared by</th><td>" + esc(meta.by || "") + "</td><th>Source data</th><td>" + esc(G.files.join(", ") || "Typed data") + "</td></tr></table>" +
      H("Summary") + "<p>" + A.params.length + " parameters were found in your data: " + A.params.filter(function (p) { return p.st === "OK"; }).length + " within typical range, " + A.params.filter(function (p) { return p.st !== "OK"; }).length + " outside. " + A.issues.length + " issue lines and " + A.eqFound.length + " equipment items were recognised.</p>" +
      H("Your data vs typical values") + (paramRows.length ? tbl(["Parameter", "Your value", "Typical", "Status", "Found as"], paramRows) : "<p>No known parameters were recognised. Use clear labels such as \"Hot blast temperature\", \"PCI rate\", \"BTP\", \"Basicity\".</p>") +
      H("Suggestions") + "<ol class=\"sug\">" + G.sug.map(function (s) { return '<li class="' + s.lvl + '"><b>' + esc(s.t) + "</b><br>" + esc(s.d) + "</li>"; }).join("") + "</ol>" +
      H("Working procedure") +
      "<h3>Purpose & scope</h3><p>Safe and productive operation of " + esc(area.name) + (G.tn ? " (" + esc(G.tn) + ")" : "") + " in the " + esc(plant.name) + ". " + esc(area.purpose || "") + "</p>" +
      "<h3>Responsibilities</h3><ul><li>Shift in-charge: approves deviations, permits and emergency actions.</li><li>Operator: runs the area as per this procedure and records parameters.</li><li>Maintenance: carries out the preventive schedule and breakdown repairs under permit.</li><li>Safety officer: audits permits, PPE and gas tests.</li></ul>" +
      "<h3>PPE & permits</h3><p><b>PPE:</b> " + esc(G.ppe.join(", ")) + "</p>" + (G.permits.length ? "<p><b>Permits:</b> " + esc(G.permits.join("; ")) + "</p>" : "") +
      (G.checks.length ? "<h3>Pre-start checks</h3><ol>" + G.checks.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ol>" : "") +
      "<h3>Operating steps</h3><ol>" + G.ops.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ol>" +
      (limitRows.length ? "<h3>Parameter control limits</h3>" + tbl(["Parameter", "Control range (typical)", "Current (your data)"], limitRows) : "") +
      (G.abn.length ? "<h3>Abnormal situations & first actions</h3>" + tbl(["Problem", G.abn[0].length > 2 ? "Sign / cause" : "", "Action"], G.abn.map(function (r) { return [esc(r[0]), esc(r[1] || ""), esc(r[r.length - 1])]; })) : "") +
      "<h3>Shutdown & handover</h3><ol><li>Reduce load as per SOP and stop equipment downstream-last / upstream-first as designed.</li><li>Isolate energy sources for any maintenance (LOTO).</li><li>Record parameters, problems and pending jobs; hand over in writing.</li></ol>" +
      (G.maint.length ? "<h3>Maintenance</h3><ul>" + G.maint.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
      H("Safety considerations") + G.safety.map(function (s) { return "<h3>" + esc(s.t) + (s.fromData ? ' <small class="fd">found in your data</small>' : "") + "</h3><ul>" + s.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>"; }).join("") +
      (G.areaSafety.length ? "<h3>Area-specific hazards</h3><ul class=\"haz\">" + G.areaSafety.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" : "") +
      (A.eqFound.length ? H("Equipment recognised in your data") + "<p>" + esc(A.eqFound.join(", ")) + "</p>" : "") +
      (A.issues.length ? H("Issue lines found in your data") + "<ul>" + A.issues.map(function (l) { return "<li>" + esc(l.slice(0, 200)) + "</li>"; }).join("") + "</ul>" : "") +
      H("Approval") + '<table class="sign"><tr><th>Prepared by</th><th>Reviewed by</th><th>Approved by</th></tr><tr><td>' + esc(meta.by || "") + "<br><br>Sign / date:</td><td><br><br>Sign / date:</td><td><br><br>Sign / date:</td></tr></table>" +
      '<p class="small">Generated offline by the Smart Module of Iron Making Training module (Niteen Kumar). Rule-based review against typical values; verify against your plant SOPs, design limits and maker manuals before use.</p></div>';
  }

  // ---------------- PAGE ----------------
  window.SMART = function (app, header, plantId, areaId) {
    var P = window.PLANTS.filter(function (p) { return p.id !== "safety"; });
    var plant = P.filter(function (p) { return p.id === plantId; })[0] || P[P.length - 1];
    var area = plant.areas.filter(function (a) { return a.id === areaId; })[0] || plant.areas[0];
    var st = {}; try { st = JSON.parse(localStorage.getItem("nk_training_progress_v1")) || {}; } catch (e) {}
    var T = ((window.TYPES || {})[plant.id] || {})[area.id] || [];
    var selT = (st.cfg || {})[plant.id + "/" + area.id];
    var type = T.filter(function (x) { return x.id === selT; })[0] || T[0] || null;
    var saved = []; try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    app.innerHTML = header("Smart Module", "#/p/" + plant.id + "/area/" + area.id, "#1b5e20") +
      '<main><div class="hero smart"><h2>🧠 Smart Module</h2><p>Upload your plant data: log sheets, reports, SOPs or shift data in <b>Excel (.xlsx), Word (.docx), PDF, CSV or text</b>. The app reads it on your phone (offline), compares your values with typical values, and creates a <b>working procedure, suggestions and safety considerations</b> for the selected area.</p></div>' +
      '<label class="lbl2">Plant<select id="sp">' + P.map(function (p) { return '<option value="' + p.id + '"' + (p === plant ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join("") + "</select></label>" +
      '<label class="lbl2">Area<select id="sa">' + plant.areas.map(function (a) { return '<option value="' + a.id + '"' + (a === area ? " selected" : "") + ">" + esc(a.name) + "</option>"; }).join("") + "</select></label>" +
      (T.length ? '<label class="lbl2">Type<select id="st">' + T.map(function (x) { return '<option value="' + x.id + '"' + (x === type ? " selected" : "") + ">" + esc(x.n) + "</option>"; }).join("") + "</select></label>" : "") +
      '<label class="btn">📂 Choose files<input type="file" id="sf" multiple hidden accept=".xlsx,.xlsm,.docx,.pdf,.csv,.txt,.xls,.doc,image/*"></label> <span id="sfn" class="small"></span>' +
      '<label class="lbl2">Or paste / type data (one item per line, e.g. "Hot blast temperature: 1080")<textarea id="spaste" rows="4" placeholder="Hot blast temperature 1080\nPCI rate 165\nProductivity 2.7\nBlast pressure 3.6"></textarea></label>' +
      '<label class="lbl2">Prepared by<input id="sby" value="' + esc(st._name || "") + '"></label>' +
      '<button class="btn" id="sgo">⚙ Analyse & generate</button><div id="sout"></div>' +
      (saved.length ? "<h3>Saved smart reports</h3>" + saved.slice().reverse().map(function (r, i) { return '<a class="row sv" data-i="' + (saved.length - 1 - i) + '"><span class="num">🧠</span><span>' + esc(r.title) + "<small>" + esc(r.date) + "</small></span></a>"; }).join("") : "") +
      '<div class="note"><b>Tips for best results:</b> use clear parameter names (e.g. "Hot blast temperature", "PCI rate", "BTP", "Basicity", "CSR"). Log sheets with a header row and readings below are averaged. Old .xls/.doc files: save as .xlsx/.docx or PDF first. Scanned PDFs and photos cannot be read as text.</div></main>';
    var go = function (p, a) { location.hash = "#/smart/" + p + "/" + a; };
    document.getElementById("sp").onchange = function () { var p = window.PLANTS.filter(function (x) { return x.id === this.value; }, this)[0]; go(p.id, p.areas[0].id); };
    document.getElementById("sa").onchange = function () { go(plant.id, this.value); };
    var stSel = document.getElementById("st"); if (stSel) stSel.onchange = function () { type = T.filter(function (x) { return x.id === stSel.value; })[0]; };
    var files = [];
    document.getElementById("sf").onchange = function () { files = [].slice.call(this.files); document.getElementById("sfn").textContent = files.map(function (f) { return f.name; }).join(", "); };
    var out = document.getElementById("sout");
    function show(html, title) {
      out.innerHTML = '<div class="navbtns noprint"><button class="btn" id="spdf">Save as PDF / Print</button><button class="btn ghost" id="sshr">Share text</button><button class="btn ghost" id="ssave">Save in app</button></div>' + html;
      document.getElementById("spdf").onclick = function () { if (window.Android && Android.printPage) Android.printPage(title); else window.print(); };
      document.getElementById("sshr").onclick = function () { var t = document.getElementById("report").innerText; if (window.Android && Android.shareText) Android.shareText(title, t); else if (navigator.share) navigator.share({ title: title, text: t }); };
      document.getElementById("ssave").onclick = function () { saved.push({ title: title, date: new Date().toLocaleString(), html: html }); try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-15))); this.textContent = "Saved ✓"; } catch (e) { this.textContent = "Storage full"; } };
      out.scrollIntoView();
    }
    document.getElementById("sgo").onclick = function () {
      var btn = this; btn.disabled = true; btn.textContent = "Reading files…";
      out.innerHTML = '<div class="note">Reading ' + files.length + " file(s)… large PDFs can take a few seconds.</div>";
      Promise.all(files.map(function (f) { return readFile(f).catch(function (e) { return { name: f.name, kind: "Error", rows: [], note: "Could not read: " + e.message }; }); })).then(function (res) {
        var pasted = document.getElementById("spaste").value;
        var A = analyse(plant, area, type, res, pasted);
        var G = generate(plant, area, type, A, res.map(function (r) { return r.name; }));
        var d = new Date(), date = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
        var meta = { no: "WP/" + plant.short.toUpperCase().replace(/\s/g, "") + "/" + area.id.toUpperCase() + "/" + date.replace(/-/g, ""), date: date, by: document.getElementById("sby").value };
        var fileInfo = res.length ? '<div class="fileinfo">' + res.map(function (r) { return "<div>📄 <b>" + esc(r.name) + "</b> – " + esc(r.kind) + ", " + r.rows.length + " rows read" + (r.note ? '<br><span class="warnt">' + esc(r.note) + "</span>" : "") + "</div>"; }).join("") + "</div>" : "";
        var preview = A.text ? '<details class="prev"><summary>Show the text read from your data</summary><pre>' + esc(A.text.slice(0, 3000)) + (A.text.length > 3000 ? "\n…" : "") + "</pre></details>" : "";
        show(fileInfo + preview + reportHTML(plant, area, type, A, G, meta), meta.no);
        btn.disabled = false; btn.textContent = "⚙ Analyse & generate";
      });
    };
    [].slice.call(document.querySelectorAll(".sv")).forEach(function (el) { el.onclick = function () { var r = saved[+el.getAttribute("data-i")]; show(r.html, r.title); }; });
  };
  window.SMART_TEST = { analyse: analyse, generate: generate, readText: readText, readXlsx: readXlsx, readDocx: readDocx, readPdf: readPdf, parseRange: parseRange };
})();
