/* Iron Making · shared 3D oxygen plant (cryogenic air separation unit: O2, N2, Ar), used by oxy-how, oxy-critical, oxy-improve.
   OX3D.mount(canvas, labelsEl, opts) -> { ZONES, focus(zone,color,label), clear(), marker(id,zone,color,text), markers(list), setStep(i), speed(k), dispose() } */
(function (root) {
  'use strict';
  var ZONES = {
    intake: { n: 'Air intake and filter house',     p: [-104, 7, 0],   cam: [-86, 30, 44] },
    mac:    { n: 'Main air compressor (MAC)',       p: [-84, 4, 0],    cam: [-66, 26, 38] },
    dcac:   { n: 'Aftercooler and chiller (DCAC)',  p: [-64, 10, -4],  cam: [-46, 32, 40] },
    tsa:    { n: 'Molecular sieve adsorbers',       p: [-44, 5, 0],    cam: [-28, 26, 36] },
    bac:    { n: 'Booster air compressor',          p: [-26, 4, -14],  cam: [-10, 24, 18] },
    turb:   { n: 'Expansion turbine',               p: [-14, 4, 14],   cam: [0, 22, 40] },
    mhx:    { n: 'Main heat exchanger (cold box)',  p: [-2, 12, 0],    cam: [24, 30, 46] },
    hp:     { n: 'HP column',                       p: [12, 14, 0],    cam: [40, 30, 50] },
    lp:     { n: 'LP column and main condenser',    p: [12, 38, 0],    cam: [44, 52, 54] },
    argon:  { n: 'Crude argon column',              p: [24, 28, 0],    cam: [52, 40, 46] },
    tanks:  { n: 'LOX, LIN and LAR storage',        p: [52, 9, 0],     cam: [68, 30, 44] },
    gox:    { n: 'Product compressors to BF and SMS', p: [78, 5, 0],   cam: [92, 26, 38] }
  };
  function mount(canvas, labelsEl, opts) {
    opts = opts || {};
    var T = THREE, W = function () { return canvas.clientWidth || 300; }, H = function () { return canvas.clientHeight || 300; };
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    var scene = new T.Scene(); scene.background = new T.Color(0x0a1420); scene.fog = new T.Fog(0x0a1420, 230, 540);
    var camera = new T.PerspectiveCamera(45, 1, 0.5, 900); camera.position.set(0, 120, 190);
    var controls = new T.OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.target.set(0, 4, 0);
    controls.maxPolarAngle = Math.PI * 0.48; controls.minDistance = 20; controls.maxDistance = 320;
    scene.add(new T.HemisphereLight(0xbfd6ea, 0x1a1410, 0.75));
    var sun = new T.DirectionalLight(0xfff1df, 0.9); sun.position.set(60, 110, 70); scene.add(sun);
    var fill = new T.DirectionalLight(0x86a8c8, 0.3); fill.position.set(-80, 40, -60); scene.add(fill);
    var ground = new T.Mesh(new T.PlaneGeometry(320, 140), new T.MeshStandardMaterial({ color: 0x161e25, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    var grid = new T.GridHelper(320, 64, 0x22303c, 0x1a242d); grid.position.y = 0.02; scene.add(grid);
    var M = function (c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0.1 }, o || {})); };
    var mat = { steel: M(0x56616b, { metalness: 0.45, roughness: 0.55 }), dark: M(0x2a3138, { metalness: 0.3 }), concrete: M(0x6a6863),
      green: M(0x2f6b4f), blue: M(0x2d5f86), yellow: M(0xc9a227), red: M(0x8a2f22), belt: M(0x1c1f22, { roughness: 0.95 }) };
    var V = function (a) { return new T.Vector3(a[0], a[1], a[2]); };
    function box(w, h, d, m, x, y, z, p) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (p || scene).add(o); return o; }
    function cyl(r1, r2, h, m, x, y, z, p, seg) { var o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 24), m); o.position.set(x, y, z); (p || scene).add(o); return o; }
    function belt(pts, w) { for (var i = 0; i < pts.length - 1; i++) { var a = V(pts[i]), b = V(pts[i + 1]), len = a.distanceTo(b);
      var o = box(w || 1, 0.25, len, mat.belt, 0, 0, 0); o.position.copy(a.clone().add(b).multiplyScalar(0.5)); o.lookAt(b); } }
    function pipe(pts, r, m) { var path = new T.CurvePath(); for (var i = 0; i < pts.length - 1; i++) path.add(new T.LineCurve3(V(pts[i]), V(pts[i + 1])));
      var o = new T.Mesh(new T.TubeGeometry(path, 64, r, 10, false), m); scene.add(o); return o; }
    function Poly(pts) { this.p = pts.map(V); this.L = [0]; for (var i = 1; i < this.p.length; i++) this.L.push(this.L[i - 1] + this.p[i].distanceTo(this.p[i - 1])); this.len = this.L[this.L.length - 1]; }
    Poly.prototype.at = function (d, out) { d = Math.max(0, Math.min(this.len, d)); var i = 1; while (i < this.L.length - 1 && this.L[i] < d) i++;
      var k = (d - this.L[i - 1]) / ((this.L[i] - this.L[i - 1]) || 1); return out.copy(this.p[i - 1]).lerp(this.p[i], k); };
    /* moving material: instanced spheres along a path */
    var flows = [];
    function flow(pts, n, size, colorFn, speed, jitter) {
      var poly = new Poly(pts), geo = new T.SphereGeometry(size, 8, 6), m = new T.MeshStandardMaterial({ roughness: 0.7, metalness: 0.05 });
      var im = new T.InstancedMesh(geo, m, n); im.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(im);
      var off = [], col = new T.Color(); for (var i = 0; i < n; i++) { off.push([Math.random(), (Math.random() - 0.5) * (jitter || 0.6), (Math.random() - 0.5) * (jitter || 0.6)]); im.setColorAt(i, col.set(colorFn(i / n, 0))); }
      var f = { poly: poly, im: im, n: n, off: off, speed: speed, colorFn: colorFn, t: 0 }; flows.push(f); return f;
    }
    var tmpV = new T.Vector3(), tmpM = new T.Matrix4(), tmpC = new T.Color();
    function stepFlows(dt) { flows.forEach(function (f) { f.t += dt * f.speed / f.poly.len;
      for (var i = 0; i < f.n; i++) { var u = (f.off[i][0] + f.t) % 1; f.poly.at(u * f.poly.len, tmpV); tmpV.x += f.off[i][1]; tmpV.z += f.off[i][2];
        tmpM.makeTranslation(tmpV.x, tmpV.y, tmpV.z); f.im.setMatrixAt(i, tmpM); if (f.colorFn.dyn) f.im.setColorAt(i, tmpC.set(f.colorFn(u, i))); }
      f.im.instanceMatrix.needsUpdate = true; if (f.colorFn.dyn && f.im.instanceColor) f.im.instanceColor.needsUpdate = true; }); }
    var heat = function (a) { a = Math.max(0, Math.min(1, a)); var c1 = new T.Color(0x3b3330), c2 = new T.Color(0xb3360a), c3 = new T.Color(0xffb347), c4 = new T.Color(0xfff0c8);
      return (a < 0.4 ? c1.lerp(c2, a / 0.4) : a < 0.8 ? c2.lerp(c3, (a - 0.4) / 0.4) : c3.lerp(c4, (a - 0.8) / 0.2)).getHex(); };

    var labels = [];
    function label(text, pos, cls) { if (!labelsEl) return null; var el = document.createElement('div'); el.className = 'p3l' + (cls ? ' ' + cls : ''); el.textContent = text; labelsEl.appendChild(el);
      var L = { el: el, p: V(pos) }; labels.push(L); return L; }
    /* ---- 1. air intake filter house ---- */
    box(10, 12, 14, M(0x55626c), -104, 6, 0); box(10.4, 1, 14.4, mat.dark, -104, 12.4, 0);
    for (var li = 0; li < 6; li++) box(0.4, 0.6, 12, M(0x9aa7b1), -98.8, 2 + li * 1.6, 0);
    /* ---- 2. MAC: motor, gearbox, three stages, intercoolers ---- */
    box(16, 1.2, 8, mat.concrete, -84, 0.6, 0);
    var motor = cyl(2.4, 2.4, 6, M(0x2f5f8a, { metalness: 0.35 }), -90, 3.6, 0, scene, 24); motor.rotation.order = 'ZYX'; motor.rotation.z = Math.PI / 2;
    box(3, 3.4, 4, mat.dark, -85.5, 3.2, 0);
    var stages = []; [[-82, 2.8], [-79, 2.3], [-76.5, 1.9]].forEach(function (s) { var c = cyl(s[1], s[1], 1.6, M(0x7b8790, { metalness: 0.5 }), s[0], 3.6, 0, scene, 24); c.rotation.order = 'ZYX'; c.rotation.z = Math.PI / 2; stages.push(c); });
    [-81, -78].forEach(function (x) { cyl(1.1, 1.1, 5, M(0x5e8f6f), x, 2.2, -4.5).rotation.x = Math.PI / 2; });
    var shaft = cyl(0.35, 0.35, 18, mat.steel, -84, 3.6, 0); shaft.rotation.order = 'ZYX'; shaft.rotation.z = Math.PI / 2;
    /* ---- 3. DCAC and evaporative chiller ---- */
    cyl(2.6, 2.6, 18, M(0x6f7e89, { metalness: 0.4 }), -66, 9, -4, scene, 28); cyl(2.1, 2.1, 14, M(0x5d7484), -60, 7, -8, scene, 28);
    cyl(2.62, 2.62, 4, M(0x4cc9f0, { transparent: true, opacity: 0.35 }), -66, 5, -4, scene, 28);
    /* ---- 4. molecular sieve adsorbers and regeneration heater ---- */
    var ads = []; [-5, 5].forEach(function (z) { var a = cyl(2.6, 2.6, 13, M(0x8b98a3, { metalness: 0.45 }), -44, 4.2, z, scene, 28); a.rotation.order = 'ZYX'; a.rotation.z = Math.PI / 2; ads.push(a);
      [-50, -38].forEach(function (x) { box(1, 1.6, 1, mat.dark, x, 1, z); }); });
    box(3, 5, 3, M(0xa0522d), -36, 2.5, -12); var regenGlow = new T.PointLight(0xff7a2a, 0.5, 14); regenGlow.position.set(-36, 5, -12); scene.add(regenGlow);
    /* ---- 5. booster air compressor ---- */
    box(10, 1, 6, mat.concrete, -26, 0.5, -14); var bmot = cyl(1.8, 1.8, 4.5, M(0x2f5f8a), -29, 3, -14); bmot.rotation.order = 'ZYX'; bmot.rotation.z = Math.PI / 2;
    var bimp = cyl(1.6, 1.6, 1.2, M(0x7b8790, { metalness: 0.5 }), -24, 3, -14); bimp.rotation.order = 'ZYX'; bimp.rotation.z = Math.PI / 2;
    /* ---- 6. expansion turbine ---- */
    box(6, 1, 5, mat.concrete, -14, 0.5, 14); var turbW = cyl(1.4, 1.8, 1.6, M(0x9fb3c2, { metalness: 0.6, roughness: 0.3 }), -14, 3, 14, scene, 20); box(2, 2, 2, mat.dark, -11.5, 2.6, 14);
    /* ---- 7. cold box: MHX, HP, LP and argon columns ---- */
    var CB = { x0: -10, x1: 30, h: 54, d: 16 };
    var cold = new T.Mesh(new T.BoxGeometry(CB.x1 - CB.x0, CB.h, CB.d), new T.MeshStandardMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.14, roughness: 0.3, metalness: 0.1, depthWrite: false }));
    cold.position.set((CB.x0 + CB.x1) / 2, CB.h / 2, 0); scene.add(cold);
    var edges = new T.LineSegments(new T.EdgesGeometry(cold.geometry), new T.LineBasicMaterial({ color: 0x9cc7dd, transparent: true, opacity: 0.6 })); edges.position.copy(cold.position); scene.add(edges);
    var frost = M(0xe9f6fb, { roughness: 0.35, metalness: 0.2, emissive: 0x2a5a74, emissiveIntensity: 0.15 });
    for (var bi = 0; bi < 3; bi++) box(2.4, 14, 5, M(0xb8c7d0, { metalness: 0.6, roughness: 0.3 }), -6 + bi * 2.8, 12, 0);
    cyl(3.2, 3.2, 22, frost, 12, 13, 0, scene, 32);
    var cond = cyl(3.4, 3.4, 4, M(0x86c6e0, { roughness: 0.3, emissive: 0x1d6e8f, emissiveIntensity: 0.35 }), 12, 26, 0, scene, 32);
    cyl(2.8, 2.8, 22, frost, 12, 39, 0, scene, 32); cyl(0.1, 2.8, 2, frost, 12, 51, 0, scene, 32);
    cyl(1.6, 1.6, 26, frost, 24, 22, 0, scene, 24); cyl(1.2, 1.2, 6, M(0xa9d8ea), 24, 38, 0, scene, 20);
    var loxLevel = new T.Mesh(new T.CylinderGeometry(2.75, 2.75, 3, 32), new T.MeshStandardMaterial({ color: 0x5ad1ff, transparent: true, opacity: 0.7, emissive: 0x0b6a8f, emissiveIntensity: 0.6 }));
    loxLevel.position.set(12, 29.6, 0); scene.add(loxLevel);
    /* ---- 8. storage tanks and ambient vaporisers ---- */
    [[44, -8, 0x5ad1ff], [52, 0, 0xe6f2f8], [60, 8, 0xc9b6ff]].forEach(function (t) {
      cyl(3.4, 3.4, 16, M(0xe8edf1, { metalness: 0.3, roughness: 0.4 }), t[0], 8, t[1], scene, 28); cyl(0.4, 3.4, 2.2, M(0xe8edf1), t[0], 17.1, t[1], scene, 28);
      cyl(3.42, 3.42, 1.2, M(t[2], { emissive: t[2], emissiveIntensity: 0.25 }), t[0], 12, t[1], scene, 28); });
    for (var vi = 0; vi < 6; vi++) box(0.5, 7, 0.5, M(0xd7dde2, { metalness: 0.6 }), 66 + (vi % 3) * 1.2, 3.5, -10 + Math.floor(vi / 3) * 1.2);
    /* ---- 9. product compressors and pipelines ---- */
    box(16, 1, 8, mat.concrete, 78, 0.5, 0); var gm = cyl(2, 2, 5, M(0x2f6b4f), 74, 3, -2); gm.rotation.order = 'ZYX'; gm.rotation.z = Math.PI / 2;
    var gimp = []; [80, 83].forEach(function (x) { var c = cyl(1.6, 1.6, 1.4, M(0x7b8790, { metalness: 0.5 }), x, 3, -2); c.rotation.order = 'ZYX'; c.rotation.z = Math.PI / 2; gimp.push(c); });
    var o2M = M(0x5fbf7a, { metalness: 0.4 }), n2M = M(0xb9c4cc, { metalness: 0.4 }), airM = M(0x6d8fb0, { metalness: 0.45 });
    pipe([[86, 3, -2], [96, 3, -2], [96, 8, -2], [130, 8, -2]], 0.7, o2M);
    pipe([[30, 46, 4], [36, 46, 4], [36, 6, 10], [130, 6, 10]], 0.6, n2M);
    if (opts.labels !== false) { label('O₂ to blast furnace and SMS', [124, 12, -2], 'gas'); label('N₂ to plant users', [124, 10, 10], 'gas'); }
    cyl(1.2, 1.6, 20, M(0x6b7177), -40, 10, -20, scene, 16);
    pipe([[-98, 8, 0], [-94, 8, 0], [-92, 4, 0]], 0.8, airM); pipe([[-75, 3.6, 0], [-70, 3.6, 0], [-70, 16, -4], [-66, 16, -4]], 0.9, airM);
    pipe([[-63, 2, -4], [-55, 2, -4], [-52, 4, 0], [-51, 4, 0]], 0.9, airM); pipe([[-37, 4, 0], [-24, 4, 0], [-10, 8, 0]], 0.9, airM);
    pipe([[-37, 4, 5], [-32, 4, -14], [-29, 4, -14]], 0.6, airM); pipe([[-21, 3, -14], [-10, 16, -6]], 0.5, airM);
    /* ---- gas and liquid flows ---- */
    var AIR = function () { return 0x8fb8de; }, O2C = function () { return 0x6ee08f; }, N2C = function () { return 0xd8e1e8; }, LOX = function () { return 0x58d2ff; }, LIN = function () { return 0xeaf6ff; }, WST = function () { return 0xb497ff; };
    flow([[-99, 8, 0], [-94, 8, 0], [-92, 4, 0], [-75, 3.6, 0], [-70, 3.6, 0], [-70, 16, -4], [-66, 16, -4], [-66, 2, -4], [-55, 2, -4], [-51, 4, 0], [-37, 4, 0], [-24, 4, 0], [-10, 8, 0], [-4, 6, 0], [-4, 18, 0], [9, 4, 0]], 120, 0.35, AIR, 9, 0.5);
    flow([[12, 28, 2.6], [8, 30, 3], [-2, 18, 3], [-2, 4, 3], [40, 3, 3], [74, 3, -2], [86, 3, -2], [96, 3, -2], [96, 8, -2], [130, 8, -2]], 90, 0.4, O2C, 8, 0.4);
    flow([[12, 50, 0], [12, 50, 3], [30, 46, 4], [36, 46, 4], [36, 6, 10], [130, 6, 10]], 70, 0.35, N2C, 8, 0.4);
    flow([[14, 27, -2.5], [22, 12, -6], [36, 8, -8], [44, 15, -8]], 30, 0.45, LOX, 5, 0.4);
    flow([[10, 49, -2], [30, 30, -6], [44, 20, -4], [52, 15, 0]], 24, 0.4, LIN, 5, 0.4);
    flow([[24, 38, 0], [40, 22, 4], [60, 15, 8]], 14, 0.35, function () { return 0xc9b6ff; }, 4, 0.3);
    flow([[-6, 20, -3], [-20, 12, -12], [-36, 6, -12], [-44, 7, -5], [-40, 2, -18], [-40, 20, -20]], 40, 0.35, WST, 6, 0.4);
    flow([[-6, 4, -12], [-14, 4, 14], [-6, 16, 4], [10, 34, 2]], 24, 0.3, function () { return 0xa8e6ff; }, 7, 0.3);

    /* ---- labels, highlight and markers ---- */
    if (opts.labels !== false) Object.keys(ZONES).forEach(function (k) { var z = ZONES[k]; label(z.n, [z.p[0], z.p[1] + 9, z.p[2]]); });
    var ringMat = new T.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.85, side: T.DoubleSide });
    var hi = new T.Mesh(new T.RingGeometry(10, 11.2, 56), ringMat); hi.rotation.x = -Math.PI / 2; hi.visible = false; scene.add(hi);
    var beacon = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 30, 8), new T.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.5 })); beacon.visible = false; scene.add(beacon);
    var hiLabel = label('', [0, 0, 0], 'hot'); if (hiLabel) hiLabel.el.style.display = 'none';
    var camGoal = null, tgtGoal = null;
    function fly(zone) { var z = ZONES[zone]; if (!z) return; camGoal = V(z.cam); tgtGoal = V(z.p); }
    function focus(zone, color, text) { var z = ZONES[zone]; if (!z) return; var c = new T.Color(color || 0xff7a1a); ringMat.color = c; beacon.material.color = c;
      hi.position.set(z.p[0], 0.15, z.p[2]); hi.visible = true; beacon.position.set(z.p[0], 15, z.p[2]); beacon.visible = true;
      if (hiLabel) { hiLabel.p.set(z.p[0], z.p[1] + 15, z.p[2]); hiLabel.el.textContent = text || z.n; hiLabel.el.style.display = ''; hiLabel.el.style.borderLeftColor = '#' + c.getHexString(); }
      fly(zone); }
    function clear() { hi.visible = false; beacon.visible = false; if (hiLabel) hiLabel.el.style.display = 'none'; camGoal = V([8, 95, 175]); tgtGoal = V([8, 12, 0]); }
    var mk = {};
    function markerTex(text, color) { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
      g.fillStyle = color; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#0b1219'; g.stroke();
      g.fillStyle = '#0b1219'; g.font = '700 64px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 68); return new T.CanvasTexture(c); }
    function marker(id, zone, color, text, slot) { var z = ZONES[zone]; if (!z) return; if (mk[id]) scene.remove(mk[id]);
      var s = new T.Sprite(new T.SpriteMaterial({ map: markerTex(String(text != null ? text : id), color || '#ff7a1a'), depthTest: false })); s.scale.set(5, 5, 5);
      s.position.set(z.p[0] + ((slot || 0) % 3 - 1) * 5.5, z.p[1] + 12 + Math.floor((slot || 0) / 3) * 5.5, z.p[2]); scene.add(s); mk[id] = s; }
    function markers(list) { Object.keys(mk).forEach(function (k) { scene.remove(mk[k]); }); mk = {}; var cnt = {};
      list.forEach(function (m) { cnt[m.zone] = (cnt[m.zone] || 0); marker(m.id, m.zone, m.color, m.text, cnt[m.zone]++); }); }
    var spd = 1, running = true, last = performance.now(), raf;
    function resize() { var w = W(), h = H(); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    window.addEventListener('resize', resize); resize();
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function loop(now) { raf = requestAnimationFrame(loop); var dt = Math.min(0.05, (now - last) / 1000) * (reduce ? 0.3 : 1) * spd; last = now;
      if (running) { stepFlows(dt); shaft.rotation.y += dt * 6; stages.forEach(function (c) { c.rotation.y += dt * 6; }); motor.rotation.y += dt * 6;
        bimp.rotation.y += dt * 8; turbW.rotation.y += dt * 10; gimp.forEach(function (c) { c.rotation.y += dt * 7; });
        regenGlow.intensity = ((now / 9000) % 2) < 1 ? 0.9 + 0.3 * Math.sin(now / 200) : 0.1;
        loxLevel.scale.y = 0.9 + 0.15 * Math.sin(now / 1500); cond.material.emissiveIntensity = 0.3 + 0.12 * Math.sin(now / 400);
        ringMat.opacity = 0.55 + 0.35 * Math.abs(Math.sin(now / 300)); }
      if (camGoal) { camera.position.lerp(camGoal, 0.06); controls.target.lerp(tgtGoal, 0.08); if (camera.position.distanceTo(camGoal) < 0.4) camGoal = null; }
      controls.update(); renderer.render(scene, camera);
      if (labels.length) { var w = W(), h = H(); labels.forEach(function (L) { if (L.el.style.display === 'none') return; tmpV.copy(L.p).project(camera);
        var vis = tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1; L.el.style.opacity = vis ? '' : '0';
        L.el.style.transform = 'translate(' + ((tmpV.x * 0.5 + 0.5) * w).toFixed(1) + 'px,' + ((-tmpV.y * 0.5 + 0.5) * h).toFixed(1) + 'px) translate(-50%,-130%)'; }); } }
    raf = requestAnimationFrame(loop);
    if (opts.start) fly(opts.start); else { camera.position.set(8, 95, 175); controls.target.set(8, 12, 0); }
    return { ZONES: ZONES, focus: focus, clear: clear, fly: fly, marker: marker, markers: markers, speed: function (k) { spd = k; }, pause: function (p) { running = !p; },
      resize: resize, dispose: function () { cancelAnimationFrame(raf); renderer.dispose(); } };
  }
  root.OX3D = { mount: mount, ZONES: ZONES };
})(window);
