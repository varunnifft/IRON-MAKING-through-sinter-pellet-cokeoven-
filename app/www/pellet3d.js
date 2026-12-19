/* Iron Making · shared 3D grate-kiln pellet plant (used by pellet-how, pellet-critical, pellet-improve).
   PP3D.mount(canvas, labelsEl, opts) -> { ZONES, focus(zone,color,label), clear(), marker(id,zone,color,text), markers(list), setStep(i), speed(k), dispose() } */
(function (root) {
  'use strict';
  var ZONES = {
    yard:    { n: 'Concentrate yard',          p: [-112, 4, 0],   cam: [-92, 34, 52] },
    grind:   { n: 'Grinding (ball mill)',      p: [-88, 5, 0],    cam: [-70, 30, 42] },
    filter:  { n: 'Thickener and filter',      p: [-70, 5, -14],  cam: [-52, 30, 26] },
    mix:     { n: 'Additives and mixer',       p: [-52, 6, 2],    cam: [-34, 28, 38] },
    balling: { n: 'Balling discs',             p: [-30, 8, 0],    cam: [-14, 30, 40] },
    screen:  { n: 'Roller screen',             p: [-14, 7, 0],    cam: [-2, 26, 30] },
    grate:   { n: 'Travelling grate',          p: [12, 7, 0],     cam: [16, 36, 48] },
    kiln:    { n: 'Rotary kiln',               p: [54, 9, 0],     cam: [52, 34, 52] },
    burner:  { n: 'Kiln burner',               p: [78, 7, 0],     cam: [70, 20, 30] },
    cooler:  { n: 'Annular cooler',            p: [92, 4, 0],     cam: [96, 34, 40] },
    fans:    { n: 'Process fans and ESP',      p: [12, 8, -26],   cam: [20, 34, 12] },
    product: { n: 'Product screen and yard',   p: [116, 4, 0],    cam: [108, 30, 40] }
  };
  function mount(canvas, labelsEl, opts) {
    opts = opts || {};
    var T = THREE, W = function () { return canvas.clientWidth || 300; }, H = function () { return canvas.clientHeight || 300; };
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    var scene = new T.Scene(); scene.background = new T.Color(0x0b1219); scene.fog = new T.Fog(0x0b1219, 220, 520);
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

    /* ---- 1. concentrate yard and reclaimer ---- */
    var pile = new T.Mesh(new T.ConeGeometry(9, 8, 28), M(0x3a2a22, { roughness: 1 })); pile.scale.set(1.6, 1, 1); pile.position.set(-112, 4, 0); scene.add(pile);
    box(2, 6, 2, mat.yellow, -100, 3, 6); belt([[-100, 0.8, 0], [-94, 0.8, 0]], 1.2);
    /* ---- 2. grinding ---- */
    var mill = cyl(3.2, 3.2, 9, M(0x5f7d8e, { metalness: 0.4, roughness: 0.5 }), -88, 4.4, 0, scene, 28); mill.rotation.order = 'ZYX'; mill.rotation.z = Math.PI / 2;
    box(10, 1.2, 8, mat.concrete, -88, 0.6, 0); cyl(1.6, 0.8, 5, mat.steel, -80, 6, -4);
    /* ---- 3. thickener and filter ---- */
    cyl(7, 7, 3, M(0x3d5566), -70, 1.5, -16, scene, 40); var rake = box(13, 0.3, 0.3, mat.steel, -70, 3.3, -16);
    var filt = new T.Group(); filt.position.set(-70, 4, 2); scene.add(filt); box(8, 5, 6, mat.blue, 0, 0, 0, filt);
    for (var di = 0; di < 5; di++) cyl(2.6, 2.6, 0.25, mat.steel, -3 + di * 1.5, 0.3, 0, filt, 20).rotation.z = Math.PI / 2;
    /* ---- 4. additive bins and mixer ---- */
    [['Bentonite', 0xd8d2c2], ['Limestone', 0xb9b5aa], ['Dolomite', 0xc7b08a], ['Coke breeze', 0x262628]].forEach(function (b, i) {
      var x = -60 + i * 4; cyl(1.6, 1.6, 6, M(b[1]), x, 10, -9, scene, 18); cyl(1.6, 0.4, 2, mat.steel, x, 6, -9, scene, 18); });
    var mixer = cyl(2.2, 2.2, 8, M(0x6c7a84, { metalness: 0.4 }), -50, 4, 2, scene, 22); mixer.rotation.order = 'ZYX'; mixer.rotation.z = Math.PI / 2;
    /* ---- 5. balling discs ---- */
    var discs = []; [-8, 0, 8].forEach(function (z) { var g = new T.Group(); g.position.set(-30, 7, z); g.rotation.x = -0.85; scene.add(g);
      var d = cyl(3.4, 3.4, 0.6, M(0x7a8a95, { metalness: 0.45 }), 0, 0, 0, g, 36); var rim = cyl(3.6, 3.6, 1.4, mat.dark, 0, 0.5, 0, g, 36); rim.material = M(0x39434c, { side: T.DoubleSide });
      cyl(0.6, 0.6, 7, mat.steel, -30, 3.5, z); discs.push(g); });
    box(6, 9, 4, mat.concrete, -38, 4.5, -10);
    /* ---- 6. roller screen ---- */
    var rollers = new T.Group(); rollers.position.set(-14, 6, 0); scene.add(rollers);
    for (var ri = 0; ri < 14; ri++) { var rr = cyl(0.25, 0.25, 7, mat.steel, -6 + ri * 0.9, -ri * 0.12, 0, rollers, 10); rr.rotation.x = Math.PI / 2; }
    /* ---- 7. travelling grate with four hoods ---- */
    var GX0 = -4, GX1 = 30, GY = 6; box(GX1 - GX0 + 2, 1, 7, mat.dark, (GX0 + GX1) / 2, GY - 0.6, 0);
    var hoods = [['UDD', 0x355c7d, -4, 4], ['DDD', 0x6c5b7b, 4, 12], ['TPH', 0xc06c84, 12, 21], ['PH', 0xf67280, 21, 30]];
    var hoodMesh = hoods.map(function (h) { var m = box(h[3] - h[2] - 0.4, 3.4, 7.6, M(h[1], { transparent: true, opacity: 0.55 }), (h[2] + h[3]) / 2, GY + 2.3, 0); return m; });
    for (var wb = 0; wb < 8; wb++) box(1.2, 5, 1.2, mat.steel, GX0 + wb * 4.8, 2.5, 4.4), box(1.2, 5, 1.2, mat.steel, GX0 + wb * 4.8, 2.5, -4.4);
    /* ---- 8. rotary kiln ---- */
    var KX0 = 34, KX1 = 76, KY0 = 9.5, KY1 = 7.2, KR = 2.8;
    var kiln = new T.Group(); scene.add(kiln); kiln.position.set((KX0 + KX1) / 2, (KY0 + KY1) / 2, 0);
    var kAng = Math.atan2(KY0 - KY1, KX1 - KX0); kiln.rotation.z = -kAng;
    var shell = cyl(KR, KR, KX1 - KX0, M(0x7c5b48, { metalness: 0.35, roughness: 0.6 }), 0, 0, 0, kiln, 32); shell.rotation.order = 'ZYX'; shell.rotation.z = Math.PI / 2;
    var stripes = []; for (var si = 0; si < 6; si++) { var s = cyl(KR + 0.05, KR + 0.05, 0.6, M(0x3b2a20), -18 + si * 7.2, 0, 0, kiln, 32); s.rotation.order = 'ZYX'; s.rotation.z = Math.PI / 2; stripes.push(s); }
    [40, 55, 70].forEach(function (x) { box(3, KY1 + (KY0 - KY1) * (1 - (x - KX0) / (KX1 - KX0)) - 2.6, 5, mat.concrete, x, (KY1 + (KY0 - KY1) * (1 - (x - KX0) / (KX1 - KX0)) - 2.6) / 2, 0); });
    box(4, 9, 9, mat.dark, KX1 + 2.5, 4.5, 0); // firing hood
    var flame = new T.Mesh(new T.ConeGeometry(1.4, 9, 18, 1, true), new T.MeshBasicMaterial({ color: 0xffa640, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, side: T.DoubleSide }));
    flame.rotation.z = Math.PI / 2; flame.position.set(KX1 - 3.5, KY1, 0); scene.add(flame);
    var burnerPipe = cyl(0.4, 0.4, 8, mat.steel, KX1 + 5, KY1, 0); burnerPipe.rotation.z = Math.PI / 2;
    var glow = new T.PointLight(0xff8a2a, 1.6, 40); glow.position.set(KX1 - 4, KY1, 0); scene.add(glow);
    /* ---- 9. annular cooler ---- */
    var cooler = new T.Group(); cooler.position.set(92, 3, 0); scene.add(cooler);
    var ring = new T.Mesh(new T.TorusGeometry(9, 2.2, 14, 48), M(0x4e5a63, { metalness: 0.4 })); ring.rotation.x = Math.PI / 2; cooler.add(ring);
    var segs = []; for (var ci = 0; ci < 24; ci++) { var a = ci / 24 * Math.PI * 2, sm = box(2, 1.2, 3.6, M(heat(1 - ci / 24)), Math.cos(a) * 9, 1.4, Math.sin(a) * 9, cooler); sm.rotation.y = -a; segs.push(sm); }
    cyl(2, 2, 6, mat.steel, 92, 3, 0);
    /* ---- 10. process fans, ESP, stack, recuperation ducts ---- */
    box(12, 8, 8, M(0x55636e), 12, 4, -26); cyl(1.8, 2.4, 40, M(0x6b7177), 26, 20, -28, scene, 18);
    [[2, -26], [8, -26]].forEach(function (p) { cyl(2.4, 2.4, 2, mat.green, p[0], 2.4, p[1] + 7, scene, 24).rotation.x = Math.PI / 2; });
    var ductM = M(0x6d7c86, { metalness: 0.5, roughness: 0.5 });
    pipe([[92, 6, -9], [92, 16, -9], [40, 16, -9], [26, 16, -4], [26, 10, -3]], 1.1, ductM);      // cooler zone 1 air -> kiln / PH
    pipe([[88, 6, -8], [88, 20, -14], [16, 20, -14], [16, 10, -4]], 0.9, ductM);                       // cooler zone 2 air -> TPH
    pipe([[8, 3, -4], [8, 3, -18], [10, 3, -22]], 0.8, ductM);                                   // windbox -> fans
    /* ---- 11. product ---- */
    var prodPile = new T.Mesh(new T.ConeGeometry(8, 7, 28), M(0x5a3a2e, { roughness: 1 })); prodPile.scale.set(1.5, 1, 1); prodPile.position.set(122, 3.5, 0); scene.add(prodPile);
    box(4, 5, 5, mat.steel, 108, 2.5, 0);

    /* ---- material flows ---- */
    var CONC = function () { return 0x3b2b24; }, WET = function () { return 0x4a3b33; };
    flow([[-100, 1.1, 0], [-94, 1.1, 0], [-92, 4.6, 0], [-84, 4.6, 0]], 30, 0.35, CONC, 6, 0.6);
    flow([[-80, 2, -4], [-74, 2, -12], [-72, 3, -14]], 18, 0.3, CONC, 5, 0.3);
    belt([[-66, 1.4, 2], [-56, 1.4, 2]], 1.2); flow([[-66, 1.7, 2], [-55, 1.7, 2]], 26, 0.35, WET, 5, 0.5);
    belt([[-45, 1.4, 2], [-38, 9, 0]], 1.2); flow([[-45, 1.7, 2], [-38, 9.3, 0], [-31, 9.3, 0]], 28, 0.35, WET, 5, 0.4);
    var GB = function () { return 0x2f2a28; };
    belt([[-26, 3, 0], [-20, 6.5, 0]], 1.4); flow([[-26, 3.6, 0], [-20, 7, 0], [-8, 6.6, 0], [-4, 6.6, 0]], 46, 0.45, GB, 5, 1.6);
    var bedCol = function (u) { return heat(Math.pow(u, 1.6) * 0.92); }; bedCol.dyn = true;
    flow([[-3.5, 6.6, 0], [30, 6.6, 0], [33, 8.4, 0]], 160, 0.5, bedCol, 3, 5.6);
    var kCol = function () { return heat(0.95); };
    var kPath = []; for (var kk = 0; kk <= 10; kk++) { var x = KX0 + (KX1 - KX0) * kk / 10; kPath.push([x, KY0 + (KY1 - KY0) * kk / 10 - KR + 0.9, 0]); }
    var kf = flow(kPath, 70, 0.5, function (u) { return heat(0.75 + 0.25 * u); }, 3, 1.6); kf.colorFn.dyn = true;
    var cPath = []; for (var ca = 0; ca <= 36; ca++) { var an = Math.PI * 1.1 + ca / 36 * Math.PI * 1.7; cPath.push([92 + Math.cos(an) * 9, 4.9, Math.sin(an) * 9]); }
    var cc = function (u) { return heat(0.9 - 0.9 * u); }; cc.dyn = true; flow(cPath, 90, 0.5, cc, 3, 1.4);
    belt([[100, 1.4, 0], [116, 5, 0]], 1.2); flow([[100, 1.7, 0], [116, 5.3, 0]], 24, 0.4, function () { return 0x6b4434; }, 4, 0.4);

    /* ---- labels, highlight and markers ---- */
    var labels = [];
    function label(text, pos, cls) { if (!labelsEl) return null; var el = document.createElement('div'); el.className = 'p3l' + (cls ? ' ' + cls : ''); el.textContent = text; labelsEl.appendChild(el);
      var L = { el: el, p: V(pos) }; labels.push(L); return L; }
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
    function clear() { hi.visible = false; beacon.visible = false; if (hiLabel) hiLabel.el.style.display = 'none'; camGoal = V([0, 120, 190]); tgtGoal = V([0, 4, 0]); }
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
      if (running) { stepFlows(dt); mill.rotation.y += dt * 1.2; mixer.rotation.y += dt * 2; rake.rotation.y += dt * 0.3; discs.forEach(function (d) { d.children[0].rotation.y += dt * 1.6; });
        shell.rotation.y += dt * 0.6; stripes.forEach(function (s) { s.rotation.y += dt * 0.6; }); cooler.rotation.y += dt * 0.12;
        flame.scale.set(1 + Math.sin(now / 90) * 0.08, 1 + Math.sin(now / 70) * 0.1, 1); glow.intensity = 1.5 + Math.sin(now / 80) * 0.25;
        ringMat.opacity = 0.55 + 0.35 * Math.abs(Math.sin(now / 300)); }
      if (camGoal) { camera.position.lerp(camGoal, 0.06); controls.target.lerp(tgtGoal, 0.08); if (camera.position.distanceTo(camGoal) < 0.4) camGoal = null; }
      controls.update(); renderer.render(scene, camera);
      if (labels.length) { var w = W(), h = H(); labels.forEach(function (L) { if (L.el.style.display === 'none') return; tmpV.copy(L.p).project(camera);
        var vis = tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1; L.el.style.opacity = vis ? '' : '0';
        L.el.style.transform = 'translate(' + ((tmpV.x * 0.5 + 0.5) * w).toFixed(1) + 'px,' + ((-tmpV.y * 0.5 + 0.5) * h).toFixed(1) + 'px) translate(-50%,-130%)'; }); } }
    raf = requestAnimationFrame(loop);
    if (opts.start) fly(opts.start); else { camera.position.set(10, 110, 170); }
    return { ZONES: ZONES, focus: focus, clear: clear, fly: fly, marker: marker, markers: markers, speed: function (k) { spd = k; }, pause: function (p) { running = !p; },
      hoods: hoodMesh, resize: resize, dispose: function () { cancelAnimationFrame(raf); renderer.dispose(); } };
  }
  root.PP3D = { mount: mount, ZONES: ZONES };
})(window);
