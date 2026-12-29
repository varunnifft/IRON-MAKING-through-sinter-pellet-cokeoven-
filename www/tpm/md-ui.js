/* TPM: "Your machine data", part 2: the screens. Every plant, area and machine has it.
   The user types machine data or gives a file (Excel, CSV, PDF, Word, text, photo). The records stay with the other TPM records on
   the device. From them the app shows which failures repeat, which repair lasted, what to do and how often to check. */
(function () {
  'use strict';
  const T = window.__MD, R = window.MDR; if (!T || !R) return;
  const { V2, TPT, E, AR, PL, ALL, plOf, inA, arOf, SPX, esc2: h, to, back, draw2, cur, A2, tput, tsave, live, today, dstr, dnum, hm, fd1, lc, tmsg } = T;
  const MAX = 4000, $ = i => document.getElementById(i), n1 = (n, a, b) => n + ' ' + (n === 1 ? a : b || a + 's'), days = n => n1(Math.round(n), 'day'), cap = s => s ? s[0].toUpperCase() + s.slice(1) : '', dot = s => h(String(s).replace(/[.\s]+$/, '')) + '.';
  const btn = (a, t, c) => `<button type="button" data-md="${a}" class="${c || ''}">${t}</button>`;
  let RV = null, PASTE = '';                          // the file being checked, not saved yet

  // ---------- which machine of the app is meant
  const areas = o => o.a ? [o.a] : plOf(o.pl).map(a => a.id), eqs = o => ALL.filter(e => areas(o).includes(arOf(e)));
  const plOfE = e => (AR.find(a => a.id === arOf(e)) || {}).pl;
  const IX = new Map(), ix = e => { if (!IX.has(e.id)) IX.set(e.id, { n: R.words(e.n), k: R.words(e.kw || '') }); return IX.get(e.id); };
  const NICK = [[/\beot\b|overhead crane/i, 'crane'], [/dedust|de-dust/i, 'fume'], [/\btrt\b/i, 'trt'], [/skip/i, 'skip'], [/\bblt\b.*(gear|tilt|rotat)/i, 'gbox'], [/power ?pack|\bhpu\b/i, 'hyd'], [/\bid fan|exhaust(er)? fan|waste gas fan|main fan/i, 'sfan']];   // plant names for the same machine
  function match(name, o) {
    for (const [r, id] of NICK) if (r.test(name) && E(id) && plOfE(E(id)) === o.pl) return id;
    const W = R.words(name); if (!W.length) return ''; let b = '', bs = 0;
    const run = (L, k) => L.forEach(e => { const x = ix(e); let s = 0; W.forEach((w, i) => { const f = i === W.length - 1 ? 1.5 : 1; s += (x.n.includes(w) ? 3 : x.k.includes(w) ? 2 : 0) * f; }); s = s * k - x.n.filter(w => !W.includes(w)).length * .1; if (s > bs) { bs = s; b = e.id; } });
    run(eqs(o), 1); if (o.a) run(eqs({ pl: o.pl }), .9); return bs >= 2.5 ? b : '';
  }
  const known = o => s => { const e = match(s, o); if (!e) return ''; const W = R.words(s), x = ix(E(e)); return x.n.filter(w => W.includes(w)).length >= Math.min(2, x.n.length) ? E(e).n : ''; };

  // ---------- the failure list of the app that fits the user's words
  const GEN = new Set(R.words('leak wear heat vibration trip noise break crack low high loose pressure flow water oil motor stop close level fire dust hole line pipe valve belt rope pump fan screen door temperature nose body')), SIG = new Set(R.words('jam crack bend tear burn centre slip spill choke open'));   // GEN: too common to name a failure alone
  function lib(f, e) {
    if (!e) return null; const W = R.words(f.name), C = R.words(f.cs.map(c => c.t).join(' ')), own = R.words(E(e).n); let b = -1, bs = 0;
    E(e).f.forEach((x, i) => { const n = R.words(x.n), g = R.words((x.g || []).join(' ') + ' ' + x.r.flat().map(z => z[0]).join(' ')); let s = 0, k = 0, k2 = 0; const up = (L, a, c) => L.forEach(w => { if (own.includes(w)) return; const v = n.includes(w) ? a : g.includes(w) ? c : 0; s += GEN.has(w) ? v * .5 : SIG.has(w) ? v * 1.4 : v; if (v) { k2++; if (!GEN.has(w)) k++; } }); up(W, 3, 1); up(C, 1.5, .7); if (k && (k2 > 1 || W.filter(w => !own.includes(w)).length === 1) && s > bs) { bs = s; b = i; } });
    if (bs < 3) return null; const x = E(e).f[b]; return { i: b, n: x.n, fx: x.x.slice(0, 3), cs: x.r.flat().slice(0, 4).map(z => z[0]) };
  }
  function plan(f, e) {
    const L = lib(f, e), D = [], g = f.g;
    if (f.good) D.push(`Use the repair that lasted: <b>${dot(f.good.t)}</b> ${f.good.open != null && f.good.open >= (f.good.avg || 0) ? `No repeat for ${days(f.good.open)} in your records.` : `It held about ${days(f.good.avg)}.`} The usual gap is ${days(f.usual)}.`);
    if (f.weak) D.push(`<b>${h(cap(f.weak.t).replace(/[.\s]+$/, ''))}</b> is not enough. It was done ${f.weak.n} times and the failure came back after about ${days(f.weak.avg)}.`);
    if (f.good && f.good.cs) D.push(`The cause written with that repair was: <b>${dot(cap(f.good.cs))}</b> Look for it at every check.`); else if (f.cs.length) D.push(`Remove the cause written in your records: <b>${dot(f.cs[0].t)}</b>`); else if (f.n > 1) D.push('Find the cause first. None of these records has a cause.');
    const K = f.K.filter(r => r.fx).slice(0, 6).map(r => `${r.cs ? h(cap(r.cs)) + ': ' : ''}${dot(r.fx)}`);
    const own = L && !E(e).sc;                            // the seven most detailed machines have their own fixes
    return { D, K, L, g, cs: (own ? L.cs : g ? g.cs : L ? L.cs : []), fx: (own ? L.fx : g ? g.fx : L ? L.fx : ['Write down what was seen, the cause and the repair, so the next failure can be compared.']), ck: g ? g.ck : 'Inspect the failed point', ev: f.chk || (g ? g.ev : 30) };
  }

  // ---------- data
  const recsOf = o => live('md').filter(r => r.pl === o.pl && (!o.a || r.a === o.a) && (!o.e || r.e === o.e));
  const endOf = L => { const D = L.map(r => r.dt).filter(Boolean).sort(); return dnum(D[D.length - 1] || today()); };
  const groups = o => { const L = recsOf(o); return R.group(L, endOf(live('md').filter(r => r.pl === o.pl))); };
  const place = o => o.e ? E(o.e).n : o.a ? AR.find(a => a.id === o.a).n : (PL.find(p => p.id === o.pl) || {}).n || '';
  /* the same failures in the TPM breakdown list, so that the dashboard, MTBF and reports use them */
  function syncBd(r) {
    const id = 'b' + r.id, old = T.rec('bd', id); if (!r.bdl || r.x || r.k !== 'f' || r.kb || !r.dt || !r.e) { if (old && !old.x) tput('bd', { ...old, x: 1 }); return; }
    const st = r.dt + 'T' + (r.tm || '00:00'), en = new Date(Date.parse(st + 'Z') + (r.dn || 0) * 60000).toISOString().slice(0, 16), L = lib({ name: r.ph, cs: r.cs ? [{ t: r.cs }] : [] }, r.e);
    tput('bd', { ...(old || {}), id, x: 0, e: r.e, a: arOf(E(r.e)), it: r.mc || '', st, en, ph: r.ph, cs: r.cs || '', tf: r.fx || '', fm: L ? String(L.i) : '', src: 'md', by: 'me' });
  }
  function keep(L) { L.forEach(r => { const w = tput('md', { ...r, by: r.by || 'me' }); syncBd(w); }); const ok = tsave(); return ok; }

  // ---------- first screen of a section
  const how = `<div class="mdh"><b>1</b><span>Type your machine data, or choose a file.</span><b>2</b><span>Check what the app read.</span><b>3</b><span>Get your repeated failures, the repair that lasted, and a check plan.</span></div>`;
  const addBox = (o, open) => `<label class="upl">${T.UPI}<b>Upload a file</b><span>Excel, CSV, PDF, Word, text or a photo of a printed page</span><input type="file" id="mdF" data-no-cloud multiple></label><p class="s" id="mdS" role="status" aria-live="polite"></p>
<div class="f2">${btn('type', 'Type machine data', 'pr')}${btn('paste', 'Paste text or a table')}</div><p class="s">Use a breakdown register, maintenance log, vibration sheet, machine list or the fault table of a manual. Handwriting cannot be read. The file is read on this device.</p>`;
  function ud(o) {
    const L = recsOf(o), G = groups(o), F = G.flatMap(m => m.F.filter(f => f.n).map(f => ({ m, f }))), nf = G.reduce((s, m) => s + m.nf, 0), dn = G.reduce((s, m) => s + m.dn, 0), rep = F.filter(x => x.f.n > 1);
    if (!L.length) return `<div class="es">${T.tlk(T.demo)}<h2>${h(place(o))}</h2>${how}${addBox(o)}<div class="f2">${btn('blank', 'Get a blank Excel sheet')}${T.demo ? '' : btn('demo', 'See an example')}</div></div>`;
    const first = F.slice().sort((a, b) => (b.f.n > 1) - (a.f.n > 1) || b.f.dn - a.f.dn || b.f.n - a.f.n).slice(0, 5), noC = L.filter(r => r.k === 'f' && !r.kb && !r.cs).length, noD = L.filter(r => r.k === 'f' && !r.kb && !r.dt).length, noT = L.filter(r => r.k === 'f' && !r.kb && r.dn == null).length, warn = G.map(m => [m, rdg(m)]).filter(x => x[1] && x[1].lv), sv = G.map(m => [m, serv(m)]).filter(x => x[1] && x[1].late > 0), src = {}; L.forEach(r => { const k = r.src || 'Typed by you'; src[k] = (src[k] || 0) + 1; });
    return `<div class="es">${T.tlk(T.demo)}<h2>${h(place(o))}</h2>${T.kpt([['Machines', G.length, 3], ['Failures', nf, nf ? 1 : 3], ['Time stopped', dn ? hm(dn) : 'Not given', dn ? 1 : 3], ['Failures that repeat', rep.length, rep.length ? 2 : 0]])}
${first.length ? `<h2>Fix these first</h2><div class="ls">${first.map(({ m, f }) => { const P = plan(f, m.e), t = P.D[0] || h(P.fx[0]) + '.'; return `<button type="button" class="tr2" data-md="mc:${h(m.k)}" style="--st:${f.n > 2 ? '#ff6a55' : f.n > 1 ? '#ffb84d' : '#8a939c'}"><b>${h(m.n)}: ${h(lc1(f.name))}</b><span>${n1(f.n, 'time')}${f.dn ? ', ' + hm(f.dn) + ' stopped' : ''}${f.usual ? `, about every ${days(f.usual)}` : ''}</span><span class="mdf">${t}</span></button>`; }).join('')}</div>` : ''}
${warn.length || sv.length ? `<h2>Needs attention now</h2><div class="ls">${warn.map(([m, x]) => `<button type="button" class="tr2" data-md="mc:${h(m.k)}" style="--st:${T.STC[x.lv]}"><b>${h(m.n)}</b><span>${x.t}</span></button>`).join('')}${sv.map(([m, x]) => `<button type="button" class="tr2" data-md="mc:${h(m.k)}" style="--st:#ffb84d"><b>${h(m.n)}</b><span>${x.t}</span></button>`).join('')}</div>` : ''}
<h2>All machines</h2><div class="ls">${G.slice(0, o.all ? 999 : 30).map(m => `<button type="button" class="tr2" data-md="mc:${h(m.k)}" style="--st:${m.rep ? '#ff6a55' : m.nf ? '#ffb84d' : '#3fae78'}"><b>${h(m.n)}</b><span>${m.nf ? `${n1(m.nf, 'failure')}${m.dn ? ', ' + hm(m.dn) + ' stopped' : ''}${m.last ? '. Last on ' + fd1(m.last) : ''}` : m.F.length ? 'Fault table from your manual' : 'No failure in your records'}</span></button>`).join('')}</div>${G.length > 30 && !o.all ? btn('all', `Show all ${G.length} machines`) : ''}
${noC + noD + noT ? `<h2>Missing in your data</h2><ul class="ul">${noC ? `<li>${n1(noC, 'failure has', 'failures have')} no cause.</li>` : ''}${noD ? `<li>${n1(noD, 'failure has', 'failures have')} no date, so the gap between failures leaves them out.</li>` : ''}${noT ? `<li>${n1(noT, 'failure has', 'failures have')} no stop time.</li>` : ''}</ul>` : ''}
<h2>Report</h2><div class="f2">${btn('xls', 'Save as Excel', 'pr')}${btn('html', 'Save as a page to print')}${btn('share', 'Share as text')}</div><p class="s" id="tMsg" role="status"></p>
<h2>Add more data</h2>${addBox(o)}
<details class="rs"><summary>Where the data came from</summary>${Object.entries(src).map(([k, n]) => `<div class="mds"><span><b>${h(k)}</b><br>${n1(n, 'record')}</span>${btn('rmsrc:' + encodeURIComponent(k), 'Delete')}</div>`).join('')}</details></div>`;
  }
  const lc1 = s => { s = String(s); return /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s; };
  const sevV = v => v >= 7.1 ? 2 : v >= 4.5 ? 1 : 0, sevB = v => v >= 90 ? 2 : v >= 75 ? 1 : 0;
  function rdg(m) {
    const L = m.rd; if (!L.length) return null; const V = L.filter(r => r.vb != null), B = L.filter(r => r.bt != null), v = V[V.length - 1], b = B[B.length - 1], P = [], lv = Math.max(v ? sevV(v.vb) : 0, b ? sevB(b.bt) : 0);
    const tr = (A, k, u, d) => { if (A.length < 2) return ''; const p = A[A.length - 2][k], q = A[A.length - 1][k]; return q > p + d ? `, up from ${p} ${u}` : q < p - d ? `, down from ${p} ${u}` : ''; };
    if (v) P.push(`Vibration ${v.vb} mm/s${tr(V, 'vb', 'mm/s', .2)}`); if (b) P.push(`Bearing temperature ${b.bt} °C${tr(B, 'bt', '°C', 2)}`);
    return { lv, t: P.join('. ') + '. ' + ['Inside the general guide.', 'Plan a check: look for looseness, alignment and grease.', 'Act now: confirm the reading, reduce load or stop as your procedure says, then find the cause.'][lv], dt: (v || b).dt };
  }
  function serv(m) { const s = m.sv; if (!s) return null; if (!s.ev) return { late: 0, t: `Last service ${fd1(s.ls)}. Service interval not given.` }; const d = dnum(s.ls) + s.ev, late = dnum(today()) - d; return { late, t: `Last service ${fd1(s.ls)}, every ${days(s.ev)}. ${late > 0 ? `${days(late)} late.` : `Next on ${fd1(dstr(d))}.`}` }; }

  // ---------- one machine: failures and fixes from the user's data
  function udm(o) {
    const m = groups(o).find(x => x.k === o.k); if (!m) return `<div class="es"><p>These records were removed.</p></div>`; const x = rdg(m), s = serv(m), O = { pl: o.pl };
    const typ = `<label>Machine type in this app<select class="fld" data-mde="1"><option value="">Not in the list</option>${plOf(o.pl).map(a => `<optgroup label="${a.n}">${inA(a.id).concat(m.e && arOf(E(m.e)) === a.id && !inA(a.id).some(e => e.id === m.e) ? [E(m.e)] : []).map(e => `<option value="${e.id}"${e.id === m.e ? ' selected' : ''}>${e.n}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
    return `<div class="es">${T.tlk(T.demo)}<h2>${h(m.n)}</h2><p>${[m.tag && m.tag !== m.n ? 'Tag ' + h(m.tag) : '', h(m.mk), m.nf ? `${n1(m.nf, 'failure')}${m.first && m.last !== m.first ? ` from ${fd1(m.first)} to ${fd1(m.last)}` : m.last ? ' on ' + fd1(m.last) : ''}` : '', m.dn ? hm(m.dn) + ' stopped' : ''].filter(Boolean).join('. ')}.</p>${typ}
${x ? `<div class="stt" style="--st:${T.STC[x.lv]}"><h3>Latest readings${x.dt ? ', ' + fd1(x.dt) : ''}</h3><p>${x.t}</p><p class="s">General guide: vibration 4.5 mm/s to plan and 7.1 mm/s to act, bearing 75 °C and 90 °C. Your maker’s limits come first.</p></div>` : ''}
${s ? `<div class="stt" style="--st:${s.late > 0 ? '#ffb84d' : '#3fae78'}"><h3>Service</h3><p>${s.t}</p></div>` : ''}
${m.F.map((f, i) => card(m, f, i)).join('') || '<p class="emp">No failure in your records for this machine. Add one when it happens.</p>'}
<p class="s" id="tMsg" role="status"></p><div class="f2">${btn('type:' + encodeURIComponent(m.n), 'Add a failure or reading', 'pr')}${m.e ? `<button type="button" data-jump="${m.e}:mine">Check its sizes and loads</button>` : ''}</div>
<details class="rs"><summary>All records (${m.L.length})</summary><div class="ls">${m.L.slice().sort((a, b) => (b.dt || '') < (a.dt || '') ? -1 : 1).slice(0, 200).map(r => `<button type="button" class="tr2" data-md="edit:${r.id}" style="--st:#46b9d6"><b>${h(r.ph || 'Machine data')}</b><span>${[r.dt ? fd1(r.dt) : 'No date', r.dn != null ? hm(r.dn) : '', r.fx ? h(r.fx) : '', r.vb != null ? r.vb + ' mm/s' : '', r.bt != null ? r.bt + ' °C' : ''].filter(Boolean).join('. ')}</span></button>`).join('')}</div></details></div>`;
  }
  const li = (A, f) => `<ul class="ul">${A.map(x => `<li>${f ? f(x) : x}</li>`).join('')}</ul>`;
  const heldT = f => { const c = f.held.filter(x => !x.open).map(x => Math.round(x.d)); return (c.length ? (c.length > 4 ? `came back after about ${days(f.avg)}` : `came back after ${c.join(', ')} ${c.length === 1 && c[0] === 1 ? 'day' : 'days'}`) : '') + (f.open != null ? `${c.length ? '; the last one shows ' : ''}no repeat for ${days(f.open)}` : '') || 'no date, so its life is not known'; };
  function card(m, f, i) {
    const P = plan(f, m.e), past = f.next && f.next < endOf(m.L.concat(live('md').filter(r => r.pl === m.L[0].pl))) + 1, man = !f.n;
    return `<div class="fm3 mdc" style="--c:${f.n > 1 ? '#ff6a55' : '#46b9d6'}"><h3>${h(cap(f.name))}</h3><p>${man ? 'From the fault table in your document.' : `${n1(f.n, 'time')}${f.dn ? `, ${hm(f.dn)} stopped` : ''}${f.last ? `. Last on ${fd1(f.last)}` : ''}.${f.usual ? ` It comes back about every ${days(f.usual)}.` : ''}${f.next && !past ? ` If nothing changes, the next is near ${fd1(dstr(f.next))}.` : ''}`}</p>
${f.cs.length && !man ? `<h4>Cause in your data</h4>${li(f.cs.slice(0, 5), c => h(cap(c.t)) + (c.n > 1 ? ` (${c.n} times)` : ''))}` : ''}
${f.fx.length ? `<h4>What was done and how long it held</h4>${li(f.fx.slice(0, 6), x => `<b>${h(cap(x.t))}</b>${x.n > 1 ? `, ${x.n} times` : ''}: ${heldT(x)}`)}` : ''}
<h4>Do this</h4><ol class="mdo">${P.D.concat(P.K, man ? [] : P.fx.slice(0, f.good ? 2 : 3).map(x => dot(x))).map(x => `<li>${x}</li>`).join('')}</ol>
${f.sp.length ? `<p><b>Keep ready:</b> ${f.sp.slice(0, 4).map(x => h(x.t)).join(', ')}.</p>` : ''}<p><b>Check:</b> ${lc1(P.ck)}, every ${days(P.ev)}.${f.chk ? ` It has failed after as little as ${days(f.min)}.` : ''}</p>
${P.cs.length ? `<details><summary>Usual causes to look for${P.L ? ': ' + lc1(P.L.n) : P.g ? ': ' + lc1(P.g.n) : ''}</summary>${li(P.cs.map(h))}<p class="s">From the app’s general guide, not from your records.</p>${P.L ? `<button type="button" data-fail="${P.L.i}" data-of="${m.e}">Watch how it happens</button>` : ''}</details>` : ''}
<div class="f2">${btn(`pm:${i}`, 'Add the check to PM')}${btn(`ca:${i}`, 'Add the fix as an action')}</div></div>`;
  }

  // ---------- type machine data
  const fld = (k, l, v, x) => `<div class="mf${x && x.wd ? ' wd' : ''}"><label for="md_${k}">${l}</label>${x && x.ta ? `<textarea class="fld" id="md_${k}" data-mdf="${k}" rows="2" maxlength="400">${h(v == null ? '' : v)}</textarea>` : `<input class="fld" id="md_${k}" data-mdf="${k}" type="${x && x.t || 'text'}"${x && x.n ? ' inputmode="decimal"' : ''}${x && x.max ? ` max="${x.max}"` : ''}${x && x.list ? ` list="${x.list}"` : ''} maxlength="120" autocomplete="off" value="${h(v == null ? '' : v)}">`}</div>`;
  function udt(o) {
    const r = o.id ? T.rec('md', o.id) : { mc: o.mc || (o.e ? E(o.e).n : ''), dt: today() }, N = [...new Set(live('md').filter(x => x.pl === o.pl).map(x => x.mc).filter(Boolean).concat(eqs(o).map(e => e.n)))].slice(0, 120), more = r.vb != null || r.bt != null || r.ls || r.tag || r.mk;
    return `<div class="es">${T.tlk(T.demo)}<h2>${o.id ? 'Change this record' : 'Type machine data'}</h2><p>Machine name is needed. Fill what you know.</p><datalist id="mdN">${N.map(x => `<option value="${h(x)}">`).join('')}</datalist><div class="mg">${fld('mc', 'Machine name', r.mc, { wd: 1, list: 'mdN' })}${fld('ph', 'What failed', r.ph, { wd: 1, ta: 1 })}${fld('dt', 'Date', r.dt, { t: 'date', max: today() })}${fld('dn', 'Stopped for, hours', r.dn != null ? +(r.dn / 60).toFixed(2) : '', { n: 1 })}${fld('cs', 'Cause', r.cs, { wd: 1, ta: 1 })}${fld('fx', 'What was done to fix it', r.fx, { wd: 1, ta: 1 })}${fld('sp', 'Spare used', r.sp, { wd: 1 })}</div>
<details class="rs"${more ? ' open' : ''}><summary>Readings, service and details</summary><div class="mg">${fld('vb', 'Vibration <i>mm/s</i>', r.vb, { n: 1 })}${fld('bt', 'Bearing temperature <i>°C</i>', r.bt, { n: 1 })}${fld('ls', 'Last service', r.ls, { t: 'date', max: today() })}${fld('ev', 'Service every <i>days</i>', r.ev, { n: 1 })}${fld('tag', 'Tag number', r.tag)}${fld('mk', 'Make or model', r.mk)}</div></details><p class="s" id="tMsg" role="status"></p><div class="f2">${btn('save', 'Save', 'pr')}${o.id ? btn('del', 'Delete this record') : btn('save:more', 'Save and add another')}</div></div>`;
  }
  function readForm(o) {
    const v = {}; A2.querySelectorAll('[data-mdf]').forEach(x => { v[x.dataset.mdf] = x.value.trim(); }); const bad = (k, m) => { const x = $('md_' + k); if (x) x.focus(); tmsg(m); return null; };
    if (!v.mc) return bad('mc', 'Please write the machine name.'); const num = (k, l, lo, hi) => { if (v[k] === '') { delete v[k]; return true; } const n = parseFloat(v[k].replace(',', '.')); if (!isFinite(n) || n < lo || n > hi || !/^[\d.,\s]+$/.test(v[k])) { bad(k, `${l} must be a number from ${lo} to ${hi}.`); return false; } v[k] = n; return true; };
    if (!num('dn', 'Stopped time', 0, 8760) || !num('vb', 'Vibration', 0, 100) || !num('bt', 'Bearing temperature', 0, 300) || !num('ev', 'Service interval', 1, 3650)) return null; if ((v.dt && v.dt > today()) || (v.ls && v.ls > today())) return bad(v.dt > today() ? 'dt' : 'ls', 'A date is in the future.');
    if (!v.ph && !v.cs && !v.fx && v.vb == null && v.bt == null && !v.ls && !v.tag && !v.mk) return bad('ph', 'Write what failed, or give a reading or a service date.');
    if (v.dn != null) v.dn = Math.round(v.dn * 60); Object.keys(v).forEach(k => { if (v[k] === '') delete v[k]; }); v.k = v.ph || v.cs || v.fx ? 'f' : 'm'; if (v.k === 'f' && !v.ph) v.ph = v.cs || v.fx; if (v.k === 'f' && v.dt == null) delete v.dt; return v;
  }

  // ---------- read files
  function unline(c) {                                // the ruled lines of a printed table hide text from the reader, so they are wiped first
    const x = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, d = x.getImageData(0, 0, W, H), p = d.data, D = new Uint8Array(W * H), K = new Uint8Array(W * H); for (let i = 0; i < D.length; i++) D[i] = p[i * 4] < 150 ? 1 : 0;
    const run = (n, m, at, min) => { for (let a = 0; a < n; a++) { let s = -1; for (let b = 0; b <= m; b++) { const on = b < m && D[at(a, b)]; if (on && s < 0) s = b; else if (!on && s >= 0) { if (b - s >= min) for (let q = s; q < b; q++) K[at(a, q)] = 1; s = -1; } } } };
    run(H, W, (a, b) => a * W + b, 55); run(W, H, (a, b) => b * W + a, 75); let n = 0;
    for (let i = 0; i < K.length; i++) if (K[i]) { n++; for (const j of [i, i - 1, i + 1, i - W, i + W]) if (j >= 0 && j < K.length) p[j * 4] = p[j * 4 + 1] = p[j * 4 + 2] = 255; } if (n < W) return false; x.putImageData(d, 0, 0); return true;
  }
  const see = async (src, w, h2, say) => { const c = await SPX.pic(src, w, h2), ruled = unline(c); return SPX.ocr(c, say, ruled ? PSM : '3'); }; let PSM = '6';
  async function words(f, say) {                      // PDF or picture -> pages of words with positions
    const b = new Uint8Array(await f.arrayBuffer()), noise = L => L.filter(w => !/^[|[\]_—–~=.'`]+$/.test(w.s)); let conf = null;
    if (!/^%PDF/.test(new TextDecoder('latin1').decode(b.slice(0, 1024)).replace(/^\s+/, ''))) { let im; try { im = await createImageBitmap(f); } catch (e) { throw new Error('This phone cannot open that picture type. Save it as JPG or PNG.'); } const r = await see(im, im.width, im.height, say); return { P: [noise(r.w)], conf: r.c, kind: 'Picture' }; }
    await SPX.lib('../lib/pdf.min.js'); await SPX.lib('../lib/pdf.worker.min.js'); const D = await pdfjsLib.getDocument({ data: b, isEvalSupported: false, disableFontFace: true, useSystemFonts: false }).promise, N = Math.min(D.numPages, 60), P = []; let sc = 0, note = D.numPages > N ? `Only the first ${N} of ${D.numPages} pages were read. ` : '';
    for (let i = 1; i <= N; i++) { say(`Reading page ${i} of ${N}`); const p = await D.getPage(i), vp = p.getViewport({ scale: 1 }), I = (await p.getTextContent()).items.filter(x => x.str && x.str.trim()).map(x => { const t = pdfjsLib.Util.transform(vp.transform, x.transform), H = Math.hypot(t[2], t[3]) || 8; return { s: x.str, x: t[4], y: t[5] - H, w: x.width, h: H }; });
      if (I.reduce((n, x) => n + x.s.length, 0) >= 25) { P.push(I.flatMap(cutRun)); continue; } if (sc >= 8) { if (!/scanned/.test(note)) note += 'Only the first 8 scanned pages were read. '; continue; } sc++; say(`Page ${i} is a scan. Reading the picture`); const v = p.getViewport({ scale: Math.min(3, 2200 / Math.max(vp.width, vp.height)) }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; const r = await see(c, c.width, c.height, say); P.push(noise(r.w)); conf = Math.min(conf == null ? 100 : conf, r.c); }
    return { P, conf, note, kind: sc === N ? 'Scanned PDF' : 'PDF' };
  }
  const cutRun = w => { if (!/\s{3,}/.test(w.s)) return [w]; const u = w.w / w.s.length, o = []; w.s.replace(/\S+(?:\s{1,2}\S+)*/g, (s, at) => { o.push({ s, x: w.x + at * u, y: w.y, w: s.length * u, h: w.h }); return s; }); return o; };
  async function read(f, o, say) {
    const out = { n: f.name, tabs: [], lines: [], recs: [], note: '', kind: '' }, x = (f.name.split('.').pop() || '').toLowerCase(), hd = new TextDecoder('latin1').decode(new Uint8Array(await f.slice(0, 8).arrayBuffer()));
    if (f.size > 40e6) throw new Error('The file is larger than 40 MB. Save a smaller part of it.'); if (!f.size) throw new Error('The file is empty.');
    const pic = /^image\//.test(f.type) || /^(jpe?g|png|webp|bmp|gif|heic|heif|tiff?)$/.test(x);
    if (hd.startsWith('%PDF') || x === 'pdf' || pic) { const w = await words(f, say), t = R.tables(w.P, w.conf != null ? 1.9 : 1.45); out.kind = w.kind; out.conf = w.conf; out.note = w.note || ''; out.tabs = t.tables; out.lines = w.P.flatMap(p => R.linesOf(p).map(l => l.c.map(c => c.s).join('  '))); out.tabs.forEach(q => { q.top = t.free; }); }
    else { const sheet = /^(xlsx|xlsm|xlsb|xls|xlt|xltx|ods|et)$/.test(x) && !/^\s*</.test(hd); if (sheet) { say('Opening the file'); await SPX.lib('../lib/xlsx.full.min.js'); try { out.tabs = R.book(new Uint8Array(await f.arrayBuffer()), window.XLSX); } catch (e) { throw new Error(/password|encrypt/i.test(e.message) ? 'password' : 'damaged'); } out.kind = 'Spreadsheet'; out.lines = out.tabs.flatMap(t => t.rows.map(r => r.filter(Boolean).join(' | '))); }
      else { const d = await SPX.readFile(f, say); out.kind = d.kind; out.note = d.note || ''; out.lines = d.lines; out.conf = d.conf; if (d.rows.length > 1) { out.tabs = R.grid(d.rows, '').filter(t => !t.raw || d.kind === 'Table'); const top = d.lines.filter(l => !l.includes(' | ')).slice(0, 8); out.tabs.forEach(t => { t.top = (t.top || []).concat(top); }); } } }
    fill(out, o); return out;
  }
  function fill(out, o) {
    out.tabs.forEach(t => { t.on = !t.raw; t.kb = R.isManual(t); t.unit = R.unitOf(t, t.map); t.mc = R.topName(t) || (o.e ? E(o.e).n : ''); t.ed = {}; t.no = {}; });
    out.tabs.filter(t => t.raw).forEach(t => {            // no headings: guess the machine and the failure column, the user checks them
      const w = t.head.length, col = k => t.rows.slice(0, 60).map(r => R.txt(r[k])).filter(x => x && !/^[\d.,:/\s-]+$/.test(x)), C = []; for (let k = 0; k < w; k++) if (k !== t.map.dt) { const L = col(k); if (L.length > t.rows.length * .5) C.push({ k, hit: L.filter(x => match(x, o)).length / L.length, len: L.reduce((s, x) => s + x.length, 0) / L.length }); }
      const m = C.slice().sort((a, b) => b.hit - a.hit || a.len - b.len)[0]; if (m && (m.hit >= .5 || C.length > 1) && t.map.dt != null) { t.map.mc = m.k; const q = C.filter(c => c.k !== m.k); if (q[0]) t.map.ph = q[0].k; if (t.map.ph != null) t.on = true; } });
    if (!out.tabs.length) { const L = R.fromLines(out.lines, { mc: o.e ? E(o.e).n : '', known: known(o) }); if (L.length) out.recs = L; } out.no = {}; out.ed = {};
  }
  const fail = e => { const m = String(e && e.message || e); return /password/i.test(m) ? 'This file is protected by a password. Remove it and try again.' : /Invalid PDF|damaged|corrupt|bad zip|Unsupported/i.test(m) ? 'The file is damaged, or it is not the type its name says.' : m.length < 140 ? m : 'This file could not be read.'; };
  async function take(files, o) {
    const say = f => m => { const x = $('mdS'); if (x) x.textContent = f.name + ': ' + m; }, F = []; for (const f of files) { say(f)('Opening the file'); try { F.push(await read(f, o, say(f))); } catch (e) { F.push({ n: f.name, er: fail(e), tabs: [], recs: [], lines: [] }); } }
    RV = { o: { pl: o.pl, a: o.a, e: o.e }, F, ty: {}, bdl: true, show: 12 }; if (cur() === o) to({ v: 'udr', pl: o.pl, a: o.a, e: o.e });
  }

  // ---------- check what was read
  const tabRecs = t => t.on ? R.recs(t, { map: t.map, unit: t.unit, mc: t.mc, kb: t.kb }) : [];
  function rows() { const L = []; RV.F.forEach((f, fi) => { f.tabs.forEach((t, ti) => tabRecs(t).forEach((r, i) => { if (!t.no[i]) L.push({ r: { ...r, ...(t.ed[i] || {}) }, id: `${fi}.${ti}.${i}`, f, t }); })); f.recs.forEach((r, i) => { if (!f.no[i]) L.push({ r: { ...r, ...(f.ed[i] || {}) }, id: `${fi}.x.${i}`, f }); }); }); return L; }
  const typeOf = r => { const k = R.key(r); if (RV.ty[k] == null) RV.ty[k] = (RV.o.e && R.key({ mc: E(RV.o.e).n }) === k ? RV.o.e : '') || match(r.mc || r.tag || '', RV.o); return RV.ty[k]; };
  function udr() {
    if (!RV) return '<div class="es"><p>The file was closed. Choose it again.</p></div>'; const L = rows(), nn = L.filter(x => !x.r.mc && !x.r.tag).length, M = new Map(); L.forEach(x => { const k = R.key(x.r); if (k !== '?') { const q = M.get(k) || { n: x.r.mc || x.r.tag, c: 0, r: x.r }; q.c++; M.set(k, q); } }); const nf = L.filter(x => x.r.k === 'f').length, opt = v => `<option value="">Not in the list</option>` + plOf(RV.o.pl).map(a => `<optgroup label="${a.n}">${inA(a.id).map(e => `<option value="${e.id}"${e.id === v ? ' selected' : ''}>${e.n}</option>`).join('')}</optgroup>`).join('');
    return `<div class="es"><h2>Check what the app read</h2>${RV.F.map((f, fi) => fbox(f, fi)).join('')}
${L.length ? `<p><b>${n1(nf, 'failure')}</b>${L.length - nf ? ` and <b>${n1(L.length - nf, 'machine line')}</b>` : ''} on ${n1(M.size, 'machine')}.${nn ? ` ${n1(nn, 'record has', 'records have')} no machine name.` : ''}</p>
<div class="ls">${L.slice(0, RV.show).map(rec1).join('')}</div>${L.length > RV.show ? btn('more', `Show more (${L.length - RV.show} left)`) : ''}
${M.size ? `<details class="rs"${M.size < 7 ? ' open' : ''}><summary>Machine types (${M.size})</summary><p class="s">The app guessed these from the names. The right type gives better advice.</p><div class="mg">${[...M.entries()].slice(0, 80).map(([k, q]) => `<div class="mf wd"><label for="ty_${k}">${h(q.n)} <i>${n1(q.c, 'record')}</i></label><select class="fld" id="ty_${k}" data-mdty="${h(k)}">${opt(typeOf(q.r))}</select></div>`).join('')}</div></details>` : ''}
<div class="chk"><label><input type="checkbox" id="mdB"${RV.bdl ? ' checked' : ''}><span>Also use the dated failures in the TPM dashboard and reports</span></label></div><p class="s" id="tMsg" role="status"></p><div class="f2">${btn('keep', `Save ${n1(L.length, 'record')}`, 'pr')}${btn('drop', 'Do not use')}</div>` : `<div class="f2">${btn('drop', 'Choose another file', 'pr')}${btn('type', 'Type machine data')}</div>`}</div>`;
  }
  function fbox(f, fi) {
    if (f.er) return `<div class="stt" style="--st:#ff6a55"><h3>${h(f.n)}</h3><p>${h(f.er)}</p></div>`; const any = f.tabs.length || f.recs.length;
    return `<div class="stt" style="--st:${any ? '#3fae78' : '#ffb84d'}"><h3>${h(f.n)}</h3>${f.conf != null ? `<p>Text was read from a picture, about ${Math.round(f.conf)}% sure. Check every line.</p>` : ''}${f.note ? `<p>${h(f.note)}</p>` : ''}${any ? '' : `<p>No failure table was found. Correct the text below, one failure on each line with its date, or upload a table with headings such as Date, Machine, Problem, Cause, Action, Downtime.</p>`}
${f.tabs.map((t, ti) => { const M = t.map, id = fi + '.' + ti, hv = R.FIELDS.filter(([k]) => M[k] != null), bad = M.ph == null && M.cs == null && M.fx == null && M.vb == null && M.bt == null && M.ls == null && M.tag == null; return `<div class="mdt"><label class="zck"><input type="checkbox" data-mdon="${id}"${t.on ? ' checked' : ''}><b>${h(t.name || (t.pg ? 'Table on page ' + t.pg : 'Table'))}, ${n1(t.rows.length, 'row')}</b></label>${t.raw ? `<p>This table has no headings the app knows. ${t.on ? 'Check the columns below.' : 'Tick it and say what each column is.'}</p>` : ''}
<details${t.on && (bad || t.raw) || t.op ? ' open' : ''} data-mdop="${id}"><summary>${hv.length ? 'Columns: ' + hv.map(x => lc(x[1])).join(', ') : 'Say what each column is'}</summary><div class="mg">${R.FIELDS.map(([k, l]) => `<div class="mf"><label for="c_${fi}_${ti}_${k}">${l}</label><select class="fld" id="c_${fi}_${ti}_${k}" data-mdm="${id}.${k}"><option value="">Not in the file</option>${t.head.map((c, i) => `<option value="${i}"${M[k] === i ? ' selected' : ''}>${h((c || 'Column ' + (i + 1)).slice(0, 40))}${t.raw && t.rows[0][i] ? ': ' + h(R.txt(t.rows[0][i]).slice(0, 24)) : ''}</option>`).join('')}</select></div>`).join('')}</div></details>
${t.on && M.dn != null && /\?$/.test(t.unit) || t.uq ? `<label>Stopped time in the file is in<select class="fld" data-mdu="${id}"><option value="h?"${t.unit[0] === 'h' ? ' selected' : ''}>Hours</option><option value="m?"${t.unit[0] === 'm' ? ' selected' : ''}>Minutes</option></select></label>` : ''}${t.on && M.mc == null && M.tag == null ? `<label>Which machine is this about?<input class="fld" data-mdmc="${id}" maxlength="80" list="mdN2" value="${h(t.mc || '')}"></label>` : ''}
${t.on && M.ph != null && M.dt == null ? `<label>These rows have no date. They are<select class="fld" data-mdkb="${id}"><option value="0"${t.kb ? '' : ' selected'}>Failures that happened</option><option value="1"${t.kb ? ' selected' : ''}>A fault table from a manual</option></select></label>` : ''}</div>`; }).join('')}
${any && !f.fix ? '' : `<label>Text in the file<textarea class="fld" rows="8" data-mdtx="${fi}">${h(f.lines.slice(0, 400).join('\n'))}</textarea></label>${btn('again:' + fi, 'Read this text')}`}</div>`;
  }
  const rec1 = x => { const r = x.r; if (RV.edt === x.id) return `<div class="tr2 mde" style="--st:#46b9d6"><div class="mg">${[['mc', 'Machine'], ['dt', 'Date', { t: 'date', max: today() }], ['ph', 'What failed', { wd: 1, ta: 1 }], ['cs', 'Cause', { wd: 1, ta: 1 }], ['fx', 'What was done', { wd: 1, ta: 1 }], ['dn', 'Stopped for <i>min</i>', { n: 1 }], ['sp', 'Spare used']].map(([k, l, q]) => fld(k, l, r[k], q)).join('')}</div><div class="f2">${btn('edok:' + x.id, 'Done', 'pr')}${btn('no:' + x.id, 'Leave this out')}</div></div>`;
    return `<button type="button" class="tr2" data-md="ed:${x.id}" style="--st:${r.mc || r.tag ? '#3fae78' : '#ffb84d'}"><b>${h(r.mc || r.tag || 'No machine name')}${r.dt ? ', ' + fd1(r.dt) : r.k === 'f' && !r.kb ? ', no date' : ''}</b><span>${r.k === 'f' ? h(r.ph) : [r.mk && h(r.mk), r.vb != null && r.vb + ' mm/s', r.bt != null && r.bt + ' °C', r.ls && 'last service ' + fd1(r.ls), r.ev && 'every ' + days(r.ev), r.tag && 'tag ' + h(r.tag)].filter(Boolean).join(', ')}</span>${r.cs && r.cs !== r.ph ? `<span>Cause: ${h(r.cs)}</span>` : ''}${r.fx && r.fx !== r.ph ? `<span>Done: ${h(r.fx)}</span>` : ''}${r.dn != null ? `<span>Stopped ${hm(r.dn)}</span>` : ''}${r.bd ? `<span>The date ${fd1(r.bd)} is in the future, so it was left out.</span>` : ''}</button>`; };

  // ---------- paste
  const udp = o => `<div class="es"><h2>Paste text or a table</h2><p>Copy rows from Excel, or paste messages and notes. Write one failure on each line with its date.</p><p class="s">Example: 12/03/2026 - Mud gun 1 - oil leak from cylinder due to worn seal - replaced seal kit - 2 hrs</p><textarea class="fld" id="mdP" rows="9" aria-label="Your text">${h(PASTE)}</textarea><p class="s" id="tMsg" role="status"></p>${btn('pread', 'Read this text', 'pr')}</div>`;
  const fromText = (s, o, name) => { const f = { n: name, tabs: [], lines: s.split(/\r?\n/), recs: [], note: '', kind: 'Text' }; if (f.lines.filter(l => l.includes('\t')).length > 1) f.tabs = R.grid(f.lines.map(l => l.split('\t')), ''); fill(f, o); return f; };

  // ---------- reports
  const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d)).replace(/&amp;/g, '&');
  const steps = (f, e) => { const P = plan(f, e); return P.D.concat(P.K, P.fx.slice(0, f.good ? 2 : 3).map(x => x.replace(/[.\s]+$/, '') + '.')).map(strip); };
  function text(o) { const G = groups(o); return `*${place(o)}: failures and fixes from our records*\n${T.cfg && T.cfg.org || ''}${fd1(today())}\n` + G.filter(m => m.nf).slice(0, 25).map(m => `\n*${m.n}*: ${n1(m.nf, 'failure')}${m.dn ? ', ' + hm(m.dn) + ' stopped' : ''}\n` + m.F.filter(f => f.n).slice(0, 4).map(f => `- ${cap(f.name)}: ${n1(f.n, 'time')}${f.usual ? `, about every ${days(f.usual)}` : ''}\n  Do: ${steps(f, m.e).slice(0, 2).join(' ')}\n  Check: ${lc1(plan(f, m.e).ck)}, every ${days(plan(f, m.e).ev)}`).join('\n')).join('\n'); }
  function page(o) {
    const G = groups(o), c = 'border:1px solid #c5ccd3;padding:6px 8px;vertical-align:top;text-align:left'; return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(place(o))}: failures and fixes</title><style>body{font:14px/1.45 Arial,sans-serif;color:#14181d;max-width:1000px;margin:24px auto;padding:0 16px}h1{font-size:23px}h2{font-size:18px;margin:26px 0 6px;border-bottom:2px solid #a9552b;padding-bottom:4px}table{border-collapse:collapse;width:100%}td,th{${c}}th{background:#f1e9e3}td p{margin:0 0 5px}tr{break-inside:avoid}</style></head><body><h1>${h(place(o))}: failures and fixes from plant records</h1><p>${fd1(today())}. ${n1(G.length, 'machine')}, ${n1(G.reduce((s, m) => s + m.nf, 0), 'failure')}, ${hm(G.reduce((s, m) => s + m.dn, 0))} stopped.</p>` +
      G.filter(m => m.F.length || m.rd.length || m.sv).map(m => { const x = rdg(m), s = serv(m); return `<h2>${h(m.n)}</h2><p>${m.nf ? `${n1(m.nf, 'failure')}${m.dn ? ', ' + hm(m.dn) + ' stopped' : ''}. ` : ''}${x ? x.t + ' ' : ''}${s ? s.t : ''}</p>${m.F.length ? `<table><tr><th style="width:22%">Failure</th><th style="width:16%">Cause in the records</th><th style="width:24%">Repairs and how long they held</th><th>Do this</th><th style="width:15%">Check</th></tr>${m.F.map(f => { const P = plan(f, m.e); return `<tr><td><b>${h(cap(f.name))}</b><br>${f.n ? `${n1(f.n, 'time')}${f.dn ? ', ' + hm(f.dn) : ''}${f.usual ? `<br>about every ${days(f.usual)}` : ''}` : 'From a manual'}</td><td>${f.cs.slice(0, 3).map(q => `<p>${h(cap(q.t))}${q.n > 1 ? ` (${q.n})` : ''}</p>`).join('') || 'Not written'}</td><td>${f.fx.slice(0, 5).map(q => `<p>${h(cap(q.t))}: ${heldT(q)}</p>`).join('') || 'Not written'}</td><td>${steps(f, m.e).map(q => `<p>${h(q)}</p>`).join('')}</td><td>${h(P.ck)}, every ${days(P.ev)}</td></tr>`; }).join('')}</table>` : ''}`; }).join('') + `<p style="margin-top:26px;color:#59626d">Made with the Iron Making app. Repair life counts from one failure to the next in these records. Check intervals are a guide: your maker’s manual and plant rules come first.</p></body></html>`;
  }
  const safe = v => typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
  async function book(o) {
    await SPX.lib('../lib/xlsx.full.min.js'); const X = window.XLSX, G = groups(o), W = X.utils.book_new(), add = (n, rows, w) => { const s = X.utils.json_to_sheet(rows.map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, safe(v)])))); s['!cols'] = w.map(x => ({ wch: x })); X.utils.book_append_sheet(W, s, n); };
    add('Failures and fixes', G.flatMap(m => m.F.map(f => { const P = plan(f, m.e); return { Machine: m.n, Failure: cap(f.name), Times: f.n, 'Stopped, hours': +(f.dn / 60).toFixed(2), 'First seen': f.first, 'Last seen': f.last, 'Usual gap, days': f.usual == null ? '' : Math.round(f.usual), 'Causes in the records': f.cs.map(x => x.t + (x.n > 1 ? ` (${x.n})` : '')).join('; '), 'Repairs and how long they held': f.fx.map(x => x.t + ': ' + heldT(x)).join('; '), 'Do this': steps(f, m.e).join(' '), Check: P.ck, 'Check every, days': P.ev, 'Spares to keep': f.sp.map(x => x.t).join(', ') }; })), [24, 34, 7, 14, 11, 11, 14, 34, 50, 70, 36, 16, 26]);
    add('Machines', G.map(m => ({ Machine: m.n, 'Type in the app': m.e ? E(m.e).n : '', Tag: m.tag, 'Make or model': m.mk, Failures: m.nf, 'Stopped, hours': +(m.dn / 60).toFixed(2), 'Repeated failures': m.rep, 'Last failure': m.last, Readings: (rdg(m) || {}).t || '', Service: (serv(m) || {}).t || '' })), [26, 26, 12, 18, 9, 14, 16, 12, 50, 40]);
    add('Your records', recsOf(o).map(r => ({ Date: r.dt || '', Machine: r.mc || '', Tag: r.tag || '', Failure: r.ph || '', Cause: r.cs || '', 'Work done': r.fx || '', 'Stopped, minutes': r.dn == null ? '' : r.dn, Spare: r.sp || '', 'Vibration, mm/s': r.vb == null ? '' : r.vb, 'Bearing, °C': r.bt == null ? '' : r.bt, 'Last service': r.ls || '', 'Service every, days': r.ev || '', Source: r.src || 'Typed' })), [11, 24, 12, 36, 28, 36, 15, 18, 14, 11, 12, 17, 24]);
    return T.outf(`Failures-and-fixes-${today()}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', X.write(W, { type: 'base64', bookType: 'xlsx' }));
  }
  async function blank() {
    await SPX.lib('../lib/xlsx.full.min.js'); const X = window.XLSX, W = X.utils.book_new(), a = X.utils.aoa_to_sheet([['Date', 'Machine', 'What failed', 'Cause', 'What was done', 'Stopped for (hours)', 'Spare used'], ['12-03-2026', 'Example: Mud gun 1', 'Oil leak from the pushing cylinder', 'Seal worn', 'Seal kit replaced', 1.5, 'Seal kit']]), b = X.utils.aoa_to_sheet([['Machine', 'Tag number', 'Make or model', 'Last service', 'Service every', 'Vibration (mm/s)', 'Bearing temperature (°C)'], ['Example: Cooling water pump 2', 'P-102', 'KSB', '01-03-2026', '90 days', 3.2, 61]]); a['!cols'] = [12, 26, 36, 26, 34, 18, 18].map(wch => ({ wch })); b['!cols'] = [30, 14, 18, 14, 14, 18, 24].map(wch => ({ wch })); X.utils.book_append_sheet(W, a, 'Failures'); X.utils.book_append_sheet(W, b, 'Machines'); return T.outf('Machine-data-blank.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', X.write(W, { type: 'base64', bookType: 'xlsx' }));
  }

  // ---------- example
  function demo(o) {
    const d = n => dstr(dnum(today()) + n), put = r => T.put({ id: 'demo' + Math.random().toString(36).slice(2, 9), m: Date.now(), by: 'u2', pl: o.pl, k: 'f', src: 'Example register.xlsx', ...r, a: r.e ? arOf(E(r.e)) : '' }), A = eqs({ pl: o.pl }), pick = rx => (A.find(e => rx.test(e.n + ' ' + (e.kw || ''))) || A[0]).id, p = pick(/pump/i), b = pick(/belt|conveyor/i), g = o.pl === 'bf' ? 'mudgun' : pick(/fan|blower|gearbox/i), gn = E(g).n + ' 1';
    if (o.pl !== 'bf') [[-150, 'Bearing noise', 'Dry grease', 'Bearing greased', 60], [-121, 'Bearing noisy', 'Dry grease', 'Bearing greased', 45], [-95, 'Bearing noise and heat', 'Seal lets dust in', 'Bearing and seal replaced', 300]].forEach(([n, ph, cs, fx, dn]) => put({ mc: gn, e: g, dt: d(n), ph, cs, fx, dn, sp: 'Bearing' }));
    else [[-150, 'Oil leak from the cylinder', 'Seal worn', 'Seal kit replaced', 90], [-121, 'Cylinder oil leaking', 'Seal worn', 'Seal kit replaced', 120], [-95, 'Oil leakage from cylinder', 'Rod scored', 'Rod polished and seal kit replaced', 300]].forEach(([n, ph, cs, fx, dn]) => put({ mc: gn, e: g, dt: d(n), ph, cs, fx, dn, sp: 'Seal kit' }));
    [[-80, '', 'Reset'], [-62, '', 'Reset'], [-47, 'Bearing jammed', 'Bearing replaced']].forEach(([n, cs, fx], i) => put({ mc: 'Pump 2', e: p, dt: d(n), ph: 'Motor tripped on overload', ...(cs ? { cs } : {}), fx, dn: i === 2 ? 240 : 30 })); put({ k: 'm', mc: 'Pump 2', e: p, dt: d(-2), vb: 5.1, bt: 72, ls: d(-47), ev: 30 });
    put({ mc: 'Conveyor C-3', e: b, dt: d(-30), ph: 'Belt sway', cs: 'Idler seized', fx: 'Idler changed', dn: 45 });
  }

  // ---------- actions
  const mach = o => groups(o).find(x => x.k === o.k);
  const act = async (a, x, o, b) => {
    const go = (v, q) => to({ v, pl: o.pl, a: o.a, e: o.e, ...q });
    if (a === 'open') { const [pl, ar, e] = x.split('.'); to({ v: 'ud', pl, a: ar || undefined, e: e || undefined }); }
    else if (a === 'type') { if (o.v === 'udr') { RV = null; back(); } to({ v: 'udt', pl: o.pl, a: o.a, e: o.e, mc: x ? decodeURIComponent(x) : '' }); }
    else if (a === 'paste') go('udp'); else if (a === 'mc') go('udm', { k: x }); else if (a === 'all') { o.all = 1; draw2(scrollY); }
    else if (a === 'edit') { const r = T.rec('md', x); if (r) go('udt', { id: x }); }
    else if (a === 'demo') { await T.tact('demo'); demo(o); draw2(); }
    else if (a === 'blank') { if (await blank()) { const s = $('mdS'); if (s) s.textContent = 'The blank sheet is ready. Fill it and upload it here.'; } }
    else if (a === 'save') {
      const v = readForm(o); if (!v) return; const old = o.id ? T.rec('md', o.id) : null, same = live('md').find(r => r.pl === o.pl && r.e && R.key(r) === R.key(v)), e = old && R.key(old) === R.key(v) ? old.e : same ? same.e : (o.e && R.key({ mc: E(o.e).n }) === R.key(v) ? o.e : match(v.mc, o)) || o.e || '';
      if (!old && live('md').length >= MAX) return tmsg(`You have ${MAX} records, the most this section can hold. Delete an old file first.`); const w = { ...v, id: old ? old.id : undefined, src: old ? old.src : undefined, bdl: old ? old.bdl : 1, pl: o.pl, e: e || '', a: e ? arOf(E(e)) : (old && old.a) || o.a || '' }; Object.keys(w).forEach(k => w[k] === undefined && delete w[k]);
      const ok = keep([w]); if (x === 'more') { draw2(); const m = $('md_mc'); if (m) m.value = v.mc; $('md_ph').focus(); tmsg('Saved. Add the next one.'); } else { const L = o; back(); if (cur().v === 'ud' && !L.id) to({ v: 'udm', pl: L.pl, a: L.a, e: L.e, k: R.key(v) }); if (cur().v === 'udm' && cur().k !== R.key(v)) { cur().k = R.key(v); draw2(); } } T.fullm(ok); }
    else if (a === 'del') { if (confirm('Delete this record?')) { const r = T.rec('md', o.id); keep([{ ...r, x: 1 }]); back(); if (cur().v === 'udm' && !mach(cur())) back(); } }
    else if (a === 'rmsrc') { const k = decodeURIComponent(x), L = recsOf(o).filter(r => (r.src || 'Typed by you') === k); if (confirm(`Delete ${n1(L.length, 'record')} from "${k}"?`)) { keep(L.map(r => ({ id: r.id, x: 1, mc: r.mc || r.tag, pl: r.pl }))); draw2(); } }
    else if (a === 'pread') { PASTE = $('mdP').value; if (!PASTE.trim()) return tmsg('Paste your text first.'); const f = fromText(PASTE, o, 'Pasted text'); if (!f.tabs.some(t => t.on) && !f.recs.length) return tmsg('No failure was found. Write one failure on each line with its date.'); RV = { o: { pl: o.pl, a: o.a, e: o.e }, F: [f], ty: {}, bdl: true, show: 12 }; go('udr'); }
    else if (a === 'again') { const s = A2.querySelector(`[data-mdtx="${x}"]`).value, f = fromText(s, RV.o, RV.F[x].n); f.fix = !f.recs.length && !f.tabs.length; f.conf = RV.F[x].conf; RV.F[x] = f; draw2(); }
    else if (a === 'more') { RV.show += 40; draw2(scrollY); } else if (a === 'ed') { RV.edt = x; draw2(scrollY); }
    else if (a === 'edok' || a === 'no') { const [f, t, i] = x.split('.'), q = t === 'x' ? RV.F[f] : RV.F[f].tabs[t]; if (a === 'no') q.no[i] = 1; else { const v = {}; A2.querySelectorAll('.mde [data-mdf]').forEach(z => { v[z.dataset.mdf] = z.value.trim() || undefined; }); if (v.dn != null) { const n = parseFloat(v.dn.replace(',', '.')); v.dn = isFinite(n) && n >= 0 ? Math.round(n) : undefined; } if (v.dt && v.dt > today()) v.dt = undefined; if (v.ph) v.k = 'f'; q.ed[i] = { ...(q.ed[i] || {}), ...v }; } RV.edt = null; draw2(scrollY); }
    else if (a === 'drop') { RV = null; back(); }
    else if (a === 'keep') {
      const has = new Set(live('md').map(r => sig(r))), L = []; let dup = 0, nn = 0; rows().forEach(({ r, f }) => { const v = { ...r }; delete v.bd; if (!v.mc && !v.tag) { nn++; v.mc = 'Machine not named'; } const e = typeOf(v) || (RV.o.e && !RV.ty[R.key(v)] && !match(v.mc || '', RV.o) && v.mc === 'Machine not named' ? RV.o.e : ''); Object.assign(v, { pl: RV.o.pl, e, a: e ? arOf(E(e)) : RV.o.a || '', src: f.n.slice(0, 80), ...(RV.bdl ? { bdl: 1 } : {}) }); Object.keys(v).forEach(k => (v[k] === undefined || v[k] === '') && k !== 'e' && k !== 'a' && delete v[k]); const s = sig(v); if (has.has(s)) { dup++; return; } has.add(s); L.push(v); });
      const room = MAX - live('md').length; if (!L.length) return tmsg('All of these records are already saved.'); if (room <= 0) return tmsg(`You have ${MAX} records, the most this section can hold. Delete an old file first.`); let cut = 0; if (L.length > room) { L.sort((p, q) => (q.dt || '') < (p.dt || '') ? -1 : 1); cut = L.length - room; L.length = room; }
      const ok = keep(L), oo = RV.o; if (!ok) { L.forEach(r => { const i = live('md').findIndex(q => q.id === r.id); void i; }); } RV = null; back(); const all = L.every(r => (!oo.a || r.a === oo.a) && (!oo.e || r.e === oo.e)); if (cur().v === 'udp') { PASTE = ''; back(); } if (!all) { const c = cur(); if (c.v === 'ud') { c.a = undefined; c.e = undefined; } } draw2(); T.fullm(ok); if (window.IMOut && IMOut.toast) IMOut.toast(`${n1(L.length, 'record')} saved.${dup ? ` ${dup} already saved before.` : ''}${cut ? ` ${cut} older ones did not fit.` : ''}`);
    }
    else if (a === 'pm' || a === 'ca') {
      const m = mach(o), f = m && m.F[+x]; if (!f) return; if (!m.e) return note(b, 'Choose the machine type above first.'); const P = plan(f, m.e), base = { e: m.e, a: arOf(E(m.e)), own: T.ZNM(), by: 'me' };
      if (a === 'pm') { const w = `${P.ck} (${lc1(f.name)})`.slice(0, 300); if (live('pm').some(p => p.e === m.e && p.w === w && p.it === m.n)) return note(b, 'This check is already in the PM schedule.'); tput('pm', { ...base, it: m.n, w, ty: 'Inspection', f: P.ev, st: dstr(dnum(today()) + Math.min(P.ev, 7)), es: '' }); T.fullm(tsave()); note(b, `Added to the PM schedule, every ${days(P.ev)}.`); }
      else { const w = `${m.n}: ${steps(f, m.e)[0]}`.slice(0, 700); if (live('ca').some(c => c.w === w)) return note(b, 'This action is already in the list.'); tput('ca', { ...base, w, ty: 'c', due: dstr(dnum(today()) + 7), s: '0' }); T.fullm(tsave()); note(b, 'Added to corrective actions, due in 7 days.'); } }
    else if (a === 'xls') { tmsg('Making the file.'); tmsg(await book(o) ? 'The Excel file is ready.' : 'The file could not be made.'); }
    else if (a === 'html') tmsg(T.outf(`Failures-and-fixes-${today()}.html`, 'text/html', T.b64(page(o))) ? 'The page is ready. Open it to print.' : 'The page could not be made.');
    else if (a === 'share') T.zshare(place(o) + ': failures and fixes', text(o));
  };
  const note = (b, s) => { const p = b.closest('.f2'); let q = p.nextElementSibling; if (!q || !q.classList.contains('mdn')) { q = document.createElement('p'); q.className = 's mdn'; q.setAttribute('role', 'status'); p.after(q); } q.textContent = s; };
  const sig = r => [r.k, R.key(r), r.dt || '', r.tm || '', R.txt(r.ph).toLowerCase(), R.txt(r.fx).toLowerCase(), r.dn == null ? '' : r.dn, r.vb == null ? '' : r.vb, r.bt == null ? '' : r.bt, r.kb ? R.txt(r.cs) : ''].join('|');
  A2.addEventListener('click', ev => { const b = ev.target.closest('[data-md]'); if (!b) return; ev.stopImmediatePropagation(); const s = b.dataset.md, i = s.indexOf(':'), a = i < 0 ? s : s.slice(0, i), x = i < 0 ? '' : s.slice(i + 1); act(a, x, cur(), b).catch(() => { tmsg('This step did not work. Please try again.'); }); }, true);
  A2.addEventListener('toggle', ev => { const d = ev.target.dataset; if (RV && d && d.mdop) { const [f, t] = d.mdop.split('.'); RV.F[f].tabs[t].op = ev.target.open; } }, true);
  A2.addEventListener('change', ev => {
    const x = ev.target, d = x.dataset, o = cur(), tb = s => { const [f, t] = s.split('.'); return RV.F[f].tabs[t]; };
    if (x.id === 'mdF' && x.files.length) { take([...x.files], o).catch(() => { const s = $('mdS'); if (s) s.textContent = 'This file could not be read.'; }); x.value = ''; }
    else if (d.mde) { const m = mach(o); if (m) { T.fullm(keep(m.L.map(r => ({ ...r, e: x.value, a: x.value ? arOf(E(x.value)) : o.a || '' })))); if (o.a || o.e) { o.a = undefined; o.e = undefined; } draw2(scrollY); } }
    else if (!RV) return; else if (d.mdon) { tb(d.mdon).on = x.checked; draw2(scrollY); } else if (d.mdu) { const t = tb(d.mdu); t.unit = x.value; t.uq = 1; draw2(scrollY); } else if (d.mdkb) { tb(d.mdkb).kb = x.value === '1'; draw2(scrollY); } else if (d.mdmc) { tb(d.mdmc).mc = x.value.trim(); draw2(scrollY); }
    else if (d.mdm) { const p = d.mdm.split('.'), t = tb(d.mdm), k = p[2]; if (x.value === '') delete t.map[k]; else { const v = +x.value; Object.keys(t.map).forEach(q => { if (t.map[q] === v) delete t.map[q]; }); t.map[k] = v; } t.on = true; t.op = true; t.ed = {}; t.no = {}; t.unit = R.unitOf(t, t.map); draw2(scrollY); }
    else if (d.mdty != null) { RV.ty[d.mdty] = x.value; } else if (x.id === 'mdB') RV.bdl = x.checked;
  });
  Object.assign(V2, { ud, udm, udt, udr, udp }); Object.assign(TPT, { ud: 'Your machine data', udm: 'Failures and fixes', udt: 'Machine data', udr: 'Check the file', udp: 'Paste data' });

  // ---------- the way in, on every plant, area and machine
  const entry = (pl, a, e) => { const o = { pl, a, e }, n = recsOf(o).filter(r => r.k === 'f' && !r.kb).length, any = recsOf(o).length; return `<button type="button" class="mdb" data-md="open:${pl}.${a || ''}.${e || ''}">${T.svg('<path d="M12 16V5M7.500 9.500L12 5l4.500 4.500M5 15v4h14v-4"/>')}<span><b>${any ? 'Your machine data' : 'Enter or upload your machine data'}</b><i>${any ? `${n ? n1(n, 'failure') + ' saved. ' : ''}See your failures and fixes` : 'Excel, PDF, Word or photo. Get your failures and fixes'}</i></span></button>`; };
  const ins = (s, x, at) => { const i = s.indexOf(at || '<div class="es'); if (i < 0) return s + x; const j = s.indexOf('>', i) + 1; return s.slice(0, j) + x + s.slice(j); };
  const wrap = (v, f) => { const b = V2[v]; if (b) V2[v] = o => { const s = b(o); try { return f(s, o); } catch (e) { return s; } }; };
  wrap('plant', (s, o) => ins(s, entry(o.id))); wrap('area', (s, o) => ins(s, entry(AR.find(a => a.id === o.id).pl, o.id))); wrap('tuy', s => ins(s, entry('bf', arOf(E('tuyere')), 'tuyere')));
  wrap('eq', (s, o) => ['find', 'health', 'work', 'type'].includes(o.t) ? s : ins(s, entry(plOfE(E(o.id)), arOf(E(o.id)), o.id)));
  wrap('tpm', s => s.replace('<h2>Plant, spares and reports</h2>', `<h2>Your machine data</h2><p>Choose the plant, then type or upload your records.</p><div class="mdp">${PL.map(p => `<button type="button" data-md="open:${p.id}..">${p.n}</button>`).join('')}</div><h2>Plant, spares and reports</h2>`));
  document.head.insertAdjacentHTML('beforeend', `<style>.es .mdb{display:grid;grid-template-columns:44px minmax(0,1fr);gap:12px;align-items:center;text-align:left;width:100%;padding:13px 14px;border-radius:14px;border:2px solid #c8703f;background:linear-gradient(120deg,#c8703f26,#ffcf6b1f);font-weight:400;color:var(--ink)}.mdb svg{width:40px;height:40px;padding:7px;border-radius:12px;background:#c8703f;color:#14181d;fill:none;stroke:currentColor;stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round}.mdb b{display:block;font-size:18px;line-height:1.25}.mdb i{font-style:normal;color:var(--mute);font-size:15px;line-height:1.3;display:block;margin-top:2px}
.mdh{display:grid;grid-template-columns:30px minmax(0,1fr);gap:8px 10px;align-items:center}.mdh b{display:grid;place-items:center;width:28px;height:28px;border-radius:14px;background:#c8703f;color:#14181d;font-size:15px}.tr2 .mdf{color:var(--ink)}.mdc h4{margin:6px 0 0;font:600 16px/1.3 "Source Sans 3",sans-serif;color:var(--cu,#c8703f)}.mdo{margin:0;padding-left:22px;display:grid;gap:7px}.mdc .f2 button{justify-self:stretch}.mdc details summary{cursor:pointer;font-weight:600;padding:8px 0}.mdc details[open]{display:grid;gap:8px}
.mds{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}.mdt{display:grid;gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.mdt .zck{display:grid;grid-template-columns:26px minmax(0,1fr);gap:8px;align-items:center}.mdt .zck input{width:22px;height:22px;accent-color:#b8622f}.mdt summary{cursor:pointer;font-weight:600;padding:8px 0}.mdt .mg{margin-top:8px}.mdp{display:flex;flex-wrap:wrap;gap:8px}.mdp button{border-radius:22px;padding:10px 16px}.mde{gap:12px!important}</style>`);
  if (['plant', 'area', 'eq', 'tpm', 'tuy'].includes(cur().v)) draw2();
  window.__md = { see, set psm(v) { PSM = v; }, match, read, plan, groups, recsOf, lib };
})();
