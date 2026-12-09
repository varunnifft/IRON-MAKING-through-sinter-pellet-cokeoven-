/* Iron complex · Best practices from real projects and repairs (6.4.2).
   Each case is a publicly reported example with its source. Figures as reported by the company, supplier or official auditor. */
(function () {
  var C = [
    // ---------- Blast furnace: repair / reline ----------
    { u: 'BF', t: 'Repair', co: 'Tata Steel', who: 'E blast furnace, Jamshedpur (2001)',
      res: 'Reline planned for 56 days against a normal 60; finished in 48 days, blown on day 49.',
      pr: ['Set a schedule tighter than the usual norm and track daily', 'Add automation (auto-charging, process monitoring) inside the same shutdown, not later', 'Finished within the stipulated budget'],
      src: 'https://www.tatasteel.com/newsroom/press-releases/india/2001/tata-steel-blast-furnace-relined-and-charged-in-record-time/' },
    { u: 'BF', t: 'Repair', co: 'Tata Metaliks', who: 'Blast furnace reline shutdown',
      res: 'Reline shutdown in 23 days with 25% extra scope, spend 87% of budget; peak production in 10 days.',
      pr: ['Critical Chain Project Management (CCPM): one buffer for the whole job instead of padding each task', 'Usual benchmark quoted: 45–60 days and about 3 months to peak output'],
      src: 'https://www.vectorconsulting.in/?p=10741' },
    { u: 'BF', t: 'Repair', co: 'SAIL Bhilai Steel Plant', who: 'BF-6 Category-I capital repair (2014)',
      res: 'Completed in 115 days against 128 days planned.',
      pr: ['Mechanised machine inside the shell to dig out jammed coke, slag and metal from the hearth (first in SAIL)', 'Hearth clean-out is usually the critical path: mechanise it'],
      src: 'https://metaljunction.com/news/newsdetail/Bhilai-Steel-Plant-completes-capital-repair-o/21034' },
    { u: 'BF', t: 'Repair', co: 'SAIL Rourkela Steel Plant', who: 'BF-3 "Saraswati" capital repair (2007)',
      res: 'Repair, reline and modernisation in 74 days.',
      pr: ['Cast house redesigned during the repair: rocking runner in a single track', 'Runner layout and iron-side platforms changed to cut cast house workload and improve housekeeping'],
      src: 'https://www.oneindia.com/2007/05/15/rsp-blast-furnace-repaired-in-a-record-time-1179234439.html' },
    { u: 'BF', t: 'Repair', co: 'RINL Visakhapatnam + Primetals Technologies', who: 'BF-1 (2014) and BF-2 (2017) Category-1 capital repair',
      res: 'Both turnkey repairs raised output while keeping large parts of the existing shell; zero lost-time incidents.',
      pr: ['Strong permit-to-work system and close control of construction and commissioning teams', 'Upgrade stockhouse, stoves and gas cleaning together so they match the higher throughput', 'Start-up done jointly with the plant operations team'],
      src: 'https://www.primetals.com/en/references/rashtriya-ispat-nigam-limited-blast-furnace-no-1-no-2-in-india' },
    { u: 'BF', t: 'Repair', co: 'SMS group (Paul Wurth) · Třinecké Železárny', who: 'BF4 partial hearth repair, Czech Republic (2025)',
      res: 'Taphole-area hearth wear fixed in 42 days without a full hearth reline.',
      pr: ['Sector-wise carbon block replacement plus heat-resistant concrete, only where wear was critical', 'Unexpected jobs (cutting a frozen salamander) planned for so the handover did not slip'],
      src: 'https://www.sms-group.com/press-and-media/press-releases/press-release-detail/sms-group-completes-partial-hearth-repair-in-record-time-at-trinecke-zelezarny-bf4' },
    { u: 'BF', t: 'Repair', co: 'U. S. Steel', who: 'Gary Works No. 14 BF reline (2026)',
      res: 'US$350 million reline done in 59 days, 11 days early, with a zero days-away injury rate over 1 million labour hours.',
      pr: ['Gas, cooling water, hoisting and stove maintenance done inside the same outage window'],
      src: 'https://www.aist.org/u-s-steel-relights-gary-works-blast-furnace-after-us$350-million-reline' },
    { u: 'BF', t: 'Repair', co: 'Nippon Steel', who: 'Large-block relining method (Japan)',
      res: 'Conventional relines took 120+ days; the large-module method and heavy transport cut this to 68 days, and the single-block method to about 50 days.',
      pr: ['Pre-assemble shell, cooling and lining as big ring blocks on the ground while the furnace is still running', 'Swap blocks with heavy jacks/transporters during the outage: less work at height and a much shorter stop'],
      src: 'https://www.eng.nipponsteel.com/english/whoweare/r_and_d/reports/pdf/2010_No.6.pdf' },
    { u: 'BF', t: 'Repair', co: 'Inland Steel', who: 'No. 7 BF mini-reline, USA (1993)',
      res: 'Planned 33 days; finished 2 days early with a faster production ramp and earlier PCI after blow-in.',
      pr: ['Treat blow-down, quench, salamander tap and blow-in as critical-path activities and plan them in detail'],
      src: 'https://www.osti.gov/biblio/129079' },
    { u: 'BF', t: 'Repair', co: 'Danieli Corus · Tata Steel Kalinganagar', who: 'Hearth chill recovery (2018)',
      res: 'First cast on day 4; 60% of tuyeres reopened by day 9; hot metal in spec within two weeks of first cast.',
      pr: ['Call a specialist recovery team early for a chilled hearth', 'Reopen tuyeres step by step above the taphole'],
      src: 'https://danieli-corus.com/news/2018/04/26/37th-chill-recovery' },
    { u: 'BF', t: 'Repair', co: 'SSAB + Primetals Technologies', who: 'Luleå BF No. 3 reline, Sweden',
      res: 'Single-furnace site: reline plus hot blast system replacement in a fixed 75-day shutdown, zero lost-time accidents.',
      pr: ['Fixed shutdown duration agreed on a turnkey basis', 'Close coordination of all contractors on site'],
      src: 'https://www.primetals.com/en/references/ssab-blast-furnace-no-3-lulea-in-sweden/' },
    { u: 'BF', t: 'Repair', co: 'WCI Steel', who: 'BF reline, Warren, Ohio (1993)',
      res: 'Full rebrick from tuyere breast to top in 36 days wind-to-wind (29 days inside the furnace).',
      pr: ['Partnership agreement with the contractor instead of a plain lump-sum contract'],
      src: 'https://www.osti.gov/biblio/562279' },
    { u: 'BF', t: 'Lesson', co: 'SAIL (CAG audit report No. 38 of 2025)', who: 'BF capital repairs 2017–2024',
      res: 'Audit found 76,883 excess hours in BF capital repairs; one delayed repair at Bokaro pushed another furnace\'s repair back by years.',
      pr: ['Have a written capital-repair policy with clear repair criteria', 'Plan the repair sequence of all furnaces together so one delay does not cascade'],
      src: 'https://cag.gov.in/uploads/download_audit_report/2025/Report-No.-38-of-2025_English-06944ecdf2526e1.52430491.pdf' },
    // ---------- Blast furnace: projects / rebuilds ----------
    { u: 'BF', t: 'Project', co: 'JSW Steel + Paul Wurth', who: 'Vijayanagar BF-1 rebuild (2016)',
      res: 'Capacity raised 89% to 1.7 Mt/yr in one rebuild; cold and hot commissioning took only 12 days before blow-in.',
      pr: ['Run leak test, pressure test, drying, heating and first filling as one tight planned sequence'],
      src: 'https://www.gifa.com/en/Media_News/News/Restart_of_blast_furnace_after_major_reline_project' },
    { u: 'BF', t: 'Project', co: 'Tata Steel', who: 'F blast furnace rebuild with capacity increase (2002)',
      res: 'Rebuilt in 105 days; rated capacity reached on day 19 after blow-in.',
      pr: ['Combine reline with capacity increase in one outage'],
      src: 'https://www.tatasteel.com/newsroom/press-releases/india/2002/ratan-tata-dedicates-tata-steel-s-f-blast-furnace-recommissioning-in-record-105-days/' },
    { u: 'BF', t: 'Project', co: 'JSW Steel', who: 'Vijayanagar BF-3, 4019 m³ (2009)',
      res: 'New furnace commissioned in 31 months, one of the shortest times for this size.',
      pr: ['Designed for high top pressure (2.5 bar) and 1250 °C blast for high coal injection'],
      src: 'https://aist.org/jsw-steel-commissions-india%E2%80%99s-largest-blast-furnace-at-vijayanagar' },
    { u: 'BF', t: 'Project', co: 'Tata Steel + L&T + Paul Wurth', who: 'H blast furnace, Jamshedpur, 3800 m³ (2008)',
      res: 'Consortium design-supply-build of then India\'s largest BF.',
      pr: ['Four tapholes, two flat cast houses, electric blowers and top-gas expansion turbine for power recovery'],
      src: 'https://www.industrialinfo.com/news/article/indias-tata-steel-commissions-25-million-ton-h-blast-furnace--134387' },
    { u: 'BF', t: 'Project', co: 'Tata Steel', who: 'Kalinganagar BF-2, 5870 m³ (2024)',
      res: 'India\'s largest blast furnace at commissioning.',
      pr: ['Four top-combustion stoves (first in India) for low fuel use', 'Dry gas cleaning to recover more energy from top gas'],
      src: 'https://gmk.center/en/news/tata-steel-expands-steel-capacity-in-odisha/' },
    // ---------- Stoves ----------
    { u: 'BF', t: 'Repair', co: 'Nippon Steel', who: 'Hot-blast stoves, Nagoya Works',
      res: 'Stove interior inspected and repaired while hot, without cooling the stove down.',
      pr: ['Periodic hot inspection of the stove interior', 'Repair damaged parts early before they force a long stove outage'],
      src: 'https://www.nipponsteel.com/en/tech/report/nsc/pdf/n9813.pdf' },
    // ---------- Sinter ----------
    { u: 'SP', t: 'Repair', co: 'BHP Billiton + Outotec (now Metso)', who: 'Mamatwan sinter plant modernisation, South Africa (2014)',
      res: 'Shutdown finished in 29 days, one day ahead of schedule.',
      pr: ['Joint studies and root cause analysis before the shutdown', 'Detailed shutdown planning with local supervisors and the supplier\'s office support'],
      src: 'https://www.sms-group.com/plants/reference-detail/sinter-plant-modernization-bhp-billiton-south-africa-316' },
    { u: 'SP', t: 'Project', co: 'Dillinger Hütte + Metso Outotec + Küttner', who: 'Sinter cooler modernisation with waste heat recovery, Germany',
      res: 'A 40-year-old cooler upgraded with waste heat recovery after a multi-year study.',
      pr: ['Measure gas volume, temperature and dust in each cooler sector with a mobile hood before designing the fix'],
      src: 'https://www.metso.com/insights/case-studies/mining-and-metals/dillinger-huttes-40-year-old-sinter-cooler-modernized-to-be-fit-for-the-future/' },
    // ---------- Pellet ----------
    { u: 'PP', t: 'Repair', co: 'Vale + Metso Outotec', who: 'Nibrasco pellet plant travelling grate, Brazil',
      res: 'Travelling grate restored to original condition within the original shutdown schedule.',
      pr: ['Bring the original technology supplier in for grate alignment', 'Regular grate inspections well before the next shutdown to plan spares'],
      src: 'https://www.metso.com/insights/case-studies/mining-and-metals/travel-grate-alignment-at-vale-nibrasco/' },
    { u: 'PP', t: 'Repair', co: 'Metinvest Central Iron Ore', who: 'Induration machine overhaul, Ukraine (2025)',
      res: 'Three-week shutdown covered the induration machine, balling disc, exhauster separators and three conveyor belts.',
      pr: ['Do all critical areas in one planned window, twice a year', 'Add small upgrades (extra grate cleaning mechanism) to save gas and power'],
      src: 'https://metinvest.media/en/page/na-centralnomu-gzk-metnvestu-onovili-obladnannya-dlya-virobnictva-okatkv' },
    // ---------- Coke oven ----------
    { u: 'CO', t: 'Repair', co: 'Tata Steel', who: 'Coke oven battery 7, Jamshedpur',
      res: 'Battery started in 1989 had wall failures from 2005; all ovens recovered by 2010.',
      pr: ['Oven-by-oven recovery programme instead of a full rebuild'],
      src: 'https://pt.slideshare.net/JorgeMadias/coke-oven-life-prolongation-a-multidisciplinary-approach-53274659' },
    { u: 'CO', t: 'Repair', co: 'Krupp Wilputte', who: 'Coke oven rehabilitation techniques, USA',
      res: '10 to 15 extra years of battery life at lower cost than a pad-up rebuild.',
      pr: ['Proper tie-in joint preparation', 'Preheat refractory during bricking up', 'Spring-loaded bracing and flexible oven doors'],
      src: 'https://www.osti.gov/biblio/131719' }
  ];
  var UN = { all: 'All', BF: 'Blast furnace', SP: 'Sinter', PP: 'Pellet', CO: 'Coke oven' };
  var TT = { all: 'All', Project: 'Projects', Repair: 'Repairs', Lesson: 'Lessons' };
  var f = { u: 'all', t: 'all' };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } }
  function open(u) { try { if (window.Android && Android.openUrl) { Android.openUrl(u); return; } } catch (e) { } window.open(u, '_blank'); }
  var css = '#bpMain .bphero{background:linear-gradient(135deg,#0d47a1,#00897b);color:#fff;border-radius:16px;padding:16px;margin:4px 0 12px}' +
    '#bpMain .bphero h2{margin:0 0 4px;font-size:19px;color:#fff!important;background:none!important;padding:0!important;border:0!important}#bpMain .bphero p{margin:0;font-size:13px;opacity:.92;line-height:1.45}' +
    '#bpMain .bpchips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#bpMain .bpchips button{border:1px solid #9fb3c8;background:#fff;color:#123;border-radius:18px;padding:6px 11px;font-size:13px}' +
    '#bpMain .bpchips button.on{background:#0d47a1;border-color:#0d47a1;color:#fff}' +
    '#bpMain .bpc{background:#fff;border-radius:14px;padding:13px 14px;margin:10px 0;box-shadow:0 2px 10px rgba(16,40,70,.1);border-left:5px solid #0d47a1;color:#1b2733}' +
    '#bpMain .bpc.Repair{border-left-color:#e65100}#bpMain .bpc.Lesson{border-left-color:#c62828}' +
    '#bpMain .bpc .tg{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}#bpMain .bpc .tg span{font-size:11px;font-weight:700;padding:2px 8px;border-radius:10px;background:#e3edf7;color:#0d47a1}' +
    '#bpMain .bpc.Repair .tg span.k{background:#fff0e3;color:#e65100}#bpMain .bpc.Lesson .tg span.k{background:#fdeaea;color:#c62828}' +
    '#bpMain .bpc h3{margin:0;font-size:16px;color:#0b2540!important;background:none!important;padding:0!important;border:0!important}#bpMain .bpc .who{font-size:13px;color:#52606d;margin:2px 0 6px}' +
    '#bpMain .bpc .res{background:#f3f7fb;border-radius:9px;padding:8px 10px;font-size:13.5px;margin:6px 0}' +
    '#bpMain .bpc ul{margin:6px 0 4px 18px;padding:0;font-size:13.5px;line-height:1.45}' +
    '#bpMain .bpc a.src{font-size:12px;color:#0d47a1;text-decoration:underline;cursor:pointer}' +
    '#bpMain .bpnote{font-size:12px;color:#6b7785;text-align:center;margin:14px 6px}';
  function render() {
    var m = document.getElementById('bpMain'); if (!m) return;
    var list = C.filter(function (c) { return (f.u === 'all' || c.u === f.u) && (f.t === 'all' || c.t === f.t); });
    var chips = function (obj, key) { return '<div class="bpchips">' + Object.keys(obj).map(function (k) { return '<button data-k="' + key + '" data-v="' + k + '" class="' + (f[key] === k ? 'on' : '') + '">' + obj[k] + '</button>'; }).join('') + '</div>'; };
    m.innerHTML = '<style>' + css + '</style><div class="bphero"><h2>🏆 Best practices from real projects &amp; repairs</h2><p>' + C.length + ' publicly reported examples from steel plants and suppliers: what was done, the result, and the practice you can copy. Tap a source to read the original report.</p></div>' +
      chips(UN, 'u') + chips(TT, 't') +
      (list.length ? list.map(function (c) {
        return '<div class="bpc ' + c.t + '"><div class="tg"><span>' + UN[c.u] + '</span><span class="k">' + (c.t === 'Lesson' ? 'Lesson learnt' : c.t) + '</span></div>' +
          '<h3>' + esc(c.co) + '</h3><div class="who">' + esc(c.who) + '</div><div class="res"><b>Result:</b> ' + esc(c.res) + '</div>' +
          '<b style="font-size:13px">Practice to copy</b><ul>' + c.pr.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
          '<a class="src" data-u="' + esc(c.src) + '">Source: ' + esc(host(c.src)) + ' ↗</a></div>';
      }).join('') : '<p class="bpnote">No examples for this filter yet.</p>') +
      '<p class="bpnote">Figures are as reported by the company, the supplier or the auditor in the linked source. Use them as benchmarks; plan your own job with your contractor and safety team.</p>';
    m.querySelectorAll('.bpchips button').forEach(function (b) { b.onclick = function () { f[b.dataset.k] = b.dataset.v; render(); }; });
    m.querySelectorAll('a.src').forEach(function (a) { a.onclick = function () { open(a.dataset.u); }; });
  }
  window.IronBest = { cases: C, render: render, filter: function (u) { f.u = UN[u] ? u : 'all'; f.t = 'all'; } };
  window.IronScreenRender = Object.assign(window.IronScreenRender || {}, { 'screen-best': render });
  window.IronScreenTitle = Object.assign(window.IronScreenTitle || {}, { 'screen-best': function () { return 'Best practices'; } });
})();
