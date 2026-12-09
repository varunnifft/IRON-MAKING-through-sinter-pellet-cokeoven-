// Animated "how it works" flow for each equipment type.
// stages: [[icon, label, explanation], ...]. Draws a snake layout (3 per row) with moving material
// between stages; the active stage glows and the matching step in the list is highlighted.
(function () {
  var C = { m: "#ff9800", hot: "url(#fHot)", st: "#90a4ae", w: "#4fc3f7", g: "#b0bec5", d: "#37474f" };
  function ic(t) {
    switch (t) {
      case "bin": return '<path d="M-22,-24h44v22l-12,16h-20l-12,-16z" fill="#78909c"/><circle r="3" fill="#8d6e63"><animate attributeName="cy" from="16" to="30" dur=".8s" repeatCount="indefinite"/></circle>';
      case "conveyor": return '<line x1="-28" y1="8" x2="28" y2="-8" stroke="#455a64" stroke-width="6" stroke-linecap="round"/><line x1="-28" y1="8" x2="28" y2="-8" stroke="#b0bec5" stroke-width="2" stroke-dasharray="5 5" class="fbelt"/><circle cx="-28" cy="8" r="5" fill="#263238"/><circle cx="28" cy="-8" r="5" fill="#263238"/>';
      case "drum": case "mill": case "dryer": return '<rect x="-28" y="-14" width="56" height="28" rx="14" fill="#78909c"/><g class="froll"><rect x="-20" y="-14" width="5" height="28" fill="#455a64"/><rect x="0" y="-14" width="5" height="28" fill="#455a64"/></g>';
      case "kiln": return '<g transform="rotate(-10)"><rect x="-32" y="-12" width="64" height="24" rx="8" fill="url(#fHot)"/><g class="froll"><rect x="-24" y="-12" width="4" height="24" fill="#bf360c"/><rect x="-4" y="-12" width="4" height="24" fill="#bf360c"/></g></g>';
      case "burner": case "flame": return '<rect x="-18" y="8" width="36" height="10" fill="#546e7a"/><path class="fflick" d="M0,8 C-12,-4 -6,-20 0,-28 C6,-20 12,-4 0,8Z" fill="url(#fHot)"/>';
      case "furnace": return '<path d="M-12,-28h24l10,34l-4,14h-36l-4,-14z" fill="#8d6e63" stroke="#b0bec5" stroke-width="2"/><rect x="-14" y="10" width="28" height="8" fill="url(#fHot)" class="fglow"/>';
      case "stove": case "checker": return '<path d="M-14,26v-38a14,14 0 0 1 28,0v38z" fill="#8d6e63"/><circle cy="-12" r="7" fill="#ffca28" class="fglow"/>';
      case "fan": case "exhauster": return '<circle r="20" fill="#37474f" stroke="#80deea" stroke-width="3"/><g class="fspin"><rect x="-2" y="-17" width="4" height="34" fill="#80deea"/><rect x="-17" y="-2" width="34" height="4" fill="#80deea"/></g>';
      case "filter": case "esp": return '<rect x="-20" y="-24" width="40" height="40" fill="#546e7a"/>' + [-12, -4, 4, 12].map(function (x) { return '<line x1="' + x + '" y1="-20" x2="' + x + '" y2="12" stroke="#cfd8dc" stroke-width="2"/>'; }).join("") + '<path d="M-20,16l20,12l20,-12z" fill="#455a64"/>';
      case "tank": return '<rect x="-20" y="-24" width="40" height="46" rx="8" fill="#0277bd"/><rect x="-20" y="0" width="40" height="22" rx="6" fill="#4fc3f7" class="fwave"/>';
      case "water": case "spray": return '<rect x="-24" y="-24" width="48" height="8" fill="#0277bd"/>' + [-14, -4, 6, 16].map(function (x, i) { return '<circle cx="' + x + '" r="2.5" fill="#4fc3f7"><animate attributeName="cy" from="-14" to="24" dur=".7s" begin="-' + i * .17 + 's" repeatCount="indefinite"/></circle>'; }).join("");
      case "pump": return '<circle r="16" fill="#1565c0"/><g class="fspin"><path d="M0,-12 L4,0 L0,12 L-4,0Z" fill="#90caf9"/></g><rect x="14" y="-5" width="16" height="10" fill="#1565c0"/>';
      case "screen": return '<polygon points="-28,-6 28,6 28,14 -28,2" fill="#78909c" class="fshake"/><circle cx="-8" cy="20" r="2" fill="#8d6e63"/><circle cx="4" cy="22" r="2" fill="#8d6e63"/>';
      case "cooler": return '<g class="fspin" style="animation-duration:8s"><circle r="22" fill="none" stroke="url(#fHot)" stroke-width="10" stroke-dasharray="10 4"/></g><circle r="12" fill="#263238"/>';
      case "ladle": case "pot": return '<path d="M-20,-14h40l-6,32h-28z" fill="#424242" stroke="#757575" stroke-width="2"/><rect x="-18" y="-12" width="36" height="7" fill="url(#fHot)" class="fglow"/>';
      case "slag": case "runner": return '<path d="M-30,-10 Q0,-2 30,10" stroke="#ff6d00" stroke-width="8" fill="none" stroke-dasharray="8 5" class="fpour"/>';
      case "granule": case "product": return [[-10, 6], [0, 2], [10, 7], [-4, 14], [6, 15], [-14, 15], [14, 16]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#cfd8dc"/>'; }).join("") + '<path d="M-24,20h48" stroke="#78909c" stroke-width="3"/>';
      case "gas": case "pipe": return '<path d="M-30,0h60" stroke="#78909c" stroke-width="10"/>' + [0, 1, 2].map(function (i) { return '<circle r="3" fill="#80deea"><animate attributeName="cx" from="-26" to="26" dur="1s" begin="-' + i * .33 + 's" repeatCount="indefinite"/></circle>'; }).join("");
      case "stack": case "chimney": return '<rect x="-7" y="-26" width="14" height="48" fill="#607d8b"/><circle cy="-30" r="6" fill="#cfd8dc" class="fsteam"/>';
      case "steam": return '<circle cy="10" r="8" fill="#eceff1" class="fsteam"/><circle cx="8" cy="4" r="7" fill="#eceff1" class="fsteam" style="animation-delay:-.6s"/>';
      case "oven": return '<rect x="-26" y="-20" width="52" height="40" fill="#6d4c41"/>' + [-18, -8, 2, 12].map(function (x) { return '<rect x="' + x + '" y="-16" width="6" height="32" fill="url(#fHot)" class="fglow"/>'; }).join("");
      case "car": return '<rect x="-24" y="-6" width="48" height="16" rx="3" fill="#1565c0"/><circle cx="-14" cy="12" r="4" fill="#263238"/><circle cx="14" cy="12" r="4" fill="#263238"/>';
      case "disc": return '<g transform="scale(1,.6)"><circle r="24" fill="#455a64" stroke="#90a4ae" stroke-width="3"/><g class="fspin">' + [0, 72, 144, 216, 288].map(function (a) { return '<circle cx="' + (14 * Math.cos(a / 57.3)).toFixed(1) + '" cy="' + (14 * Math.sin(a / 57.3)).toFixed(1) + '" r="5" fill="#a1887f"/>'; }).join("") + "</g></g>";
      case "grate": return '<rect x="-30" y="-4" width="60" height="12" fill="url(#fHot)"/><rect x="-30" y="8" width="60" height="5" fill="#607d8b" stroke-dasharray="4 3" class="fbelt" stroke="#90a4ae"/>';
      case "strand": return '<rect x="-30" y="-8" width="60" height="12" fill="url(#fBed)"/><rect x="-30" y="4" width="60" height="5" fill="#607d8b"/>' + [-20, 0, 20].map(function (x) { return '<path d="M' + x + ',12 v10" stroke="#4fc3f7" stroke-width="2" stroke-dasharray="3 3" class="fbelt"/>'; }).join("");
      case "crusher": return '<rect x="-22" y="-20" width="44" height="34" fill="#546e7a"/><g class="fspin"><circle r="10" fill="#ffca28"/><rect x="-2" y="-10" width="4" height="20" fill="#455a64"/></g>';
      case "top": return '<rect x="-18" y="-24" width="36" height="20" fill="#78909c"/><g class="fswing"><rect x="-3" y="-4" width="6" height="24" fill="#ffca28"/></g>';
      case "tuyere": case "lance": return '<rect x="-30" y="-5" width="36" height="10" fill="#e53935"/><path class="fflick" d="M6,0 C14,-8 24,-6 30,0 C24,6 14,8 6,0Z" fill="url(#fHot)"/>';
      case "control": return '<rect x="-24" y="-18" width="48" height="30" rx="4" fill="#263238" stroke="#80deea"/><polyline points="-18,6 -8,-2 0,2 8,-8 18,-4" fill="none" stroke="#69f0ae" stroke-width="2" class="fblink"/>';
      case "valve": return '<path d="M-26,0h52" stroke="#78909c" stroke-width="8"/><path d="M-10,-10l20,20m0,-20l-20,20" stroke="#ffca28" stroke-width="4"/><rect x="-3" y="-22" width="6" height="12" fill="#ffca28"/>';
      case "truck": return '<rect x="-26" y="-12" width="34" height="20" fill="#f9a825"/><rect x="8" y="-6" width="16" height="14" fill="#fbc02d"/><circle cx="-16" cy="10" r="5" fill="#263238"/><circle cx="14" cy="10" r="5" fill="#263238"/>';
      case "magnet": return '<path d="M-16,-18v18a16,16 0 0 0 32,0v-18h-9v18a7,7 0 0 1 -14,0v-18z" fill="#e53935"/>';
      default: return '<rect x="-22" y="-18" width="44" height="36" rx="6" fill="#546e7a"/>';
    }
  }
  window.flowSVG = function (stages, uid) {
    var per = 3, bw = 120, bh = 118, n = stages.length, rows = Math.ceil(n / per), W = per * bw, H = rows * bh + 10;
    function pos(i) { var r = Math.floor(i / per), c = i % per; if (r % 2) c = per - 1 - c; return [c * bw + bw / 2, r * bh + 50]; }
    var path = stages.map(function (s, i) { var p = pos(i); return (i ? "L" : "M") + p[0] + "," + p[1]; }).join(" ");
    var dots = ""; for (var k = 0; k < 6; k++) dots += '<circle r="4" fill="#ff9800"><animateMotion dur="' + (n * 1.2) + 's" begin="-' + (k * n * 0.2).toFixed(1) + 's" repeatCount="indefinite" path="' + path + '"/></circle>';
    var nodes = stages.map(function (s, i) {
      var p = pos(i);
      return '<g class="fnode" data-i="' + i + '" transform="translate(' + p[0] + "," + p[1] + ')"><rect class="fbox" x="-54" y="-42" width="108" height="98" rx="12"/><text class="fnum" x="-44" y="-26">' + (i + 1) + "</text>" + ic(s[0]) +
        '<foreignObject x="-52" y="26" width="104" height="30"><div xmlns="http://www.w3.org/1999/xhtml" class="flbl">' + String(s[1]).replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</div></foreignObject></g>";
    }).join("");
    return '<svg class="flowsvg" id="' + uid + '" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMin meet"><defs>' +
      '<linearGradient id="fHot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeb3b"/><stop offset=".5" stop-color="#ff9800"/><stop offset="1" stop-color="#d84315"/></linearGradient>' +
      '<linearGradient id="fBed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#424242"/><stop offset=".5" stop-color="#ff5722"><animate attributeName="offset" values=".2;.8;.2" dur="5s" repeatCount="indefinite"/></stop><stop offset="1" stop-color="#5d4037"/></linearGradient></defs>' +
      '<path d="' + path + '" fill="none" stroke="#ff9800" stroke-opacity=".25" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' + dots + nodes + "</svg>";
  };
  // Start the stage-by-stage highlight; returns a controller.
  window.flowPlay = function (uid, listId, n) {
    var cur = 0, timer = null;
    function show(i) {
      cur = i;
      var g = document.querySelectorAll("#" + uid + " .fnode");
      for (var k = 0; k < g.length; k++) g[k].classList.toggle("act", k === i);
      var li = document.querySelectorAll("#" + listId + " li");
      for (var j = 0; j < li.length; j++) li[j].classList.toggle("act", j === i);
    }
    function start() { stop(); timer = setInterval(function () { if (!document.getElementById(uid)) return stop(); show((cur + 1) % n); }, 2600); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    show(0); start();
    return { show: function (i) { show(i); start(); }, toggle: function () { if (timer) { stop(); return false; } start(); return true; } };
  };
})();
