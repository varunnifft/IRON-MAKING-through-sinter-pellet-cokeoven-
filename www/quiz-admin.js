/* Daily quiz, admin page: write 4 or 5 questions, mark the right answer, add a remark, publish now or for a later day. */
(function () {
  'use strict';
  var Q = IMQuiz, esc = Q.esc, $ = function (i) { return document.getElementById(i); }, DR = 'bf-quiz-cache-draft', USED = 'bf-quiz-cache-used', MAX = 5;
  var f = $('f'), list = [], skew = 0, edit = null, web = '';
  function say(el, t, ok) { el.textContent = t || ''; el.className = 'say' + (t ? (ok ? ' ok' : ' err') : ''); }
  function err(e) { var m = (e && e.message) || String(e); return /old code|Unknown action/i.test(m) ? 'The quiz file is not on your server yet. Add TodayQuiz.gs to the "Iron Making Cloud" script and deploy a New version. Then open this page again.' : Q.err(e); }
  function now() { return Date.now() + skew; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(ms) { var d = new Date(ms); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function hm(ms) { var d = new Date(ms); return p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function at(day, time, plus) { var a = day.split('-').map(Number), b = time.split(':').map(Number); return new Date(a[0], a[1] - 1, a[2] + (plus || 0), b[0], b[1]).getTime(); }
  function nice(ms) { return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }

  // ---------- form
  $('qs').innerHTML = [0, 1, 2, 3, 4].map(function (i) {
    return '<fieldset class="qz" style="border-width:1px 0 0;margin:14px 0 0;min-width:0"><h3 style="margin:14px 0 0!important"><i>' + (i + 1) + '</i><span>Question ' + (i + 1) + (i === 4 ? ' (you can leave this empty)' : '') + '</span></h3>' +
      '<label class="f">Question<textarea name="q' + i + '" rows="2" maxlength="500"></textarea></label><p class="meta" style="margin:12px 0 0!important">Options. Tap the circle of the right answer.</p>' +
      Q.L.map(function (l, k) { return '<div class="oe"><input type="radio" name="a' + i + '" value="' + k + '" aria-label="Option ' + l + ' is right"><b>' + l + '</b><input type="text" name="o' + i + k + '" maxlength="200" aria-label="Question ' + (i + 1) + ' option ' + l + '"></div>'; }).join('') +
      '<label class="f">Your remark (shows next day)<textarea name="e' + i + '" rows="2" maxlength="1500" placeholder="Why is this the right answer?"></textarea></label></fieldset>';
  }).join('');
  function read() {
    var d = { title: f.title.value.trim(), day: f.day.value, time: f.time.value, mark: f.mark.checked, link: web, note: f.note.value.trim(), q: [] };
    for (var i = 0; i < MAX; i++) { var r = f.querySelector('input[name=a' + i + ']:checked'); d.q.push({ q: f['q' + i].value.trim(), o: [0, 1, 2, 3].map(function (k) { return f['o' + i + k].value.trim(); }), a: r ? +r.value : -1, e: f['e' + i].value.trim() }); }
    return d;
  }
  function fillQ(i, x) {
    x = x || { q: '', o: ['', '', '', ''], a: -1, e: '' }; f['q' + i].value = x.q || ''; f['e' + i].value = x.e || '';
    for (var k = 0; k < 4; k++) { f['o' + i + k].value = (x.o && x.o[k]) || ''; f.querySelector('input[name=a' + i + '][value="' + k + '"]').checked = x.a === k; }
  }
  function write(d) { f.title.value = d.title || ''; f.day.value = d.day || ymd(now()); f.time.value = d.time || '09:00'; f.mark.checked = d.mark !== false; f.note.value = d.note || ''; page(d.link || ''); for (var i = 0; i < MAX; i++) fillQ(i, d.q && d.q[i]); plan(); }
  function page(u) {                        // a quiz on a web page: no questions here, only the link
    web = u || ''; $('web').hidden = !web; $('qs').hidden = !!web; $('markL').hidden = !!web; $('webU').textContent = web;
  }
  function empty(x) { return !x.q && !x.o.join('') && !x.e && x.a < 0; }
  function times(d) {                       // today: opens at once. Later day: opens at the answer time, so new quiz and old answers come together
    var today = ymd(now()); if (!d.day || !d.time) return null;
    var o = d.day <= today ? (edit && edit.opens <= now() ? edit.opens : now()) : at(d.day, d.time);
    return { opens: o, shows: at(ymd(o), d.time, 1), today: d.day <= today };
  }
  function plan() {
    var t = times(read()); if (edit && edit.shows <= now()) { $('plan').textContent = 'The answers are already shown. Changes to the right answer or remark show at once.'; return; }
    $('plan').textContent = t ? (t.today ? (edit && edit.opens <= now() ? 'Open now.' : 'Opens as soon as you publish.') : 'Opens ' + Q.when(t.opens, now()) + '.') + ' Answers and remarks show ' + Q.when(t.shows, now()) + '.' : 'Choose the day and the time.';
  }
  function blank() { edit = null; $('fT').textContent = 'New quiz'; $('pub').textContent = 'Publish quiz'; f.day.min = ymd(now()); write({ title: 'Quiz of ' + nice(now()) }); lock(false); source('write'); say($('fMsg'), ''); }
  function lock(on, n) {                    // after the first answer the questions and options stay as they are
    $('lock').hidden = !on; $('lock').textContent = on ? (n === 1 ? '1 person has' : n + ' people have') + ' answered. You can change the right answer, the remark and the time, but not the questions or options.' : '';
    for (var i = 0; i < MAX; i++) { f['q' + i].disabled = on; for (var k = 0; k < 4; k++) f['o' + i + k].disabled = on; }
    $('src').hidden = on || !!(edit && web); $('webX').hidden = !!edit; $('times').hidden = !!(edit && edit.shows <= now()); f.day.disabled = !!(edit && edit.opens <= now());
  }
  var saveT = 0; f.addEventListener('input', function () { plan(); clearTimeout(saveT); saveT = setTimeout(function () { if (!edit) Q.put(DR, read()); }, 400); });
  $('clear').onclick = function () { if (!confirm(edit ? 'Leave this quiz unchanged and start a new one?' : 'Clear everything in this form?')) return; Q.put(DR, null); blank(); };

  // ---------- quizzes made earlier: Google Drive, a file on this device, or a link
  function source(v) { f.querySelector('input[name=src][value="' + v + '"]').checked = true; document.querySelectorAll('[data-src]').forEach(function (x) { x.hidden = x.getAttribute('data-src') !== v; }); say($('sMsg'), ''); $('choose').hidden = true; if (v === 'drive' && !$('dl').innerHTML) drive(); }
  $('src').addEventListener('change', function (e) { if (e.target.name === 'src') source(e.target.value); });
  function posted() { var o = {}; list.forEach(function (z) { z.q.forEach(function (x) { o[x.q] = 1; }); }); return o; }
  function free() { return read().q.every(empty) || confirm('Replace the questions in the form?'); }
  function take(name, L) {                  // 4 or 5 questions go into the form
    page(''); for (var i = 0; i < MAX; i++) fillQ(i, L[i]); var t = name.replace(/\.[a-z]{3,4}$/i, '').trim(); if (t && !/template|blank/i.test(t)) f.title.value = t.slice(0, 80);
    Q.put(DR, read()); $('choose').hidden = true; say($('sMsg'), L.length + ' questions are in the form. Check them, then tap Publish.', true); $('qs').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function got(name, tabs) {
    var r = IMQuizFile.parse(tabs), L = r.list, bad = r.bad.length ? ' Left out: ' + r.bad.slice(0, 3).join('; ') + (r.bad.length > 3 ? ' and ' + (r.bad.length - 3) + ' more' : '') + '.' : '';
    if (!L.length) return say($('sMsg'), 'No question found in this file.' + bad + ' Use the columns Question, Option A, Option B, Option C, Option D, Right answer, Remark.');
    if (L.length < 4) return say($('sMsg'), 'Only ' + L.length + (L.length === 1 ? ' question was' : ' questions were') + ' found. A quiz needs 4 or 5.' + bad);
    if (L.length <= 5) { if (!free()) return; take(name, L); if (bad) say($('sMsg'), $('sMsg').textContent + bad, true); return; }
    var old = posted(), left = 5; L.forEach(function (x) { x.on = !old[x.q] && left > 0 ? (left--, true) : false; });
    say($('sMsg'), L.length + ' questions found.' + bad, true);
    $('choose').innerHTML = '<b>Choose 4 or 5 questions</b><div class="pk">' + L.map(function (x, i) { return '<label class="ck"><input type="checkbox" value="' + i + '"' + (x.on ? ' checked' : '') + '><span>' + esc(x.q) + (old[x.q] ? '<small>Already posted</small>' : '') + '</span></label>'; }).join('') + '</div><button type="button" class="b1" id="use"></button>';
    $('choose').hidden = false; var u = $('use');
    function count() { var c = $('choose').querySelectorAll('input:checked').length; u.textContent = 'Use these ' + c; u.disabled = c < 4 || c > 5; } count(); $('choose').onchange = count;
    u.onclick = function () { if (free()) take(name, [].map.call($('choose').querySelectorAll('input:checked'), function (c) { return L[+c.value]; })); };
  }
  function answer(r, name) {
    if (r.page) { if (!read().q.every(empty) && !confirm('Post this web page instead of the questions in the form?')) return; page(r.page); Q.put(DR, read()); say($('sMsg'), 'This link is a web page. Add your remark below, then tap Publish.', true); return; }
    if (r.tabs) return got(r.name || name, r.tabs);
    return IMQuizFile.bytes(IMQuizFile.b64(r.b64)).then(function (t) { got(r.name || name, t); });
  }
  function load(d, name, b) { if (b) b.disabled = true; say($('sMsg'), 'Reading…', true); $('choose').hidden = true; IMCloud.adminCall('adminQuizLoad', d).then(function (r) { if (b) b.disabled = false; say($('sMsg'), ''); return answer(r, name); }).catch(function (e) { if (b) b.disabled = false; say($('sMsg'), err(e)); }); }
  function drive() {
    $('dl').innerHTML = '<p class="meta">Loading…</p>';
    IMCloud.adminCall('adminQuizFiles').then(function (r) {
      $('dOpen').hidden = !r.folder; $('dOpen').setAttribute('data-url', r.folder || '');
      $('dl').innerHTML = r.files.length ? r.files.map(function (x) { return '<button type="button" class="fl" data-f="' + esc(x.id) + '"><span>' + esc(x.name) + '</span><small>' + esc(x.kind) + ', ' + new Date(x.t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + '</small></button>'; }).join('') : '<p class="meta">This folder is empty. Put your quiz sheets in it, then tap Refresh.</p>';
    }, function (e) { $('dl').innerHTML = ''; say($('sMsg'), err(e)); });
  }
  $('dRef').onclick = drive; $('dOpen').onclick = function () { openUrl(this.getAttribute('data-url')); };
  $('dl').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) load({ fileId: b.getAttribute('data-f') }, b.querySelector('span').textContent, b); });
  $('uGo').onclick = function () { var u = $('url').value.trim(); if (!/^https:\/\/\S+\.\S+/.test(u)) return say($('sMsg'), 'Paste a link that starts with https://'); load({ link: u }, '', this); };
  $('webX').onclick = function () { page(''); Q.put(DR, read()); };
  $('pick').onclick = function () { $('file').click(); };
  $('file').addEventListener('change', function () {
    var x = this.files[0], me = this; if (!x) return; if (x.size > 3 * 1048576) { me.value = ''; return say($('sMsg'), 'The file is larger than 3 MB.'); }
    say($('sMsg'), 'Reading…', true); var fr = new FileReader(); fr.onerror = function () { say($('sMsg'), 'The file could not be read.'); };
    fr.onload = function () { me.value = ''; IMQuizFile.bytes(new Uint8Array(fr.result)).then(function (t) { got(x.name, t); }).catch(function (e) { say($('sMsg'), err(e)); }); }; fr.readAsArrayBuffer(x);
  });
  $('tpl').onclick = function () {          // a blank sheet with one example row
    var c = 'Question,Option A,Option B,Option C,Option D,Right answer,Remark\r\n"At what temperature does sinter break down most in the upper shaft?",100 to 200 °C,400 to 600 °C,"900 to 1,000 °C","Above 1,400 °C",B,"Hematite turns into magnetite and the grains crack. RDI measures this."\r\n';
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + c], { type: 'text/csv' })); a.download = 'Quiz-blank-sheet.csv'; document.body.appendChild(a); a.click(); a.remove();
  };
  function openUrl(u) { if (window.IMOut) IMOut.open(u); else window.open(u, '_blank'); }

  // ---------- question bank (the tests of the training module)
  var P = (window.PLANTS || []).filter(function (p) { return p.quiz && p.quiz.length; });
  P.forEach(function (p, i) { var o = document.createElement('option'); o.value = i; o.textContent = p.short || p.name; $('subj').appendChild(o); });
  $('fill').onclick = function () {
    var s = $('subj').value, cur = read().q; if (cur.some(function (x) { return !empty(x); }) && !confirm('Replace the questions in the form?')) return;
    var all = []; P.forEach(function (p, i) { if (s === '' || +s === i) p.quiz.forEach(function (q) { if (q.o.length === 4) all.push(q); }); });
    var used = Q.get(USED) || [], fresh = all.filter(function (q) { return used.indexOf(q.q) < 0; }); if (fresh.length < 5) { used = []; fresh = all; }
    for (var i = fresh.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = fresh[i]; fresh[i] = fresh[j]; fresh[j] = t; }
    fresh.slice(0, 5).forEach(function (q, i) { fillQ(i, q); used.push(q.q); }); Q.put(USED, used); Q.put(DR, read()); page(''); say($('sMsg'), 'Filled from the training module. Read each one, change what you like and add your remark.', true);
  };

  // ---------- publish
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var d = read(), m = $('fMsg'), qs = web ? [] : d.q.slice(); if (qs.length && empty(qs[4])) qs.pop();
    for (var i = 0; i < qs.length; i++) {
      var x = qs[i], bad = !x.q ? ['write the question', 'q' + i] : x.o.indexOf('') >= 0 ? ['write option ' + Q.L[x.o.indexOf('')], 'o' + i + x.o.indexOf('')] : x.a < 0 ? ['tap the circle of the right answer', 'o' + i + '0'] : null;
      if (bad) { say(m, 'Question ' + (i + 1) + ': ' + bad[0] + '.'); var el = f[bad[1]]; el.scrollIntoView({ block: 'center' }); if (!el.disabled) el.focus({ preventScroll: true }); return; }
    }
    var done = edit && edit.shows <= now(), t = done ? { opens: edit.opens, shows: edit.shows } : times(d); if (!t) return say(m, 'Choose the day and the time.');
    if (!done && t.shows <= now()) return say(m, 'The answer time is in the past. Choose a later time, or use "Show answers now" in the list.');
    var no = qs.filter(function (x) { return !x.e; }).length;
    if (!confirm((edit ? 'Save the changes to "' : 'Publish "') + (d.title || 'Daily quiz') + (web ? '" with this link?\n' + web : '" with ' + qs.length + ' questions?') + (done ? '' : '\nAnswers show ' + Q.when(t.shows, now()) + '.') + (no ? '\n' + no + (no === 1 ? ' question has' : ' questions have') + ' no remark. You can add it later.' : ''))) return;
    $('pub').disabled = true; say(m, 'Saving…', true);
    IMCloud.adminCall('adminQuizSave', { quizId: edit ? edit.id : '', title: d.title, opens: t.opens, shows: t.shows, q: qs, mark: d.mark, link: web, note: d.note }).then(function () {
      $('pub').disabled = false; var was = edit; Q.put(DR, null); blank(); say($('note'), was ? 'Changes saved.' : t.opens > now() + 60000 ? 'Quiz saved. It opens ' + Q.when(t.opens, now()) + '.' : 'Quiz published. Users can answer it now.', true); window.scrollTo(0, 0); refresh();
    }, function (er) { $('pub').disabled = false; say(m, err(er) + ' Your questions are still in the form.'); });
  });

  // ---------- list
  function find(id) { return list.filter(function (z) { return z.id === id; })[0]; }
  function paint() {
    var t = now();
    $('ql').innerHTML = !list.length ? '<p class="meta">No quiz yet. Write your first one in the form.</p>' : list.map(function (z) {
      var s = z.opens > t ? 'later' : z.shows > t ? 'open' : 'done', no = z.q.map(function (x, i) { return x.e ? 0 : i + 1; }).filter(Boolean), b = function (a, l) { return '<button type="button" class="' + (a === 'del' ? 'bx' : 'b2') + '" data-a="' + a + '">' + l + '</button>'; };
      return '<div class="ql" data-id="' + esc(z.id) + '"><h3>' + esc(z.title) + '</h3><p class="meta" style="margin:6px 0 0!important"><span class="chip ' + s + '">' + (s === 'later' ? 'Not open yet' : s === 'open' ? 'Open' : 'Answers shown') + '</span>' +
        (s === 'later' ? 'Opens ' + Q.when(z.opens, t) + '. ' : '') + (s === 'done' ? 'Shown ' : 'Answers show ') + Q.when(z.shows, t) + '. ' + (z.link ? 'Opens a web page.' : s === 'later' ? '' : z.people === 1 ? '1 person answered.' : z.people + ' people answered.') + '</p>' +
        (no.length ? '<p class="meta warn" style="margin:6px 0 0!important">No remark yet for question ' + no.join(', ') + '.</p>' : '') +
        '<div class="row">' + b('edit', 'Edit or add remarks') + (s !== 'later' && !z.link ? b('res', 'Results') : '') + (s === 'open' ? b('share', 'Tell users') + b('show', 'Show answers now') : '') + b('del', 'Remove') + '</div><div class="res" hidden></div></div>';
    }).join('');
  }
  function refresh() {
    return IMCloud.adminCall('adminQuizList').then(function (r) { list = r.quizzes || []; skew = (r.now || Date.now()) - Date.now(); paint(); talks(); if (r.folder) { $('sheet').hidden = false; $('sheet').href = r.folder; } }, function (e) { $('ql').innerHTML = '<p class="say err">' + esc(err(e)) + '</p>'; });
  }
  $('sheet').addEventListener('click', function (e) { e.preventDefault(); openUrl(this.href); });
  // ---------- feedback from users: waiting ones first
  function talks() {
    var L = []; list.forEach(function (z) { (z.talk || []).forEach(function (x) { L.push([z, x]); }); }); var w = L.filter(function (p) { return !p[1].r; }), d = L.filter(function (p) { return p[1].r; });
    $('tkBox').hidden = !L.length; $('tkN').textContent = w.length ? '(' + w.length + ' waiting)' : '';
    function one(p) { var z = p[0], x = p[1], q = x.n && z.q[x.n - 1];
      return '<div class="ql" data-t="' + esc(x.id) + '" data-id="' + esc(z.id) + '"><p class="meta"><b>' + esc(x.name || x.who) + '</b> · ' + esc(z.title) + ' · ' + esc(x.t) + '</p><p>' + (q ? '<b>Question ' + x.n + ':</b> ' + esc(q.q) + '<br>Right answer now: ' + Q.L[q.a] + ', ' + esc(q.o[q.a]) : 'About the whole quiz') + '</p><div class="tk"><b>User wrote</b><p>' + esc(x.m) + '</p>' + (x.r ? '<b class="rp">Your reply</b><p>' + esc(x.r) + '</p>' : '') + '</div>' +
        (x.r ? '' : '<label class="f">Your reply<textarea rows="2" maxlength="1000"></textarea></label><div class="row"><button type="button" class="b1" data-r>Send reply</button>' + (q ? '<button type="button" class="b2" data-fix>Correct the answer or remark</button>' : '') + '</div><p class="say" role="status"></p>') + '</div>'; }
    $('tkL').innerHTML = w.map(one).join('') + (d.length ? '<details class="old"><summary>Answered<span>' + d.length + '</span></summary>' + d.slice(0, 30).map(one).join('') + '</details>' : '');
  }
  $('tkL').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var box = b.closest('[data-t]'), m = box.querySelector('.say');
    if (b.hasAttribute('data-fix')) return change(find(box.getAttribute('data-id')));
    var t = box.querySelector('textarea').value.trim(); if (!t) return say(m, 'Please write your reply.'); b.disabled = true; say(m, 'Sending…', true);
    IMCloud.adminCall('adminQuizReply', { talkId: box.getAttribute('data-t'), reply: t }).then(function () { say($('note'), 'Reply sent. The user sees it under the question.', true); refresh(); }, function (er) { b.disabled = false; say(m, err(er)); });
  });
  function change(z) { edit = z; $('fT').textContent = 'Change: ' + z.title; $('pub').textContent = 'Save changes'; f.day.min = ''; write({ title: z.title, day: ymd(z.opens), time: hm(z.shows), q: z.q, mark: z.mark, link: z.link, note: z.note }); lock(z.people > 0, z.people); source('write'); plan(); say($('fMsg'), ''); $('formBox').scrollIntoView(); }

  function table(r) {
    var go = r.url ? '<div class="row" style="margin:0 0 8px"><button type="button" class="b2" data-url="' + esc(r.url) + '">Open the answer sheet in Google Drive</button></div>' : '';
    if (!r.rows.length) return go + '<p class="meta">Nobody has answered yet.</p>';
    return go + '<p class="meta">' + r.key.map(function (k, i) { var c = r.rows.filter(function (x) { return x.a[i] === k; }).length; return 'Q' + (i + 1) + ': ' + c + ' of ' + r.rows.length + ' right'; }).join(' · ') + '</p><table><thead><tr><th>Name</th><th>Answered</th><th class="n">Score</th></tr></thead><tbody>' +
      r.rows.map(function (x) { return '<tr><td>' + esc(x.name || x.id) + '<br><small>' + esc(x.id) + '</small></td><td>' + esc(x.t) + '</td><td class="n"><b>' + x.score + ' / ' + r.of + '</b></td></tr>'; }).join('') + '</tbody></table>';
  }
  $('ql').addEventListener('click', function (e) {
    var u = e.target.closest('[data-url]'); if (u) return openUrl(u.getAttribute('data-url'));
    var b = e.target.closest('[data-a]'); if (!b) return; var box = b.closest('[data-id]'), z = find(box.getAttribute('data-id')), a = b.getAttribute('data-a'), out = box.querySelector('.res');
    if (a === 'edit') {                    // read again first: someone may have answered since the list was drawn
      b.disabled = true; refresh().then(function () { b.disabled = false; change(find(z.id) || z); });
    } else if (a === 'res') {
      if (!out.hidden) { out.hidden = true; return; } out.hidden = false; out.innerHTML = '<p class="meta">Loading…</p>';
      IMCloud.adminCall('adminQuizResults', { quizId: z.id }).then(function (r) { out.innerHTML = table(r); }, function (er) { out.innerHTML = '<p class="say err">' + esc(err(er)) + '</p>'; });
    } else if (a === 'share') {
      Q.share('Iron Making quiz', 'New quiz in the Iron Making app: ' + z.title + (z.link ? '' : ', ' + z.q.length + ' questions') + '.\nAnswers and remarks show ' + Q.when(z.shows, now()) + '.\nOpen the app and tap "Daily quiz".\n' + Q.PLAY);
    } else {
      if (!confirm(a === 'show' ? 'Show the right answers and remarks of "' + z.title + '" to everyone now? Nobody can answer after this.' : 'Remove "' + z.title + '" from the app? Users will not see it any more.')) return;
      b.disabled = true; IMCloud.adminCall(a === 'show' ? 'adminQuizShow' : 'adminQuizRemove', { quizId: z.id }).then(function () { if (edit && edit.id === z.id) blank(); say($('note'), a === 'show' ? 'The answers are shown now.' : 'Quiz removed.', true); refresh(); }, function (er) { b.disabled = false; say($('note'), err(er)); window.scrollTo(0, 0); });
    }
  });

  blank(); var dr = Q.get(DR); if (dr && dr.q && (dr.link || dr.q.some(function (x) { return !empty(x); }))) { if (!dr.day || dr.day < ymd(now())) dr.day = ymd(now()); write(dr); say($('fMsg'), 'Your unfinished quiz is back.', true); }
  Q.cloud(function (I) { var ok = !!(I.admin && I.admin()); $('main').hidden = !ok; $('no').hidden = ok; if (ok) refresh(); });
})();
