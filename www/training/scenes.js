// Animated SVG plant scenes. Each area is a <g id="a-<focus>"> so the app can highlight and zoom it.
(function () {
  function dots(path, color, n, dur, r) {
    var s = "";
    for (var i = 0; i < n; i++) {
      s += '<circle r="' + (r || 3.5) + '" fill="' + color + '"><animateMotion dur="' + dur + 's" repeatCount="indefinite" begin="-' + (dur * i / n).toFixed(2) + 's" path="' + path + '"/></circle>';
    }
    return '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-opacity=".18" stroke-width="6" stroke-linecap="round"/>' + s;
  }
  function label(x, y, t, anchor) {
    return '<text x="' + x + '" y="' + y + '" class="lbl" text-anchor="' + (anchor || "middle") + '">' + t + "</text>";
  }
  function flame(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')"><path class="flick" d="M0,0 C-8,-10 -4,-22 0,-30 C4,-22 8,-10 0,0Z" fill="url(#gFlame)"/><path class="flick2" d="M0,0 C-4,-6 -2,-13 0,-18 C2,-13 4,-6 0,0Z" fill="#fff59d"/></g>';
  }
  function steam(x, y) {
    var s = "";
    for (var i = 0; i < 4; i++) s += '<circle class="steam" style="animation-delay:-' + i * 0.7 + 's" cx="' + (x + (i % 2 ? 6 : -6)) + '" cy="' + y + '" r="9" fill="#eceff1"/>';
    return s;
  }
  function conveyor(x1, y1, x2, y2) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#455a64" stroke-width="5" stroke-linecap="round"/><line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="belt" stroke="#90a4ae" stroke-width="2"/>';
  }
  function spinner(cx, cy, r, color, dur) {
    return '<g><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#37474f" stroke="' + color + '" stroke-width="3"/><g class="spin" style="animation-duration:' + (dur || 2) + 's;transform-origin:' + cx + "px " + cy + 'px">' +
      [0, 60, 120].map(function (a) { return '<rect x="' + (cx - 2) + '" y="' + (cy - r + 3) + '" width="4" height="' + (2 * r - 6) + '" fill="' + color + '" transform="rotate(' + a + " " + cx + " " + cy + ')"/>'; }).join("") + "</g></g>";
  }
  var DEFS = '<defs>' +
    '<linearGradient id="gFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff6f00"/><stop offset=".6" stop-color="#ffb300"/><stop offset="1" stop-color="#ffee58" stop-opacity=".2"/></linearGradient>' +
    '<linearGradient id="gHot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeb3b"/><stop offset=".5" stop-color="#ff9800"/><stop offset="1" stop-color="#d84315"/></linearGradient>' +
    '<linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#546e7a"/><stop offset=".5" stop-color="#90a4ae"/><stop offset="1" stop-color="#455a64"/></linearGradient>' +
    '<linearGradient id="gBrick" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6d4c41"/><stop offset=".5" stop-color="#8d6e63"/><stop offset="1" stop-color="#5d4037"/></linearGradient>' +
    '<pattern id="pBurden" width="40" height="24" patternUnits="userSpaceOnUse"><rect width="40" height="12" fill="#8d6e63"/><rect y="12" width="40" height="12" fill="#263238"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="0 24" dur="3s" repeatCount="indefinite"/></pattern>' +
    '<pattern id="pPallet" width="24" height="10" patternUnits="userSpaceOnUse"><rect width="22" height="10" fill="#607d8b"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="24 0" dur="1.6s" repeatCount="indefinite"/></pattern>' +
    '<linearGradient id="gBed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#424242"/><stop offset=".45" stop-color="#ff5722"><animate attributeName="offset" values=".15;.75;.15" dur="8s" repeatCount="indefinite"/></stop><stop offset=".55" stop-color="#ffab40"><animate attributeName="offset" values=".25;.85;.25" dur="8s" repeatCount="indefinite"/></stop><stop offset="1" stop-color="#5d4037"/></linearGradient>' +
    '<radialGradient id="gGlow"><stop offset="0" stop-color="#ffeb3b"/><stop offset="1" stop-color="#ff6f00" stop-opacity="0"/></radialGradient>' +
    '</defs>';
  var BG = '<rect width="800" height="450" fill="url(#gSky)"/><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#102027"/><stop offset="1" stop-color="#263238"/></linearGradient><rect y="400" width="800" height="50" fill="#1c262b"/>';

  function coke() {
    var ovens = "";
    for (var i = 0; i < 12; i++) ovens += '<rect class="ovenglow" style="animation-delay:-' + (i * 0.37) + 's" x="' + (232 + i * 22) + '" y="215" width="12" height="120" rx="2" fill="url(#gHot)"/>';
    var asc = "";
    for (var j = 0; j < 12; j++) asc += '<rect x="' + (235 + j * 22) + '" y="178" width="6" height="36" fill="#78909c"/>';
    return DEFS + BG +
      '<g id="a-coal" class="area">' +
      '<path d="M20,400 L70,330 L120,400Z" fill="#212121" stroke="#424242"/>' + label(70, 420, "Coal yard") +
      '<rect x="120" y="320" width="50" height="40" rx="4" fill="url(#gSteel)"/>' + spinner(145, 340, 14, "#ffca28", 1) + label(145, 312, "Crusher") +
      conveyor(170, 350, 200, 160) + dots("M170,350 L200,160", "#212121", 5, 2.5) +
      '<rect x="190" y="140" width="34" height="200" fill="url(#gSteel)"/>' + label(207, 132, "Coal tower") + '</g>' +
      '<g id="a-battery" class="area">' +
      '<rect x="225" y="205" width="272" height="140" fill="url(#gBrick)" stroke="#3e2723"/>' + ovens + asc +
      '<rect x="225" y="170" width="272" height="10" rx="5" fill="#90a4ae"/>' + label(360, 162, "Collecting main") +
      '<rect x="225" y="345" width="272" height="25" fill="#4e342e"/>' + label(360, 362, "Regenerators / heating flues") +
      '<g class="shuttle"><rect x="225" y="378" width="56" height="22" rx="3" fill="#1565c0"/><rect x="281" y="385" width="40" height="6" fill="#90caf9"/>' + label(253, 393, "Pusher") + '</g>' +
      '<g class="shuttle2"><rect x="380" y="186" width="44" height="16" rx="3" fill="#2e7d32"/>' + label(402, 198, "Charge car") + '</g>' +
      label(360, 420, "Coke oven battery") + '</g>' +
      '<g id="a-quench" class="area">' +
      '<rect x="540" y="250" width="60" height="150" fill="#455a64"/><path d="M540,250 L570,215 L600,250Z" fill="#546e7a"/>' + steam(570, 205) + label(570, 420, "Quench tower") +
      '<g class="shuttle3"><rect x="510" y="378" width="70" height="20" rx="3" fill="#bf360c"/><rect x="514" y="372" width="62" height="8" fill="url(#gHot)" class="ovenglow"/></g></g>' +
      '<g id="a-screen" class="area">' +
      '<polygon points="640,330 760,350 760,362 640,342" fill="url(#gSteel)" class="shake"/>' + dots("M645,320 L755,340", "#616161", 6, 2) +
      conveyor(700, 380, 790, 300) + dots("M700,380 L790,300", "#424242", 4, 2) + label(720, 420, "Coke screening → BF") + '</g>' +
      '<g id="a-byproduct" class="area">' +
      dots("M497,175 L620,175 L620,90 L790,90", "#80deea", 8, 4, 3) +
      '<rect x="600" y="100" width="40" height="60" rx="6" fill="#00838f"/>' + label(620, 172, "Cooler", "middle") +
      spinner(680, 90, 16, "#80deea", 0.6) + label(680, 125, "Exhauster") +
      '<rect x="715" y="60" width="26" height="55" fill="#006064"/>' + '<path d="M722,68 l6,10 l-5,0 l6,12" stroke="#fff176" fill="none" stroke-width="2" class="blink"/>' + label(728, 128, "ETP") +
      '<ellipse cx="770" cy="45" rx="22" ry="10" fill="#4dd0e1"/><rect x="748" y="45" width="44" height="40" fill="#26c6da"/>' + label(770, 40, "Gas holder") +
      label(650, 30, "By-product plant (CO gas, tar, NH3, benzol)") + '</g>';
  }

  function sinter() {
    var bins = "";
    var names = ["Ore", "Lime", "Dolo", "Coke", "Return"];
    var cols = ["#8d6e63", "#eeeeee", "#bdbdbd", "#212121", "#6d4c41"];
    for (var i = 0; i < 5; i++) {
      var x = 20 + i * 34;
      bins += '<path d="M' + x + ',60 h28 v45 l-8,15 h-12 l-8,-15Z" fill="url(#gSteel)"/>' + '<text x="' + (x + 14) + '" y="55" class="lbl sm" text-anchor="middle">' + names[i] + '</text>' +
        '<circle r="3" fill="' + cols[i] + '"><animate attributeName="cy" from="122" to="150" dur="0.9s" begin="-' + i * 0.2 + 's" repeatCount="indefinite"/><animate attributeName="cx" values="' + (x + 14) + '" dur="1s" repeatCount="indefinite"/></circle>';
    }
    var wb = "";
    for (var k = 0; k < 10; k++) wb += '<path d="M' + (260 + k * 42) + ',300 l18,40 h6 l18,-40Z" fill="#37474f" stroke="#263238"/><path d="M' + (281 + k * 42) + ',305 v25" stroke="#4fc3f7" stroke-width="3" class="flowdown" marker-end=""/>';
    return DEFS + BG +
      '<g id="a-rm" class="area">' + bins + conveyor(20, 152, 200, 152) + dots("M20,152 L200,152 L230,190", "#8d6e63", 7, 3) + label(100, 175, "Proportioning bins") + '</g>' +
      '<g id="a-mix" class="area">' +
      '<g transform="translate(240,190)"><rect x="-10" y="-25" width="90" height="50" rx="25" fill="url(#gSteel)"/>' +
      '<g class="roll"><rect x="0" y="-25" width="8" height="50" fill="#37474f"/><rect x="25" y="-25" width="8" height="50" fill="#37474f"/><rect x="50" y="-25" width="8" height="50" fill="#37474f"/></g></g>' +
      label(275, 235, "Mixing / nodulising drum") + dots("M320,190 L340,240 L252,262", "#6d4c41", 4, 2) + '</g>' +
      '<g id="a-ignition" class="area">' +
      '<path d="M250,240 h80 v25 h-80Z" fill="#b71c1c"/>' + flame(270, 280, .7) + flame(290, 282, .8) + flame(310, 280, .7) + label(290, 232, "Ignition hood (BF gas)") + '</g>' +
      '<g id="a-strand" class="area">' +
      '<rect x="245" y="270" width="440" height="10" fill="url(#pPallet)"/>' +
      '<rect x="245" y="280" width="440" height="20" fill="url(#gBed)"/>' +
      '<circle cx="245" cy="290" r="18" fill="none" stroke="#78909c" stroke-width="4"/><circle cx="685" cy="290" r="18" fill="none" stroke="#78909c" stroke-width="4"/>' +
      wb + '<path d="M260,345 H690 V380 H720" fill="none" stroke="#546e7a" stroke-width="10"/>' +
      '<rect x="560" y="370" width="50" height="30" fill="#455a64"/>' + label(585, 395, "ESP") + spinner(740, 380, 18, "#4fc3f7", .5) + label(740, 415, "Main fan") +
      label(470, 262, "Sinter strand  →  flame front moves down") + label(470, 360, "Windboxes (down-draft)") + '</g>' +
      '<g id="a-cooler" class="area">' +
      spinner(705, 310, 8, "#ffca28", .8) +
      '<g class="spin" style="animation-duration:12s;transform-origin:735px 175px"><circle cx="735" cy="175" r="50" fill="none" stroke="url(#gHot)" stroke-width="18" stroke-dasharray="20 6"/></g>' +
      '<circle cx="735" cy="175" r="30" fill="#263238"/>' + label(735, 180, "Cooler") +
      dots("M705,300 L700,215", "#ff7043", 3, 1.2) + conveyor(640, 110, 790, 60) + dots("M690,125 L790,60", "#78909c", 4, 2) + label(700, 50, "Sinter to BF  (5-50 mm)") + '</g>';
  }

  function pellet() {
    return DEFS + BG +
      '<g id="a-grind" class="area">' +
      '<g transform="translate(30,160)"><rect width="140" height="60" rx="30" fill="url(#gSteel)"/><g class="roll"><rect x="20" width="10" height="60" fill="#37474f"/><rect x="60" width="10" height="60" fill="#37474f"/><rect x="100" width="10" height="60" fill="#37474f"/></g></g>' +
      label(100, 245, "Ball mill (grinding)") + dots("M170,190 L215,190 L215,120 L240,120", "#8d6e63", 5, 2) + '</g>' +
      '<g id="a-balling" class="area">' +
      '<g transform="translate(300,140) rotate(-20) scale(1,.55)"><circle r="60" fill="#455a64" stroke="#90a4ae" stroke-width="5"/>' +
      '<g class="spin" style="animation-duration:3s;transform-origin:0 0">' +
      [0, 40, 80, 120, 160, 200, 240, 280, 320].map(function (a, i) { return '<circle cx="' + (Math.cos(a / 57.3) * (25 + (i % 3) * 10)).toFixed(1) + '" cy="' + (Math.sin(a / 57.3) * (25 + (i % 3) * 10)).toFixed(1) + '" r="' + (5 + i % 3) + '" fill="#a1887f"/>'; }).join("") +
      '</g></g>' + label(300, 205, "Balling disc (8-16 mm)") + dots("M350,160 L380,250 L400,250", "#a1887f", 4, 1.5) + '</g>' +
      '<g id="a-grate" class="area">' +
      '<rect x="395" y="230" width="200" height="30" fill="#37474f"/>' +
      '<rect x="395" y="230" width="50" height="14" fill="#ffcc80"/><rect x="445" y="230" width="50" height="14" fill="#ffa726"/><rect x="495" y="230" width="50" height="14" fill="#fb8c00"/><rect x="545" y="230" width="50" height="14" fill="#e65100"/>' +
      '<rect x="395" y="244" width="200" height="8" fill="url(#pPallet)"/>' +
      label(420, 222, "UDD") + label(470, 222, "DDD") + label(520, 222, "TPH") + label(570, 222, "PH") + label(495, 280, "Travelling grate (drying & preheat)") + '</g>' +
      '<g id="a-kiln" class="area">' +
      '<g transform="translate(600,250) rotate(12)"><rect width="180" height="44" rx="10" fill="url(#gHot)"/>' +
      '<g class="roll"><rect x="20" width="6" height="44" fill="#bf360c" opacity=".6"/><rect x="70" width="6" height="44" fill="#bf360c" opacity=".6"/><rect x="120" width="6" height="44" fill="#bf360c" opacity=".6"/></g>' +
      '<rect x="40" y="-4" width="12" height="52" fill="#455a64"/><rect x="130" y="-4" width="12" height="52" fill="#455a64"/></g>' +
      '<g transform="translate(775,310) rotate(-78)">' + flame(0, 0, 1.4).replace('<g transform="translate(0,0) scale(1.4)">', '<g transform="scale(1.4)">') + '</g>' +
      label(690, 345, "Rotary kiln 1,250-1,320 °C") + '</g>' +
      '<g id="a-pcooler" class="area">' +
      '<g class="spin" style="animation-duration:10s;transform-origin:700px 120px"><circle cx="700" cy="120" r="48" fill="none" stroke="url(#gHot)" stroke-width="16" stroke-dasharray="14 5"/></g>' +
      '<circle cx="700" cy="120" r="30" fill="#263238"/>' + label(700, 125, "Annular cooler") +
      conveyor(560, 60, 660, 100) + dots("M660,100 L560,60 L450,60", "#90a4ae", 5, 2.5, 4) + label(500, 50, "Fired pellets to BF") + '</g>';
  }

  function bf() {
    var tuy = "";
    [[300, 300], [330, 312], [380, 316], [430, 312], [460, 300]].forEach(function (p) { tuy += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="url(#gGlow)" class="pulse"/>'; });
    return DEFS + BG +
      '<g id="a-stockhouse" class="area">' +
      [0, 1, 2, 3].map(function (i) { var x = 20 + i * 36; return '<path d="M' + x + ',300 h30 v50 l-8,14 h-14 l-8,-14Z" fill="url(#gSteel)"/>'; }).join("") +
      label(80, 290, "Stock house bins") + conveyor(40, 380, 330, 60) + dots("M40,380 L330,60", "#8d6e63", 9, 5) + label(150, 400, "Charging conveyor / skip") + '</g>' +
      '<g id="a-top" class="area">' +
      '<rect x="345" y="40" width="70" height="40" fill="url(#gSteel)"/>' +
      '<g class="swing" style="transform-origin:380px 85px"><rect x="376" y="85" width="8" height="34" fill="#ffca28"/></g>' + label(380, 32, "Bell-less top") + '</g>' +
      '<g id="a-body" class="area">' +
      '<clipPath id="cBF"><path d="M340,95 L420,95 L455,230 L470,260 L455,300 L305,300 L290,260 L305,230Z"/></clipPath>' +
      '<rect x="285" y="90" width="190" height="215" fill="url(#pBurden)" clip-path="url(#cBF)"/>' +
      '<path d="M340,95 L420,95 L455,230 L470,260 L455,300 L305,300 L290,260 L305,230Z" fill="none" stroke="#b0bec5" stroke-width="6"/>' +
      [330, 380, 430].map(function (x, i) { return '<path d="M' + x + ',280 v-160" stroke="#80deea" stroke-width="2" stroke-dasharray="6 10" class="flowup" style="animation-delay:-' + i * .3 + 's"/>'; }).join("") +
      label(530, 170, "Burden descends ↓   Gas rises ↑", "start") + '</g>' +
      '<g id="a-tuyere" class="area">' + '<path d="M285,300 Q380,345 475,300" fill="none" stroke="#e53935" stroke-width="10"/>' + tuy + label(560, 315, "Tuyeres + PCI + O2", "start") + '</g>' +
      '<g id="a-stoves" class="area">' +
      [600, 660, 720].map(function (x, i) { return '<path d="M' + x + ',390 V180 a25,25 0 0 1 50,0 V390Z" fill="url(#gBrick)" stroke="#3e2723"/><circle cx="' + (x + 25) + '" cy="180" r="12" fill="url(#gGlow)" class="pulse" style="animation-delay:-' + i * .5 + 's"/>'; }).join("") +
      dots("M700,250 L560,250 L520,330 L475,315", "#ff5252", 7, 2.4, 4) + label(685, 405, "Hot blast stoves") + '</g>' +
      '<g id="a-casthouse" class="area">' +
      '<path d="M305,300 L305,350 L250,365" fill="none" stroke="#ff9800" stroke-width="6" class="pour"/>' +
      '<path d="M250,365 H170" stroke="#ff6d00" stroke-width="8" class="pour"/>' +
      '<path d="M140,370 h50 l-6,30 h-38Z" fill="#424242" stroke="#757575"/><rect x="146" y="372" width="38" height="6" fill="url(#gHot)" class="ovenglow"/>' +
      label(220, 345, "Taphole → runner → ladle") + '</g>' +
      '<g id="a-gcp" class="area">' +
      dots("M400,40 L400,10 L520,10 L520,70", "#b0bec5", 6, 3) +
      '<path d="M500,70 h40 v50 l-20,25 l-20,-25Z" fill="#607d8b"/>' + label(520, 160, "Dust catcher") +
      '<rect x="560" y="60" width="28" height="80" rx="10" fill="#546e7a"/>' + label(574, 55, "Scrubber / GCP") + dots("M540,95 L560,95 M588,95 L790,95", "#b0bec5", 5, 3) + '</g>' +
      '<g id="a-sgp" class="area">' +
      '<path d="M305,320 L230,330" stroke="#ffab40" stroke-width="5"/>' +
      '<rect x="190" y="315" width="40" height="25" fill="#0277bd"/>' + steam(210, 305) + label(210, 300, "Slag granulation") + '</g>';
  }

  function safety() {
    function tile(id, x, y, title, inner) {
      return '<g id="a-' + id + '" class="area"><rect x="' + x + '" y="' + y + '" width="180" height="190" rx="14" fill="#37474f" stroke="#546e7a"/>' + inner + label(x + 90, y + 178, title) + "</g>";
    }
    return DEFS + '<rect width="800" height="450" fill="#1c262b"/>' +
      tile("rules", 15, 20, "Life-saving rules", '<path d="M105,50 l50,20 v40 c0,35 -25,55 -50,65 c-25,-10 -50,-30 -50,-65 v-40Z" fill="#2e7d32" class="pulse"/><path d="M82,110 l15,15 l30,-32" stroke="#fff" stroke-width="8" fill="none"/>') +
      tile("gas", 210, 20, "Gas safety (CO)", '<rect x="270" y="60" width="60" height="90" rx="10" fill="#fdd835"/><rect x="278" y="70" width="44" height="26" fill="#263238"/><text x="300" y="89" class="lbl" text-anchor="middle" fill="#ff5252"><tspan class="blink">CO 35</tspan></text>' +
        [0, 1, 2].map(function (i) { return '<circle cx="300" cy="120" r="20" fill="none" stroke="#ff5252" stroke-width="3" class="ring" style="animation-delay:-' + i * .6 + 's"/>'; }).join("")) +
      tile("ppe", 405, 20, "PPE", '<path d="M450,120 a45,45 0 0 1 90,0 h10 v12 h-110 v-12Z" fill="#fbc02d"/><rect x="490" y="70" width="10" height="45" fill="#f9a825"/><rect x="455" y="140" width="80" height="18" rx="6" fill="#90caf9" opacity=".7"/>') +
      tile("confined", 600, 20, "Confined space", '<path d="M640,60 L690,60 L715,150 M690,60 L665,150 M690,60 L690,150" stroke="#b0bec5" stroke-width="5" fill="none"/><ellipse cx="690" cy="155" rx="35" ry="8" fill="#000"/><line x1="690" y1="62" x2="690" y2="150" stroke="#ffca28" stroke-width="2" class="lower"/>') +
      tile("hazmap", 15, 230, "Hazard map", '<path d="M105,260 l55,100 h-110Z" fill="#ffca28" class="pulse"/><text x="105" y="345" text-anchor="middle" font-size="50" font-weight="bold" fill="#263238">!</text>') +
      tile("height", 210, 230, "Height & hot work", '<rect x="260" y="255" width="8" height="120" fill="#90a4ae"/><rect x="330" y="255" width="8" height="120" fill="#90a4ae"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="260" y="' + (270 + i * 22) + '" width="78" height="5" fill="#90a4ae"/>'; }).join("") + flame(300, 375, 1)) +
      tile("molten", 405, 230, "Molten metal & conveyors", '<g class="tilt" style="transform-origin:470px 290px"><path d="M440,265 h60 l-8,45 h-44Z" fill="#424242"/></g><path d="M500,285 q15,10 10,60" stroke="#ff6d00" stroke-width="7" fill="none" class="pour"/>') +
      tile("fire", 600, 230, "Fire & emergency", flame(660, 360, 2.2) + '<rect x="715" y="270" width="26" height="80" rx="8" fill="#d32f2f"/><rect x="722" y="258" width="12" height="14" fill="#212121"/>');
  }

  window.SCENES = { coke: coke, sinter: sinter, pellet: pellet, bf: bf, safety: safety };
})();
