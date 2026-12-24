/* Iron Making 6.4.9 · Coal blend optimiser engine (plain JavaScript, no download).
   Coke quality uses the same "Default" equations as Coke quality prediction (coke-engine.js), so both pages agree:
     dry-mass weighting of coal properties, log-scale blending of Gieseler fluidity, ash-weighted ash basicity,
     MBI = 100 · ash · B/A / (100 − VM), CRI from MBI, Ro, log MF, inerts, coke temperature and quenching,
     CSR = 89.1 − 1.28 · CRI, M40 / M10 from Ro, log MF, coke ash and bulk density, coke yield from VM and temperature.
   Optimiser: least cost (per t of coke or per t of coal) subject to the user's targets and each coal's Min / Max %,
   found by multi-start pairwise-transfer search on the blend simplex (handles the non-linear quality equations). */
(function (root) {
  'use strict';
  var C = { yield: [103.19, -0.75, -0.0067], Rs: 0.65, ref: { Ro: 1.2, lmf: 2.7, inert: 32, Tc: 1000, ash: 12, BD: 750 },
    CRI: [12, 7, -25, -2, 0.1, -0.03, -1], CSR: [89.1, -1.28], M40: [80, 15, 2, -0.5, 0.01], M10: [7, -4, -0.8, 0.15, -0.004, -0.01] };

  /* coal properties: key, label, unit, standard default (used when the user leaves it blank) */
  var PROPS = [
    ['TM', 'Total moisture', '% ar', 9.5], ['ash', 'Ash', '% db', 10], ['VM', 'Volatile matter', '% db', 26], ['S', 'Sulphur', '% db', 0.6],
    ['P', 'Phosphorus', '% db', 0.05], ['CSN', 'CSN (crucible swelling)', 'index', 6.5], ['Ro', 'Vitrinite reflectance Ro', '%', null],
    ['MF', 'Gieseler max fluidity', 'ddpm', 300], ['inert', 'Inertinite (total inerts)', '% vol', 33], ['BA', 'Ash basicity B/A', 'ratio', 0.13]];
  var DEF = {}; PROPS.forEach(function (p) { DEF[p[0]] = p[3]; });

  function num(x) { if (x === null || x === undefined || x === '') return NaN; var v = +String(x).replace(/,/g, ''); return isFinite(v) ? v : NaN; }
  /* Ro estimated from dry-ash-free VM when it is not given (rank relation for coking coals) */
  function roFromVM(vm, ash) { var daf = vm * 100 / Math.max(1, 100 - ash); return Math.max(0.6, Math.min(1.8, 2.712 - 0.0548 * daf)); }

  /* fill blanks with standard defaults; returns {coals, used:[{coal, prop}]} */
  function complete(coals) {
    var used = [];
    var out = coals.map(function (c, i) {
      var o = { name: String(c.name || ('Coal ' + (i + 1))), price: num(c.price), min: num(c.min), max: num(c.max), cur: num(c.cur) };
      PROPS.forEach(function (p) {
        var v = num(c[p[0]]);
        if (!isFinite(v)) {
          v = p[0] === 'Ro' ? roFromVM(isFinite(o.VM) ? o.VM : DEF.VM, isFinite(o.ash) ? o.ash : DEF.ash) : p[3];
          used.push({ coal: o.name, prop: p[1], value: Math.round(v * 1000) / 1000, unit: p[2] });
        }
        o[p[0]] = v;
      });
      if (!isFinite(o.min)) o.min = 0; if (!isFinite(o.max)) o.max = 100;
      o.min = Math.max(0, Math.min(100, o.min)); o.max = Math.max(o.min, Math.min(100, o.max));
      return o;
    });
    return { coals: out, used: used };
  }

  /* blend + coke quality for shares x (% as received, sum 100) */
  function predict(coals, x, ops) {
    var n = coals.length, dryDen = 0, i, B = { ash: 0, VM: 0, S: 0, P: 0, CSN: 0, Ro: 0, inert: 0, lmf: 0, TM: 0, price: 0 }, ashBA = 0;
    for (i = 0; i < n; i++) dryDen += x[i] * (100 - coals[i].TM);
    if (dryDen <= 0) return null;
    for (i = 0; i < n; i++) {
      var c = coals[i], w = x[i] * (100 - c.TM) / dryDen;
      B.ash += w * c.ash; B.VM += w * c.VM; B.S += w * c.S; B.P += w * c.P; B.CSN += w * c.CSN; B.Ro += w * c.Ro; B.inert += w * c.inert;
      B.lmf += w * Math.log10(Math.max(c.MF, 1)); ashBA += w * c.ash * c.BA;
      B.TM += x[i] / 100 * c.TM; B.price += x[i] / 100 * (isFinite(c.price) ? c.price : 0);
    }
    B.BA = B.ash > 0 ? ashBA / B.ash : 0; B.MF = Math.pow(10, B.lmf); B.MBI = 100 * B.ash * B.BA / (100 - B.VM);
    var R = C.ref, Tc = ops.Tc, BD = ops.BD, cdq = ops.cdq ? 1 : 0;
    var Y = C.yield[0] + C.yield[1] * B.VM + C.yield[2] * Tc;
    var Q = { Y: Y, cAsh: B.ash * 100 / Y, cS: B.S * C.Rs * 100 / Y, cP: B.P * 100 / Y };
    Q.CRI = C.CRI[0] + C.CRI[1] * B.MBI + C.CRI[2] * (B.Ro - R.Ro) + C.CRI[3] * (B.lmf - R.lmf) + C.CRI[4] * (B.inert - R.inert) + C.CRI[5] * (Tc - R.Tc) + C.CRI[6] * cdq;
    Q.CSR = C.CSR[0] + C.CSR[1] * Q.CRI;
    Q.M40 = C.M40[0] + C.M40[1] * (B.Ro - R.Ro) + C.M40[2] * (B.lmf - R.lmf) + C.M40[3] * (Q.cAsh - R.ash) + C.M40[4] * (BD - R.BD);
    Q.M10 = C.M10[0] + C.M10[1] * (B.Ro - R.Ro) + C.M10[2] * (B.lmf - R.lmf) + C.M10[3] * (Q.cAsh - R.ash) + C.M10[4] * (BD - R.BD) + C.M10[5] * (Tc - R.Tc);
    // coal cost per t of dry coke: blend cost (as received) / dry coal fraction / yield
    Q.costCoal = B.price; Q.costCoke = B.price / ((1 - B.TM / 100) * Y / 100);
    var V = {}; for (var k in B) V[k] = B[k]; for (k in Q) V[k] = Q[k];
    return V;
  }

  /* targets the user can set: key, label, unit, default min, default max, scale for violations */
  var TARGETS = [
    ['CSR', 'CSR', '%', 62, null, 1], ['CRI', 'CRI', '%', null, 26, 1], ['M40', 'M40', '%', 82, null, 1], ['M10', 'M10', '%', null, 7.5, 0.2],
    ['cAsh', 'Coke ash', '% db', null, 14.5, 0.2], ['cS', 'Coke sulphur', '% db', null, 0.65, 0.02], ['cP', 'Coke phosphorus', '% db', null, 0.08, 0.005],
    ['VM', 'Blend VM', '% db', 23, 27, 0.5], ['CSN', 'Blend CSN', 'index', 5.5, null, 0.2], ['Ro', 'Blend Ro', '%', 1.1, 1.35, 0.02],
    ['MF', 'Blend fluidity', 'ddpm', 200, 1000, 50], ['ash', 'Blend ash', '% db', null, 11.5, 0.2], ['MBI', 'Blend MBI', '', null, 2, 0.05],
    ['inert', 'Blend inerts', '% vol', null, 40, 1], ['S', 'Blend sulphur', '% db', null, 0.7, 0.02], ['Y', 'Coke yield (dry)', '%', null, null, 0.5]];

  function violation(V, T) {
    var v = 0, det = [];
    T.forEach(function (t) {
      if (!t.on) return; var x = V[t.k], d = 0;
      if (t.min != null && isFinite(t.min) && x < t.min) d = (t.min - x) / t.scale;
      if (t.max != null && isFinite(t.max) && x > t.max) d = Math.max(d, (x - t.max) / t.scale);
      if (t.k === 'MF') { // fluidity window is on a log scale
        d = 0; var l = Math.log10(Math.max(x, 1));
        if (t.min != null && isFinite(t.min) && x < t.min) d = (Math.log10(t.min) - l) / 0.05;
        if (t.max != null && isFinite(t.max) && x > t.max) d = Math.max(d, (l - Math.log10(t.max)) / 0.05);
      }
      if (d > 1e-9) { v += d * d; det.push(t.k); }
    });
    return { v: v, det: det };
  }

  /* least-cost search */
  function optimise(coals, T, ops, opt) {
    opt = opt || {}; var n = coals.length, lo = coals.map(function (c) { return c.min; }), hi = coals.map(function (c) { return c.max; });
    var sLo = lo.reduce(function (a, b) { return a + b; }, 0), sHi = hi.reduce(function (a, b) { return a + b; }, 0);
    if (sLo > 100 + 1e-6) return { error: 'The coal Min % add up to ' + sLo.toFixed(1) + ' %, more than 100. Lower some Min %.' };
    if (sHi < 100 - 1e-6) return { error: 'The coal Max % add up to only ' + sHi.toFixed(1) + ' %, less than 100. Raise some Max % or add coals.' };
    var per = opt.per === 'coal' ? 'costCoal' : 'costCoke';
    var priced = coals.every(function (c) { return isFinite(c.price) && c.price > 0; });
    function score(x) { var V = predict(coals, x, ops); if (!V) return { v: 1e18, c: 1e18 }; var vi = violation(V, T); return { v: vi.v, c: priced ? V[per] : -V.CSR, V: V }; }
    function better(a, b) { if (a.v < 1e-9 && b.v < 1e-9) return a.c < b.c - 1e-9; if (Math.abs(a.v - b.v) > 1e-12) return a.v < b.v; return a.c < b.c - 1e-9; }
    function fill(order) {        // fill coals in a given order up to their Max after every Min is met
      var x = lo.slice(), left = 100 - sLo;
      order.forEach(function (i) { var add = Math.min(hi[i] - x[i], left); x[i] += add; left -= add; });
      return x;
    }
    function local(x) {
      var s = score(x), steps = [10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05];
      steps.forEach(function (d) {
        var moved = true, guard = 0;
        while (moved && guard++ < 400) {
          moved = false;
          for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
            if (i === j) continue; var dd = Math.min(d, x[i] - lo[i], hi[j] - x[j]); if (dd <= 1e-9) continue;
            x[i] -= dd; x[j] += dd; var s2 = score(x);
            if (better(s2, s)) { s = s2; moved = true; } else { x[i] += dd; x[j] -= dd; }
          }
        }
      });
      return { x: x, s: s };
    }
    var idx = coals.map(function (c, i) { return i; }), starts = [];
    starts.push(fill(idx.slice().sort(function (a, b) { return (coals[a].price || 0) - (coals[b].price || 0); })));          // cheapest first
    starts.push(fill(idx.slice().sort(function (a, b) { return coals[b].Ro - coals[a].Ro; })));                              // best rank first
    starts.push(fill(idx.slice().sort(function (a, b) { return coals[a].ash * coals[a].BA - coals[b].ash * coals[b].BA; }))); // lowest MBI first
    var eq = lo.slice(), room = 100 - sLo, free = idx.map(function (i) { return hi[i] - lo[i]; }), fs = free.reduce(function (a, b) { return a + b; }, 0);
    starts.push(eq.map(function (v, i) { return v + (fs > 0 ? room * free[i] / fs : 0); }));
    if (opt.cur) starts.push(opt.cur.slice());
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var k = 0; k < (opt.starts || 8); k++) { var o = idx.slice().sort(function () { return rnd() - 0.5; }); starts.push(fill(o)); }
    var best = null;
    starts.forEach(function (x0) {
      var ok = Math.abs(x0.reduce(function (a, b) { return a + b; }, 0) - 100) < 1e-6 && x0.every(function (v, i) { return v >= lo[i] - 1e-9 && v <= hi[i] + 1e-9; });
      if (!ok) return; var r = local(x0.slice()); if (!best || better(r.s, best.s)) best = r;
    });
    if (!best) return { error: 'No starting blend fits the Min / Max limits.' };
    // round to 0.1 % keeping the sum at 100 and the limits
    var x = best.x.map(function (v) { return Math.round(v * 10) / 10; }), diff = Math.round((100 - x.reduce(function (a, b) { return a + b; }, 0)) * 10) / 10;
    for (var g = 0; Math.abs(diff) > 0.05 && g < 2000; g++) {
      var bi = -1; for (var i2 = 0; i2 < n; i2++) { if (diff > 0 ? x[i2] + 0.1 <= hi[i2] + 1e-9 : x[i2] - 0.1 >= lo[i2] - 1e-9) { if (bi < 0 || x[i2] > x[bi]) bi = i2; } }
      if (bi < 0) break; x[bi] = Math.round((x[bi] + (diff > 0 ? 0.1 : -0.1)) * 10) / 10; diff = Math.round((diff + (diff > 0 ? -0.1 : 0.1)) * 10) / 10;
    }
    var V = predict(coals, x, ops), vi = violation(V, T);
    return { x: x, V: V, feasible: vi.v < 0.02, miss: vi.v < 0.02 ? [] : vi.det, priced: priced, per: per };   // within 0.1 step of a limit counts as met (rounding to 0.1 %)
  }

  root.BlendOpt = { PROPS: PROPS, DEF: DEF, TARGETS: TARGETS, complete: complete, predict: predict, optimise: optimise, violation: violation, C: C, num: num };
})(typeof window !== 'undefined' ? window : globalThis);
