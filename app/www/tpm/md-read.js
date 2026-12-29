/* TPM: "Your machine data", part 1. Reads a user's own maintenance records and works out failures and fixes from them.
   No screen code here. MDR.read(file) -> tables and lines. MDR.recs(table) -> records. MDR.group(records) -> machines, failures, fixes.
   Record: {k:'f' failure | 'm' machine or reading, mc machine, tag, dt date, tm time, dn minutes stopped, ph problem, cs cause, fx work done,
            sp spare, mk make/model, ls last service, ev service every (days), vb vibration mm/s, bt bearing °C, kb 1 = fault table from a manual} */
(function () {
  'use strict';
  const txt = v => String(v == null ? '' : v).replace(/[\u0000-\u001f\u00a0]+/g, ' ').replace(/\s+/g, ' ').trim();
  const DAY = 86400000, dn0 = s => Math.floor(Date.parse(s) / DAY), iso = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y > 1979 && y < 2100 ? t.toISOString().slice(0, 10) : ''; };
  const p2 = n => String(n).padStart(2, '0');

  // ---------- column headings
  const FIELDS = [['mc', 'Machine'], ['tag', 'Tag number'], ['dt', 'Date'], ['ph', 'What failed'], ['cs', 'Cause'], ['fx', 'What was done'], ['dn', 'Stopped for'], ['st', 'Stopped at'], ['en', 'Running again at'], ['sp', 'Spare used'], ['mk', 'Make or model'], ['ls', 'Last service'], ['ev', 'Service every'], ['vb', 'Vibration'], ['bt', 'Bearing temperature']];
  const EXACT = {
    tag: /^(tag|tags|tag ?(no|number|id)|equipment ?(no|id|code|number|tag)|eqpt ?(no|id|code)|equip ?(no|id|code)|machine ?(no|id|code|number)|asset ?(no|id|code|number)|functional location|func loc)$/,
    mc: /^(equipment|equipments|eqpt|equip|machine|machinery|asset|(equipment|eqpt|equip|machine|asset)( ?\/ ?machine)? (name|description|details)|name of (the )?(equipment|machine|eqpt)|unit name|sub ?equipment|location of (failure|breakdown)|equipment machine)$/,
    dt: /^(date|dated|day|dt|(failure|breakdown|bd|b d|fault|occurrence|event|notification|report|reported|start|job|work|reading|inspection|measured) date|date of (failure|breakdown|occurrence|fault|bd|reading|inspection|work|job|event)|date (and|&)? ?time|malfunction start|malfunct start|reported on|occurred on)$/,
    dn: /^((total )?(downtime|down time|duration|delay|stoppage|stop time|time lost|lost time|breakdown time|repair time|time taken|breakdown duration|delay duration|delay time|bd time|outage)|(bd|breakdown|down|delay|lost|repair|stoppage) (hrs|hours|hr|min|mins|minutes)|(hours|hrs|minutes|mins|time) (lost|down)|loss of time|mttr)$/,
    st: /^(from|start|start time|time from|from time|started at|stopped at|breakdown start|bd start|failure time|stop from|time of failure|time of breakdown|time)$/,
    en: /^(to|end|end time|time to|to time|upto|up to|restart|restart time|restored at|restored|started|completed|completion time|breakdown end|bd end|stop to|running again at|malfunct end|malfunction end)$/,
    cs: /^(cause|causes|reason|reasons|root cause|probable causes?|possible causes?|likely causes?|(cause|reason) (of|for) (the )?(failure|breakdown|delay|fault|problem|stoppage)|why|why it failed|failure cause|rca|cause found)$/,
    fx: /^(action|actions|action taken|actions taken|remedy|remedies|solution|solutions|fix|repair|repairs|repair done|work done|job done|corrective actions?|corrective action taken|rectification|rectification done|remedial actions?|countermeasures?|counter measures?|maintenance done|activity|activity done|correction|what was done|work carried out|job carried out|attended|how (it was )?fixed|corrective measures?|remedial measures?)$/,
    ph: /^(problem|problems|failure|failures|breakdown|fault|faults|defect|defects|trouble|troubles|symptom|symptoms|issue|complaint|abnormality|what (happened|failed)|observation|failure mode|failure type|(problem|failure|breakdown|fault|defect|trouble) (description|details|observed|faced|reported)|(description|details|nature|type) of (the )?(problem|failure|breakdown|fault|defect|trouble|job|work)|description|details|short text|notification description|particulars)$/,
    sp: /^(spares?|spares? (used|consumed|replaced|part|parts|required)|parts?|parts? (used|replaced|changed|consumed)|material used|materials used|item replaced)$/,
    mk: /^(make|model|maker|manufacturer|oem|make ?(\/|and|&) ?model|make model|model no|model number)$/,
    ls: /^(last (service|serviced|serviced on|service date|maintenance|maintenance date|pm|pm date|done|done on|overhaul|changed|replaced|greased|inspection))$/,
    ev: /^(frequency|interval|pm frequency|service interval|pm interval|maintenance frequency|service every|repeat every|schedule|periodicity)$/,
    vb: /^(vibration|vibrations|vib|vibration (level|value|reading|velocity|mm s)|overall vibration|max vibration|velocity rms|rms velocity)$/,
    bt: /^(bearing (temperature|temp)|brg temp|brg temperature|temperature|temp|bearing temp reading)$/
  };
  const LOOSE = [['dt', /\bdate\b/], ['cs', /\b(cause|reason)\b/], ['fx', /\b(action|remed|rectif|repair|work done|job done|solution|counter ?measure)/], ['dn', /\b(downtime|down time|duration|hours?|hrs|mins?|minutes|delay)\b/], ['ph', /\b(problem|failure|breakdown|fault|defect|trouble|symptom|abnormal)/], ['sp', /\bspares?\b|\bparts?\b/], ['vb', /\bvibration\b/], ['bt', /\bbearing temp/], ['mc', /\b(equipment|machine|eqpt)\b/]];
  const hn = s => txt(s).toLowerCase().replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[._:#\\*-]+/g, ' ').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim();
  /* heading row -> {field: column} or null */
  function heads(r) {
    const M = {}, used = new Set(); let n = 0;
    const H = r.map(hn), ok = H.map(h => h && h.length < 46);
    H.forEach((h, i) => { if (!ok[i]) return; for (const [k, rx] of Object.entries(EXACT)) if (M[k] == null && rx.test(h.replace(/\//g, ' ').replace(/\s+/g, ' ')) || M[k] == null && rx.test(h)) { M[k] = i; used.add(i); n++; break; } });
    const strong = n;
    if (n) H.forEach((h, i) => { if (!ok[i] || used.has(i) || h.split(' ').length > 6) return; for (const [k, rx] of LOOSE) if (M[k] == null && rx.test(h)) { M[k] = i; used.add(i); n++; break; } });
    if (!strong || n < 2 || !(M.ph != null || M.cs != null || M.fx != null || M.mc != null || M.tag != null)) return null;
    if (r.filter(c => /^\s*[-\d.,:/]+\s*$/.test(c)).length > 1) return null;
    return M;
  }

  // ---------- values
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const yr = y => { y = +y; return y < 100 ? (y > 70 ? 1900 : 2000) + y : y; };
  const TRX = /(\d{1,2})[:.](\d{2})(?::\d{2})?\s*(am|pm)?\s*(?:hrs?|h)?$/i;
  const tim = s => { const m = txt(s).match(/^(?:.*[ T])?(\d{1,2})[:.](\d{2})(?::\d{2})?\s*(am|pm)?\s*(?:hrs?|h)?$/i); if (!m) return ''; let h = +m[1]; if (m[3]) h = h % 12 + (/pm/i.test(m[3]) ? 12 : 0); return h < 24 && +m[2] < 60 ? p2(h) + ':' + m[2] : ''; };
  /* text -> {d:'2026-01-31', t:'14:30'}; day first unless mf (month first) */
  function date(v, mf) {
    const s = txt(v); if (!s) return null; let m, d = '';
    if ((m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/))) d = iso(+m[1], +m[2], +m[3]);
    else if ((m = s.match(/(\d{1,2})\s*(?:st|nd|rd|th)?[-./ ]*([a-z]{3})[a-z]*\.?[-./, ']*(\d{4}|\d{2})\b/i)) && MON[m[2].toLowerCase()]) d = iso(yr(m[3]), MON[m[2].toLowerCase()], +m[1]);
    else if ((m = s.match(/\b([a-z]{3})[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})/i)) && MON[m[1].toLowerCase()]) d = iso(+m[3], MON[m[1].toLowerCase()], +m[2]);
    else if ((m = s.match(/(\d{1,2})[-./](\d{1,2})[-./](\d{4}|\d{2})(?!\d)/))) d = (mf ? iso(yr(m[3]), +m[1], +m[2]) || iso(yr(m[3]), +m[2], +m[1]) : iso(yr(m[3]), +m[2], +m[1]) || iso(yr(m[3]), +m[1], +m[2]));
    if (!d) return null; const rest = s.slice(m.index + m[0].length), q = rest.match(TRX); return { d, t: q ? tim(rest.trim()) : '', at: m.index, len: m[0].length };
  }
  const monthFirst = L => { let a = 0, b = 0; L.forEach(v => { const m = txt(v).match(/^(\d{1,2})[-./](\d{1,2})[-./]\d{2,4}/); if (m) { if (+m[1] > 12) a++; if (+m[2] > 12) b++; } }); return b > a; };
  /* duration -> minutes; u = 'h' or 'm' for bare numbers */
  function dur(v, u) {
    const s = txt(v).toLowerCase(); if (!s || /^(nil|na|n\/a|-|--)$/.test(s)) return null; let m;
    if ((m = s.match(/^(\d{1,4}):(\d{2})(?::\d{2})?\s*(?:hrs?|h|hours?)?$/))) return +m[1] * 60 + +m[2];
    let t = 0, hit = false; const rx = /(\d+(?:[.,]\d+)?)\s*(days?|d\b|hours?|hrs?\.?|h\b|minutes?|mins?\.?|m\b|')/g;
    while ((m = rx.exec(s))) { hit = true; const n = parseFloat(m[1].replace(',', '.')); t += /^d/.test(m[2]) ? n * 1440 : /^h/.test(m[2]) ? n * 60 : n; }
    if (hit) return Math.round(t);
    if ((m = s.match(/^\d+(?:[.,]\d+)?$/))) { const n = parseFloat(s.replace(',', '.')); return Math.round(u === 'm' ? n : n * 60); }
    return null;
  }
  const nums = v => { const m = txt(v).match(/-?\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(',', '.')) : null; };
  function every(v) {
    const s = txt(v).toLowerCase(); if (!s) return null; const m = s.match(/(\d+)\s*(d|day|days|w|wk|week|weeks|m|mth|month|months|y|yr|year|years)\b/);
    if (m) return +m[1] * (/^d/.test(m[2]) ? 1 : /^w/.test(m[2]) ? 7 : /^m/.test(m[2]) ? 30 : 365);
    for (const [r, n] of [[/^(daily|d)$/, 1], [/^(fort ?nightly|bi ?weekly)$/, 14], [/^(weekly|w)$/, 7], [/^(bi ?monthly)$/, 60], [/^(monthly|m)$/, 30], [/^(quarterly|q)$/, 90], [/^(half ?yearly|6 ?monthly|hy|h)$/, 180], [/^(yearly|annual|annually|y|a)$/, 365]]) if (r.test(s)) return n;
    return /^\d+$/.test(s) && +s > 0 && +s < 3651 ? +s : null;
  }

  // ---------- table -> records
  const unitOf = (t, map) => { if (map.dn == null) return ''; const h = txt((t.head || [])[map.dn]).toLowerCase(); if (/\b(hrs?|hours?|h)\b/.test(h)) return 'h'; if (/\b(mins?|minutes?|m)\b/.test(h)) return 'm'; const N = t.rows.map(r => txt(r[map.dn])).filter(x => /^\d+([.,]\d+)?$/.test(x)).map(parseFloat); if (!N.length) return ''; return N.some(x => x % 1) || Math.max(...N) <= 12 ? 'h?' : 'm?'; };
  /* o: {map, unit, mc (name when the file has none), kb} */
  function recs(t, o) {
    o = o || {}; const M = o.map || t.map || {}, out = [], g = (r, k) => M[k] == null || M[k] === '' ? '' : txt(r[M[k]]).slice(0, 400), u = (o.unit || unitOf(t, M)).slice(0, 1), mf = M.dt != null && monthFirst(t.rows.map(r => r[M.dt])), hasD = M.dt != null;
    let last = null; const now = new Date(Date.now() + DAY).toISOString().slice(0, 10);
    t.rows.forEach((r, i) => {
      const v = {}; ['mc', 'tag', 'ph', 'cs', 'fx', 'sp', 'mk'].forEach(k => { const x = g(r, k); if (x && !/^(-+|nil|na|n\/a|none|\.)$/i.test(x)) v[k] = x; });
      const D = date(g(r, 'dt'), mf); const any = Object.keys(v).length; if (!any) return;
      if (/^(grand |sub ?)?total\b/i.test(v.mc || v.ph || v.tag || '')) return;
      if (t.pdf && last && !D && (hasD ? (t.tight && t.tight[i]) || (!v.mc && !v.tag) : !v.mc && !v.tag && !v.ph && M.ph != null && t.tight && t.tight[i])) { ['mc', 'ph', 'cs', 'fx', 'sp'].forEach(k => { if (v[k]) last[k] = ((last[k] || '') + ' ' + v[k]).trim().slice(0, 400); }); return; }   // a wrapped line of the row above
      if (last && !v.mc && !v.tag && (last.mc || last.tag)) { if (last.mc) v.mc = last.mc; if (last.tag) v.tag = last.tag; }
      if (last && !v.ph && (v.cs || v.fx) && M.ph != null && last.ph && !D) v.ph = last.ph;
      if (!v.mc && o.mc) v.mc = o.mc;
      if (D) { v.dt = D.d; if (D.t) v.tm = D.t; } else if (hasD && last && last.dt && !g(r, 'dt') && v.ph) v.dt = last.dt;
      if (v.dt && v.dt > now) { v.bd = v.dt; delete v.dt; }
      const a = tim(g(r, 'st')), b = tim(g(r, 'en')); if (a) v.tm = v.tm || a;
      let n = dur(g(r, 'dn'), u);
      if (n == null && M.st != null && M.en != null) { const A = date(g(r, 'st'), mf), B = date(g(r, 'en'), mf); if (A && !v.dt && A.d <= now) { v.dt = A.d; } if (a && b) { const q = (+b.slice(0, 2) * 60 + +b.slice(3)) - (+a.slice(0, 2) * 60 + +a.slice(3)) + (A && B ? (dn0(B.d) - dn0(A.d)) * 1440 : 0); n = q < 0 ? q + 1440 : q; } }
      if (n != null && n >= 0 && n < 525600) v.dn = n;
      const L = date(g(r, 'ls'), mf); if (L && L.d <= now) v.ls = L.d; const e = every(g(r, 'ev')); if (e) v.ev = e;
      const vb = M.vb != null ? nums(r[M.vb]) : null, bt = M.bt != null ? nums(r[M.bt]) : null; if (vb != null && vb >= 0 && vb < 100) v.vb = vb; if (bt != null && bt > 0 && bt < 300) v.bt = bt;
      if (v.ph || v.cs || v.fx) { v.k = 'f'; if (!v.ph) v.ph = v.cs || v.fx; if (o.kb) v.kb = 1; } else { if (!v.mc && !v.tag) return; v.k = 'm'; }
      v.row = (t.r0 || 0) + i + 1; out.push(v); last = v;
    });
    return out;
  }
  /* rows with no date and no stop time that list trouble, cause and remedy come from a manual */
  const isManual = t => { const M = t.map; return M.ph != null && (M.cs != null || M.fx != null) && M.dt == null && M.dn == null && M.st == null && (M.mc == null || new Set(t.rows.map(r => txt(r[M.mc])).filter(Boolean)).size < 3); };

  // ---------- plain text -> records
  const LAB = [['mc', /^(?:equipment|machine|eqpt|asset)(?: name)?\s*[:=–-]\s*/i], ['dt', /^(?:date|date of (?:failure|breakdown))\s*[:=–-]\s*/i], ['ph', /^(?:problem|failure|breakdown|fault|defect|trouble|issue|observation|complaint)(?: description| details)?\s*[:=–-]\s*/i], ['cs', /^(?:root cause|probable cause|cause|reason)\s*[:=–-]\s*/i], ['fx', /^(?:action taken|action|remedy|work done|job done|repair|rectification|solution|corrective action|fix)\s*[:=–-]\s*/i], ['dn', /^(?:down ?time|duration|delay|time lost|stopped for)\s*[:=–-]\s*/i], ['sp', /^(?:spares?|parts?)(?: used| replaced)?\s*[:=–-]\s*/i], ['tag', /^(?:tag|equipment) ?(?:no|number)\.?\s*[:=–-]\s*/i]];
  const FIXV = /\b(replaced|changed|repaired|cleaned|tightened|welded|aligned|rectified|attended|fitted|installed|adjusted|greased|lubricated|refilled|reset|renewed|calibrated|removed|topped up|bypassed|restored|done)\b/i;
  const DUR = /\b(?:for |down |downtime[: ]*|delay[: ]*|stopped (?:for )?)?(\d+(?:[.,]\d+)?\s*(?:hours?|hrs?|h|minutes?|mins?|min)\b\.?(?:\s*(?:and )?\d+\s*(?:minutes?|mins?|m)\b\.?)?)/i;
  function fromLines(L, o) {
    o = o || {}; const out = []; let c = null, lastMc = o.mc || '', lab = 0;
    const flush = () => { if (c && (c.ph || c.cs || c.fx)) { if (!c.ph) c.ph = c.cs || c.fx; if (!c.mc && lastMc) c.mc = lastMc; c.k = 'f'; out.push(c); } if (c && c.mc) lastMc = c.mc; c = null; };
    const now = new Date(Date.now() + DAY).toISOString().slice(0, 10);
    L.forEach((l0, i) => {
      let l = txt(l0).replace(/^[|•▪●*>\-–\s]+/, '').replace(/^\(?\d{1,3}[.)]\s+/, ''); if (!l) { flush(); return; } if (l.length > 900) return;
      const parts = l.split(/\s*[|;]\s*|\.\s+(?=(?:problem|cause|reason|root cause|action|action taken|remedy|down ?time|spares?|work done)\s*[:=–-])|,\s*(?=(?:problem|cause|reason|root cause|action|action taken|remedy|down ?time|spares?|work done)\s*[:=–-])/i), got = []; parts.forEach(p => { for (const [k, rx] of LAB) { const m = p.match(rx); if (m) { got.push([k, p.slice(m[0].length).trim()]); return; } } if (got.length) got[got.length - 1][1] += '. ' + p; else got.push(['', p]); });
      if (got.some(x => x[0])) { lab++;
        got.forEach(([k, v]) => { if (!v) return; if (!k) { const D = date(v); if (D) { flush(); c = { row: i + 1, dt: D.d <= now ? D.d : undefined }; } return; } if (c && c[k] != null || (k === 'mc' && c && (c.ph || c.cs))) flush(); c = c || { row: i + 1 }; if (k === 'dt') { const D = date(v); if (D && D.d <= now) { c.dt = D.d; if (D.t) c.tm = D.t; } } else if (k === 'dn') { const n = dur(v, 'h'); if (n != null) c.dn = n; } else c[k] = v.slice(0, 400); }); return; }
      if (c && lab) { const k = ['sp', 'fx', 'cs', 'ph'].find(q => c[q]); if (k && !date(l)) { c[k] = (c[k] + ' ' + l).slice(0, 400); return; } }
      const D = date(l); if (!D) return; flush();                                              // one line, one failure: it must have a date
      let s = (l.slice(0, D.at) + ' ' + l.slice(D.at + D.len)).replace(/^\s*(?:on )?[-–:,. ]*/i, '').replace(/\s*\d{1,2}[:.]\d{2}\s*(?:am|pm|hrs?)?\s*(?=[-–:,]|$)/i, ' '); const v = { k: 'f', row: i + 1 }; if (D.d <= now) v.dt = D.d; if (D.t) v.tm = D.t;
      const q = s.match(DUR); if (q) { v.dn = dur(q[1]); s = s.replace(q[0], ' '); }
      let m = s.match(/\b(?:due to|because of|caused by|reason[: ]|as )\s*(.+?)(?=[.,;]\s|\s[-–]\s|$)/i); if (m) { v.cs = txt(m[1]); s = s.replace(m[0], ' '); }
      const seg = s.split(/\s[-–]\s|[:;,]\s+|\.\s+|\s{2,}/).map(x => txt(x).replace(/^[-–:,. ]+|[-–:,. ]+$/g, '')).filter(x => x.length > 1); const fx = seg.filter(x => FIXV.test(x)), rest = seg.filter(x => !FIXV.test(x)); if (fx.length) v.fx = fx.join(', ').slice(0, 400);
      if (rest.length > 1) { v.mc = rest[0].slice(0, 80); v.ph = rest.slice(1).join(', ').slice(0, 400); } else if (rest.length) { v.ph = rest[0].slice(0, 400); v.mc = (o.known && o.known(rest[0])) || o.mc || ''; } else if (fx.length) v.ph = fx[0]; else return;
      if (v.mc) lastMc = v.mc; out.push(v);
    }); flush(); return out;
  }

  // ---------- positioned words (PDF page or photo) -> rows with columns
  function level(W) {                             // a photo is never quite straight: find the tilt and take it out
    const S = [...W].sort((a, b) => a.x - b.x), C = []; S.forEach(w => { let b = null, bd = w.h * .45; C.forEach(c => { const q = c[c.length - 1], d = Math.abs(q.y + q.h / 2 - w.y - w.h / 2); if (d < bd && w.x > q.x + q.w * .5) { bd = d; b = c; } }); if (b) b.push(w); else C.push([w]); });
    const wd = Math.max(...S.map(w => w.x + w.w)) - S[0].x, K = C.filter(c => c.length > 3 && c[c.length - 1].x - c[0].x > wd * .4).map(c => { const a = c[0], z = c[c.length - 1]; return (z.y + z.h / 2 - a.y - a.h / 2) / (z.x - a.x); }); if (K.length < 2) return W; const m = med(K); return Math.abs(m) < .0015 || Math.abs(m) > .08 ? W : W.map(w => ({ ...w, y: w.y - m * w.x }));
  }
  function linesOf(W0) {
    const W = W0.length > 7 ? level(W0.filter(w => txt(w.s))) : W0, S = W.filter(w => txt(w.s)).sort((a, b) => a.y - b.y || a.x - b.x), L = [];
    S.forEach(w => { const l = L.length && L.slice(-4).reverse().find(q => Math.abs(q.y - w.y) < Math.max(q.h, w.h) * .55); if (l) { l.w.push(w); l.y = (l.y * (l.w.length - 1) + w.y) / l.w.length; l.h = Math.max(l.h, w.h); } else L.push({ y: w.y, h: w.h, w: [w] }); });
    L.sort((a, b) => a.y - b.y).forEach(l => { l.w.sort((a, b) => a.x - b.x); const c = []; l.w.forEach(w => { const q = c[c.length - 1]; if (q && w.x - q.x1 < l.h * .9) { q.s += (w.x - q.x1 > l.h * .12 ? ' ' : '') + w.s; q.x1 = Math.max(q.x1, w.x + w.w); } else c.push({ s: w.s, x0: w.x, x1: w.x + w.w }); }); l.c = c; }); return L;
  }
  function splits(H, body) {                      // where to cut between two headings: the emptiest place between their middles
    const C = []; for (let i = 0; i + 1 < H.length; i++) { const a = (H[i].x0 + H[i].x1) / 2, b = (H[i + 1].x0 + H[i + 1].x1) / 2, N = 60, V = []; for (let k = 0; k <= N; k++) { const x = a + (b - a) * k / N; V.push([x, body.reduce((s, l) => s + (l.w.some(w => w.x < x && w.x + w.w > x) ? 1 : 0), 0)]); } const mn = Math.min(...V.map(v => v[1])); let best = null, run = null; V.forEach(([x, n]) => { if (n <= mn + body.length * .02) { if (!run) run = [x, x]; run[1] = x; if (!best || run[1] - run[0] >= best[1] - best[0]) best = run; } else run = null; }); C.push(best ? (H[i + 1].x0 > best[0] && H[i + 1].x0 <= best[1] + 1 ? Math.min((best[0] + H[i + 1].x0) / 2 + (H[i + 1].x0 - best[0]) * .3, best[1]) : (best[0] + best[1]) / 2) : (H[i].x1 + H[i + 1].x0) / 2); } return C;
  }
  function tables(pages, pitch) {                  // pitch: line distance inside one table row, in letter heights
    const out = [], free = []; let cur = null;
    pages.forEach((P, pi) => {
      const L = linesOf(P); let i = 0, start = 0; const cutTo = end => { if (!cur) return; const body = L.slice(start, end); if (!cur.cut) cur.pend = (cur.pend || []).concat(body); };
      const heads2 = k => { const one = heads(L[k].c.map(c => c.s)); let best = one && { m: one, H: L[k].c, n: 1 }; if (L[k + 1] && L[k + 1].y - L[k].y < L[k].h * 2.2) { const H = L[k].c.map(c => ({ ...c })); let add = 0; L[k + 1].c.forEach(d => { const q = H.find(c => d.x0 < c.x1 && d.x1 > c.x0); if (q) { q.s += ' ' + d.s; q.x0 = Math.min(q.x0, d.x0); q.x1 = Math.max(q.x1, d.x1); } else { H.push({ ...d }); add++; } }); H.sort((a, b) => a.x0 - b.x0); const two = heads(H.map(c => c.s)); if (two && Object.keys(two).length > (one ? Object.keys(one).length : 1) && !L[k + 1].c.some(c => date(c.s))) best = { m: two, H, n: 2 }; } return best; };
      while (i < L.length) { const h = L[i].c.length > 1 && heads2(i); if (h) { cutTo(i); if (cur && cur.key === h.H.map(c => hn(c.s)).join('|')) { /* same heading again on the next page */ } else { cur = { key: h.H.map(c => hn(c.s)).join('|'), head: h.H.map(c => txt(c.s)), map: h.m, H: h.H, pend: [], pg: pi + 1 }; out.push(cur); } start = i + h.n; i = start; } else { if (!cur) free.push(L[i].c.map(c => c.s).join(' | ')); i++; } }
      cutTo(L.length);
    });
    out.forEach(t => { const body = t.pend, C = splits(t.H, body); t.rows = []; t.tight = []; let py = null; const mh = med(body.map(l => l.h)) || 10; body.forEach(l => { const r = t.H.map(() => ''); l.w.forEach(w => { const x = w.x + w.w / 2; let k = 0; while (k < C.length && x > C[k]) k++; r[k] = (r[k] + ' ' + w.s).trim(); }); t.rows.push(r); t.tight.push(py != null && l.y > py && l.y - py < mh * (pitch || 1.45)); py = l.y; }); t.pdf = true;
      if (t.map.dt != null) { const rows = [], tight = []; let k = 0; while (k < t.rows.length) { let j = k + 1; while (j < t.rows.length && t.tight[j]) j++; const B = t.rows.slice(k, j), nd = B.filter(r => date(r[t.map.dt])).length; if (nd <= 1) { rows.push(t.head.map((_, c) => B.map(r => r[c]).filter(Boolean).join(' '))); tight.push(false); } else B.forEach((r, q) => { rows.push(r); tight.push(q > 0); }); k = j; } t.rows = rows; t.tight = tight; }   // the lines of one table row stay together
      delete t.pend; delete t.H; delete t.key; });
    return { tables: out.filter(t => t.rows.length), free };
  }

  // ---------- spreadsheets, read here so that dates and hours keep their real values
  function cellText(c, X, d1904) {
    if (!c || c.v == null) return ''; if (c.t === 'n') { const z = c.z || (c.XF && c.XF.numFmtId ? X.SSF.get_table()[c.XF.numFmtId] : ''); if (z && X.SSF.is_date(String(z))) { if (/\[h+\]/i.test(z) || c.v < 1) { const m = Math.round(c.v * 1440); return Math.floor(m / 60) + ':' + p2(m % 60); } const d = X.SSF.parse_date_code(c.v + (d1904 ? 1462 : 0)); if (d) return d.y + '-' + p2(d.m) + '-' + p2(d.d) + (d.H || d.M ? ' ' + p2(d.H) + ':' + p2(d.M) : ''); } return String(+(+c.v).toFixed(4)); } return txt(c.w != null && c.t !== 's' ? c.w : c.v);
  }
  function book(bytes, X) {
    const W = X.read(bytes, { type: 'array', cellNF: true, cellFormula: false, cellHTML: false, sheetRows: 6000 }), d4 = !!(W.Workbook && W.Workbook.WBProps && W.Workbook.WBProps.date1904), out = [];
    W.SheetNames.slice(0, 40).forEach(n => { const s = W.Sheets[n]; if (!s || !s['!ref']) return; const R = X.utils.decode_range(s['!ref']); R.e.c = Math.min(R.e.c, R.s.c + 60); const G = []; for (let r = R.s.r; r <= R.e.r; r++) { const a = []; for (let c = R.s.c; c <= R.e.c; c++) a.push(cellText(s[X.utils.encode_cell({ r, c })], X, d4)); G.push(a); }
      (s['!merges'] || []).forEach(m => { const v = (G[m.s.r - R.s.r] || [])[m.s.c - R.s.c]; if (!v || m.e.c - m.s.c > 3) return; for (let r = m.s.r; r <= Math.min(m.e.r, R.e.r); r++) for (let c = m.s.c; c <= m.e.c; c++) if (G[r - R.s.r] && !G[r - R.s.r][c - R.s.c]) G[r - R.s.r][c - R.s.c] = v; });
      grid(G, n).forEach(t => out.push(t)); }); return out;
  }
  /* any grid of cells -> tables with their headings */
  function grid(G, name) {
    const out = []; let cur = null, top = [];
    for (let i = 0; i < G.length; i++) { const r = G[i]; if (!r.some(txt)) continue; let h = heads(r), n = 1;
      if (h && G[i + 1]) { const j = r.map((c, k) => { const d = txt(G[i + 1][k]); return d && d !== txt(c) ? (txt(c) + ' ' + d).trim() : c; }), alone = r.map((c, k) => txt(G[i + 1][k]) || c), h2 = heads(j), h3 = heads(alone); const best = [h3, h2].find(q => q && Object.keys(q).length > Object.keys(h).length); if (best && !G[i + 1].some(c => date(c) || /^\d+(\.\d+)?$/.test(txt(c)))) { h = best; n = 2; } }
      if (h && !(cur && cur.rows.length && Object.keys(h).length < 3 && r.filter(txt).length < 3)) { cur = { name, head: r.map((c, k) => txt(n === 2 ? (txt(c) !== txt(G[i + 1][k]) ? txt(c) + ' ' + txt(G[i + 1][k]) : c) : c)), map: h, rows: [], r0: i + n, top: top.slice(-6) }; out.push(cur); i += n - 1; continue; }
      if (cur) cur.rows.push(r); else top.push(r.filter(txt).map(txt).join(' ')); }
    const R = G.filter(r => r.filter(txt).length > 1);
    if (!out.length && R.length) { const w = Math.max(...R.map(r => r.length)), map = {}, col = k => R.map(r => txt(r[k])).filter(Boolean); for (let k = 0; k < w; k++) { const c = col(k); if (map.dt == null && c.length && c.filter(x => date(x)).length > c.length * .6) map.dt = k; } out.push({ name, head: Array.from({ length: w }, (_, k) => 'Column ' + (k < 26 ? String.fromCharCode(65 + k) : 'A' + String.fromCharCode(39 + k))), map, rows: R, r0: 0, top: [], raw: true }); }
    return out.filter(t => t.rows.length);
  }
  /* a name written above the table: "Machine: Mud gun 1" */
  const topName = t => { for (const l of t.top || []) { const m = l.match(/(?:equipment|machine|eqpt|asset)(?: name)?\s*[:=–-]\s*(.{2,60})/i); if (m) return txt(m[1]); } return t.name && !/^(sheet|table|page|data|book|list)\s*\d*$/i.test(t.name) ? '' : ''; };

  // ---------- words
  const STOP = new Set('the and for with from was were has had have been that this then than are not due its into out off after before while during again got get one two all any problem problems failure failed fail failures fault faulty defect defective damage damaged found observed noticed abnormal issue side area near unit equipment machine system main no nos number de nde end new old same very also some done work working towards toward'.split(' '));
  const SYN = { brg: 'bearing', brgs: 'bearing', bearings: 'bearing', leakage: 'leak', leaking: 'leak', leaked: 'leak', leaks: 'leak', leakages: 'leak', leaky: 'leak', vibrations: 'vibration', vibrating: 'vibration', vib: 'vibration', temp: 'heat', temperature: 'heat', hot: 'heat', overheating: 'heat', overheated: 'heat', overheat: 'heat', heating: 'heat', heated: 'heat', tripped: 'trip', tripping: 'trip', trips: 'trip', jammed: 'jam', jamming: 'jam', stuck: 'jam', struck: 'jam', choked: 'choke', choking: 'choke', chocked: 'choke', choke: 'choke', blocked: 'choke', blockage: 'choke', clogged: 'choke', clogging: 'choke', broke: 'break', broken: 'break', breakage: 'break', breaking: 'break', sheared: 'break', worn: 'wear', wearing: 'wear', wearout: 'wear', cracked: 'crack', cracks: 'crack', cracking: 'crack', loosened: 'loose', loosening: 'loose', motors: 'motor', mtr: 'motor', belts: 'belt', gears: 'gear', hyd: 'hydraulic', hydraulics: 'hydraulic', cyl: 'cylinder', cylinders: 'cylinder', seals: 'seal', valves: 'valve', pumps: 'pump', hoses: 'hose', bolts: 'bolt', idlers: 'idler', rollers: 'roller', noisy: 'noise', sound: 'noise', burnt: 'burn', burned: 'burn', burning: 'burn', gbx: 'gearbox', lub: 'lubrication', lubricating: 'lubrication', torn: 'tear', tearing: 'tear', cut: 'tear', misaligned: 'alignment', misalignment: 'alignment', aligned: 'alignment', screens: 'screen', sensors: 'sensor', fans: 'fan', ropes: 'rope', replaced: 'replac', replace: 'replac', replacement: 'replac', changed: 'replac', change: 'replac', changing: 'replac', renewed: 'replac', opened: 'open', sway: 'centr', swaying: 'centr', swayed: 'centr', tracking: 'centr', drifting: 'centr', center: 'centr', centre: 'centr', melt: 'burn', melted: 'burn', melting: 'burn', melts: 'burn', bent: 'bend', bends: 'bend', bending: 'bend' };
  const toks = s => txt(s).toLowerCase().replace(/gear box/g, 'gearbox').replace(/o[- ]ring/g, 'oring').replace(/mis[- ]align/g, 'misalign').split(/[^a-z]+/).filter(w => w.length > 2 && !STOP.has(w)).map(w => SYN[w] || w);
  const words = s => [...new Set(toks(s).map(w => w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1').replace(/^(\w{4,})(ing|ed)$/, '$1').replace(/^(\w{4,})e$/, '$1')))];
  const like = (a, b) => { const A = words(a), B = words(b); if (!A.length || !B.length) return txt(a).toLowerCase() === txt(b).toLowerCase() ? 1 : 0; const n = A.filter(w => B.includes(w)).length; return n / (A.length + B.length - n); };
  const key = r => txt(r.mc || r.tag).toLowerCase().replace(/\b(nos?|number)\b\.?/g, '').replace(/[^a-z0-9]+/g, '') || '?';

  // ---------- general fault guide, used when the user's data gives no lasting fix
  const G = [
    ['gas', 'Gas leak', /gas leak|co leak|co alarm|gas smell|leak.*gas|bellow/, ['Worn or hot gasket or seat', 'Loose flange bolts after heating and cooling', 'Cracked bellows or weld'], ['Clear the area and work only with a gas test, a permit and breathing sets', 'Change the gasket or bellows and tighten the bolts in a cross pattern', 'Tighten again after the first heat-up and test the joint with a gas detector'], 'Test joints with a gas detector', 7],
    ['water', 'Water leak', /water.*leak|leak.*water|jacket|cooling water|puncture/, ['Corrosion or scale inside the pipe', 'Low flow, so the metal overheats', 'Worn gland, hose or joint'], ['Isolate the circuit and keep people away if water can meet hot metal or slag', 'Change the leaking part and pressure test before use', 'Compare inlet and outlet flow and treat the water against scale'], 'Compare inlet and outlet flow', 1],
    ['bear', 'Bearing', /bearing|plummer|housing block/, ['Too little, too much or dirty grease', 'Shaft or coupling out of line', 'Water or dust passing the seal', 'Bearing fitted with a hammer or with the wrong clearance'], ['Fit the new bearing with a heater or press, never with a hammer', 'Align the shaft after fitting and write the values down', 'Fix the grease type, quantity and interval, and renew the seal'], 'Measure bearing vibration and temperature', 7],
    ['splc', 'Belt splice or tear', /splice|belt.*(tear|torn|cut|snap|break|broke|rip|joint)|(tear|torn|cut|rip).*belt/, ['Splice cured or laid badly', 'Too much tension or a jammed pulley', 'Sharp lump or metal caught at the chute'], ['Make the joint again with the right kit, step length and curing time', 'Set the take-up tension and check that every pulley turns', 'Remove what cut the belt and fit a rip switch or metal detector'], 'Look at the splice and the belt edges', 7],
    ['belt', 'Conveyor belt', /belt|idler|pulley|conveyor|carry ?back|sway/, ['Belt runs to one side because of a seized idler or off-centre load', 'Pulley lagging worn or dirty', 'Trapped lump or loose skirt'], ['Change seized idlers and centre the loading point', 'Clean build-up from pulleys and set the scrapers', 'Line up the pulleys and check the tracking idlers'], 'Walk the belt: idlers, splice, scrapers and tracking', 1],
    ['hyd', 'Hydraulic system', /hydraul|cylinder|hose|power ?pack|accumulator|oil leak|leak.*oil|oring|seal kit/, ['Worn seal or scored cylinder rod', 'Hose rubbing, old or close to heat', 'Dirty oil or a choked filter', 'Fitting loosened by vibration'], ['Change the seal kit and check the rod and bore for scoring', 'Route and clamp the hose away from heat and set a hose life', 'Change the filter and test the oil for dirt and water'], 'Look for fresh oil and check pressure holding', 7],
    ['gear', 'Gearbox', /gear|pinion|worm/, ['Low, old or wrong oil', 'Overload or shock load', 'Teeth out of line'], ['Drain, flush and refill with the grade on the name plate', 'Check tooth contact and backlash', 'Take an oil sample and look for metal'], 'Check oil level, noise and temperature', 7],
    ['coup', 'Coupling', /coupling|spider|pin bush|coupled/, ['Shafts out of line', 'Worn pins, bushes or spider', 'Loose key or hub'], ['Change the worn element as a set', 'Align the shafts and write the values down', 'Check the key, hub and guard bolts'], 'Look at the coupling element and listen for knocking', 30],
    ['rope', 'Rope, hoist or brake', /rope|hoist|brake|hook|sheave|winch|limit switch.*hoist/, ['Worn sheave or dry rope', 'Brake lining worn or oily', 'Overload or slack rope'], ['Change the rope when broken wires or wear reach the discard limit', 'Set the brake gap and clean or change the lining', 'Test limit switches and overload protection before use'], 'Inspect rope, brake and limit switches', 7],
    ['pump', 'Pump', /pump|cavitat|no flow|low (discharge|flow|pressure)|priming|gland|mechanical seal/, ['Suction choked or level too low', 'Worn impeller or wear ring', 'Worn mechanical seal or gland', 'Pump and motor out of line'], ['Clean the strainer and check the suction level and valves', 'Check impeller clearance and change worn rings', 'Change the seal, then align the pump and motor'], 'Read pressure, current and seal leakage', 1],
    ['fan', 'Fan or blower', /fan|blower|impeller|surge|damper/, ['Dust on the impeller makes it unbalanced', 'Worn blades or loose hub', 'Weak base or loose bolts'], ['Clean the impeller evenly and check the blades', 'Balance the impeller after cleaning or repair', 'Tighten the base bolts and check the bearings'], 'Measure vibration', 7],
    ['valve', 'Valve', /valve|actuator|solenoid|damper|not (open|clos)|valve.*passing/, ['Dirt or build-up on the seat', 'Low air or oil pressure at the actuator', 'Limit switch or solenoid fault'], ['Clean the seat and change the worn seal', 'Check actuator pressure, tubing and stroke time', 'Test the limit switches and the solenoid coil'], 'Time one full stroke and look for passing', 7],
    ['elec', 'Motor or electrical', /motor|trip|overload|winding|coil|mcc|breaker|fuse|contactor|earth fault|cable|short circuit|phase|voltage|power (fail|dip)|electrical|insulation|starter/, ['Overload from the driven machine', 'Loose or hot joint', 'Moisture or dust in the winding or panel', 'Wrong relay setting or missing phase'], ['Find why the load was high before resetting', 'Tighten the joints and check them with a thermal camera', 'Test insulation resistance and dry or clean the winding'], 'Read current in each phase and check for hot joints', 7],
    ['sens', 'Sensor or control', /sensor|transmitter|limit switch|proximity|encoder|plc|signal|load cell|thermocouple|instrument|communication|calibrat|display|hmi|interlock|radar/, ['Dirt, heat or water on the sensor', 'Loose terminal or damaged cable', 'Reading has drifted'], ['Clean and protect the sensor, or move it away from heat', 'Tighten terminals and change the damaged cable', 'Calibrate and write down the error found'], 'Compare the reading with a second instrument', 30],
    ['jam', 'Jam or blockage', /jam|choke|block|build ?up|scaffold|material (not )?flow|sticky/, ['Wet or fine material sticks', 'Oversize lump or foreign metal', 'Worn liner or wrong slope'], ['Isolate, then clear it from a safe position', 'Remove the source of lumps or moisture', 'Renew the liner or add a vibrator or air blaster'], 'Look for build-up before it closes the passage', 1],
    ['filt', 'Filter or strainer', /filter|strainer|bag|differential|dp high/, ['Filter loaded with dust or sludge', 'Cleaning pulse or backwash not working', 'Torn bag or cloth'], ['Clean or change the filter and check the cleaning cycle', 'Find where the extra dirt comes from', 'Change torn bags as a row'], 'Read the pressure drop', 1],
    ['refr', 'Lining or refractory', /refractor|lining|brick|castable|hot ?spot|red spot|taphole (wear|erosion|leak|length|short)|skull|red hot|gunning/, ['Lining worn by metal, slag or dust', 'Repeated heating and cooling', 'Late repair of a small area'], ['Keep people clear of a hot spot and cool it from outside', 'Repair the area to full thickness and dry it as the supplier says', 'Record thickness or shell temperature at fixed points'], 'Measure shell temperature at fixed points', 1],
    ['scrn', 'Screen or feeder', /screen|mesh|sieve|feeder|exciter|spring/, ['Loose or worn mesh', 'Broken spring', 'Exciter bearing or bolt fault'], ['Tension or change the mesh as a set', 'Change the springs in pairs', 'Tighten the exciter bolts and check its bearings'], 'Check mesh tension, springs and bolts', 1],
    ['crack', 'Crack, weld or bolt', /crack|weld|break|fractur|bolt|loose|bracket|foundation|key/, ['Repeated load at a weak point', 'Bolts not tightened to the right torque', 'Vibration from another fault'], ['Grind out the crack, weld with the right procedure and test it', 'Change the bolts and tighten to torque with locking', 'Remove the vibration that caused it'], 'Tap-test bolts and look at welds', 30],
    ['wear', 'Wear', /wear|liner|erosion|thin|abras|chute|\bhole\b|puncture/, ['Hard or fast material hits one place', 'Liner grade does not suit the wear', 'Changed too late'], ['Change the liner at a fixed thickness, not at a hole', 'Use a harder or tougher liner for the kind of wear', 'Reduce the drop or speed at that point'], 'Measure thickness at marked points', 30],
    ['lube', 'Lubrication', /lubric|grease|oil level|low oil|greas/, ['Line blocked or empty reservoir', 'Wrong grade or mixed grease', 'Point missed on the round'], ['Clear the line and prove grease reaches the point', 'Use one named grade and flush the old one', 'Put the point on a signed greasing round'], 'Check that lubricant reaches every point', 7],
    ['heat', 'Overheating', /heat|high temp|smoke/, ['Too much load or friction', 'Cooling reduced by dirt or low flow', 'Loose joint or dry bearing'], ['Find the hot part with a thermometer or camera', 'Clean the cooler or fins and restore the flow', 'Correct the lubrication or the loose joint'], 'Measure the temperature at the same point', 1],
    ['vib', 'Vibration or noise', /vibration|noise|unbalance|rattl/, ['Unbalance or misalignment', 'Loose base or bearing', 'Worn part inside'], ['Tighten the base bolts first and measure again', 'Align and balance the machine', 'Open the machine if vibration still rises'], 'Measure vibration at the same points', 7],
    ['leak', 'Leak', /leak|gland|seal|gasket|packing/, ['Worn seal, gasket or packing', 'Loose joint', 'Scored shaft or seat'], ['Change the seal and check the face it runs on', 'Tighten evenly and test before use', 'Find why it wore: dirt, heat, pressure or a shaft out of line'], 'Look for fresh leakage', 1],
    ['bend', 'Bent or out of line', /bend|bent|knock|hit by|collision|alignment/, ['Side load or a knock', 'Parts out of line', 'Metal softened by heat'], ['Change the bent part, do not straighten a loaded one', 'Bring the machine back into line', 'Fit a stop, guard or limit switch at that point'], 'Check straightness and alignment', 30],
    ['fire', 'Fire or smouldering', /fire|smoke|smoulder|spark|high co\b|\bco (high|level|rising|ppm)/, ['Dust or oil left on a hot surface', 'Hot bearing or rubbing part', 'Too much air in a dust system'], ['Follow the fire procedure and keep people out until the gas test is clear', 'Clean the deposits and remove the heat source', 'Prove that inerting, alarms and extinguishers work'], 'Check temperature, CO reading and dust deposits', 1],
    ['corr', 'Corrosion', /rust|corro|pitting/, ['Water or acid gas on bare metal', 'Damaged paint or lining', 'Low temperature that lets acid condense'], ['Change the thinned part and protect the surface', 'Stop the water or keep the metal above the dew point', 'Measure the remaining thickness'], 'Measure wall thickness', 90]
  ];
  const guide = (ph, more) => { const a = txt(ph).toLowerCase() + ' ' + toks(ph).join(' '), b = txt(more).toLowerCase() + ' ' + toks(more).join(' '); let best = null, bs = 0; G.forEach((g, i) => { const m = a.match(g[2]), n = b.match(g[2]); const s = (m ? 10 - Math.min(4, m.index / 12) : 0) + (n ? 3 : 0) - i * .05; if ((m || n) && s > bs) { bs = s; best = g; } }); return best && { id: best[0], n: best[1], cs: best[3], fx: best[4], ck: best[5], ev: best[6] }; };

  // ---------- machines, failures and fixes
  const med = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2 : null; };
  const STEP = [1, 2, 3, 7, 14, 30, 60, 90, 180, 365], stepDown = d => { let r = 1; STEP.forEach(x => { if (x <= d) r = x; }); return r; };
  function pack(L, k, th) {                             // same words -> one line with a count
    const o = []; L.forEach(r => { const v = txt(r[k]); if (!v) return; const q = o.find(x => like(x.t, v) >= (th || .5) || x.t.toLowerCase() === v.toLowerCase()); if (q) { q.n++; q.L.push(r); } else o.push({ t: v, n: 1, L: [r] }); }); return o.sort((a, b) => b.n - a.n);
  }
  function failures(F, today) {
    const C = []; F.forEach(r => { let b = null, bs = 0; C.forEach(c => { const s = Math.max(...c.L.map(x => like(x.ph, r.ph))); if (s > bs) { bs = s; b = c; } }); if (b && bs >= .5) b.L.push(r); else C.push({ L: [r] }); });
    return C.map(c => {
      const L = c.L.filter(r => !r.kb).sort((a, b) => (a.dt || '') < (b.dt || '') ? -1 : 1), K = c.L.filter(r => r.kb), D = L.filter(r => r.dt), all = L.length ? L : K, gaps = [], w = {}; for (let i = 1; i < D.length; i++) { const g = dn0(D[i].dt) - dn0(D[i - 1].dt); if (g > 0) gaps.push(g); }
      all.forEach(r => { const t = txt(r.ph); w[t] = (w[t] || 0) + 1; }); const name = Object.keys(w).sort((a, b) => w[b] - w[a] || a.length - b.length)[0];
      const fx = pack(L, 'fx', .66).map(f => { const held = [], S = f.L.filter(r => r.dt); S.forEach(r => { const n = D.find(z => z.dt > r.dt); held.push({ d: (n ? dn0(n.dt) : today) - dn0(r.dt), open: !n }); }); const cl = held.filter(h => !h.open), op = held.filter(h => h.open); return { t: f.t, n: f.n, cs: txt((f.L.find(r => r.cs) || {}).cs), held, avg: cl.length ? Math.round(cl.reduce((s, h) => s + h.d, 0) / cl.length) : null, open: op.length ? Math.max(...op.map(h => h.d)) : null, last: S.length ? S[S.length - 1].dt : '' }; });
      const score = f => Math.max(f.avg || 0, f.open || 0), S = fx.filter(f => f.held.length).sort((a, b) => score(b) - score(a)), best = S[0] && D.length > 1 ? S[0] : null, usual = med(gaps);
      const life = f => f.avg != null ? f.avg : f.open || 0, top = best && S.slice().sort((a, b) => life(b) - life(a))[0], good = top && usual != null && S.length > 1 && life(top) >= Math.max(1.5 * usual, usual + 7) ? top : null, weak = !good ? S.filter(f => f.avg != null && f.n > 1 && (f.open == null || f.open < 1.5 * f.avg))[0] || null : null;
      const last = D.length ? D[D.length - 1].dt : '', text = c.L.map(r => (r.cs || '') + ' ' + (r.fx || '')).join(' ');
      return { name, L, K, n: L.length, dn: L.reduce((s, r) => s + (r.dn || 0), 0), timed: L.filter(r => r.dn != null).length, D: D.length, first: D.length ? D[0].dt : '', last, gaps, usual, min: gaps.length ? Math.min(...gaps) : null, next: gaps.length > 1 && last ? dn0(last) + Math.round(usual) : null, cs: pack([...L, ...K], 'cs'), fx, good, weak, sp: pack(L, 'sp'), g: guide(name, text), chk: gaps.length ? stepDown(Math.max(1, Math.min(usual / 2, Math.min(...gaps)))) : null };
    }).sort((a, b) => b.n - a.n || b.dn - a.dn);
  }
  function group(R, today) {
    const M = new Map(); R.forEach(r => { const k = key(r); if (!M.has(k)) M.set(k, []); M.get(k).push(r); });
    return [...M.entries()].map(([k, L]) => {
      const nm = {}; L.forEach(r => { const t = txt(r.mc || r.tag); if (t) nm[t] = (nm[t] || 0) + 1; }); const F = L.filter(r => r.k === 'f'), fl = failures(F, today), H = F.filter(r => !r.kb), rd = L.filter(r => r.vb != null || r.bt != null).sort((a, b) => (a.dt || '') < (b.dt || '') ? -1 : 1), sv = L.filter(r => r.ls).sort((a, b) => a.ls < b.ls ? 1 : -1)[0], es = {}; L.forEach(r => { if (r.e) es[r.e] = (es[r.e] || 0) + 1; }); const D = H.filter(r => r.dt).map(r => r.dt).sort();
      return { k, n: Object.keys(nm).sort((a, b) => nm[b] - nm[a])[0] || 'Machine not named', tag: (L.find(r => r.tag) || {}).tag || '', mk: (L.find(r => r.mk) || {}).mk || '', e: Object.keys(es).sort((a, b) => es[b] - es[a])[0] || '', L, F: fl, nf: H.length, dn: H.reduce((s, r) => s + (r.dn || 0), 0), timed: H.filter(r => r.dn != null).length, first: D[0] || '', last: D[D.length - 1] || '', rep: fl.filter(f => f.n > 1).length, rd, sv: sv ? { ls: sv.ls, ev: sv.ev || (L.find(r => r.ev) || {}).ev || null } : null };
    }).sort((a, b) => b.dn - a.dn || b.nf - a.nf || (a.n < b.n ? -1 : 1));
  }

  window.MDR = { FIELDS, heads, date, dur, every, recs, unitOf, isManual, fromLines, tables, linesOf, book, grid, topName, words, like, key, guide, group, failures, txt, dn0 };
})();
