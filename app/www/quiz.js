/* Daily quiz, user page: answer once, see the answers and the admin's remarks the next day. */
(function () {
  'use strict';
  var Q = IMQuiz, esc = Q.esc, $ = function (i) { return document.getElementById(i); }, SEL = 'bf-quiz-cache-sel', data = null, busy = false, timer = 0;
  function say(t, ok) { $('note').textContent = t || ''; $('note').className = 'say' + (t ? (ok ? ' ok' : ' err') : ''); }
  function n(k, w) { return k + ' ' + w + (k === 1 ? '' : 's'); }
  function people(z) { return z.people === 1 ? '1 person has answered' : z.people + ' people have answered'; }

  function openCard(z, t) {
    var s = (Q.get(SEL) || {})[z.id] || [];
    return '<section class="box" data-z="' + esc(z.id) + '"><h2>' + esc(z.title) + '</h2><p class="meta">' + n(z.q.length, 'question') + '. Answers show ' + Q.when(z.shows, t) + '.' + (z.people ? ' ' + people(z) + '.' : '') + '</p><form novalidate>' +
      z.q.map(function (q, i) {
        return '<div class="qz" role="radiogroup" aria-labelledby="h' + esc(z.id) + i + '"><h3 id="h' + esc(z.id) + i + '"><i>' + (i + 1) + '</i><span>' + esc(q.q) + '</span></h3>' +
          q.o.map(function (o, k) { return '<label class="op"><input type="radio" name="q' + i + '" value="' + k + '"' + (s[i] === k ? ' checked' : '') + '><span>' + esc(o) + '</span></label>'; }).join('') + '</div>';
      }).join('') +
      '<button type="submit" class="b1 wide">Send my answers</button><p class="say" role="status"></p><p class="meta" style="margin-top:8px!important">You can send once. Your name, login ID and answers go to the app admin.</p></form></section>';
  }
  function row(cls, mark, text, tag) { return '<div class="op ' + cls + '"><span class="mk" aria-hidden="true">' + mark + '</span><span>' + esc(text) + '</span>' + (tag ? '<em>' + tag + '</em>' : '') + '</div>'; }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'a web page'; } }
  function linkCard(z, t) {
    return '<section class="box"><h2>' + esc(z.title) + '</h2><p>This quiz opens on ' + esc(host(z.link)) + '. The admin\'s remarks show here ' + Q.when(z.shows, t) + '.</p><button type="button" class="b1 wide" data-open="' + esc(z.link) + '">Open the quiz</button></section>';
  }
  function waitCard(z, t) {
    return '<section class="box"><h2>' + esc(z.title) + '</h2>' + (z.marks ? '<div class="score"><b>' + z.score + ' / ' + z.q.length + '</b><span>' + (z.score === z.q.length ? 'All right. Excellent work.' : 'Your answers are marked right or wrong below.') + '</span></div>' : '') + '<div class="wait">' + (z.marks ? '' : '<b>Your answers are sent.</b> ') + 'The right answers and the admin\'s remarks show ' + Q.when(z.shows, t) + '.</div>' + (z.people ? '<p class="meta">' + people(z) + '.</p>' : '') +
      z.q.map(function (q, i) { return '<div class="qz"><h3><i>' + (i + 1) + '</i><span>' + esc(q.q) + '</span></h3>' + (!z.marks ? row('mine', '●', q.o[z.mine[i]], 'Your answer') : z.marks[i] ? row('good', '✓', q.o[z.mine[i]], 'Right') : row('bad', '✕', q.o[z.mine[i]], 'Wrong')) + '</div>'; }).join('') + '</section>';
  }
  // feedback after the answers show: "I do not agree" on one question, or about the whole quiz (n = 0). Only the admin sees it.
  function talk(z, n) {
    return (z.talk || []).filter(function (x) { return x.n === n; }).map(function (x) { return '<div class="tk"><b>You wrote</b><p>' + esc(x.m) + '</p>' + (x.r ? '<b class="rp">Admin\'s reply</b><p>' + esc(x.r) + '</p>' : '<small>Waiting for the admin\'s reply.</small>') + '</div>'; }).join('') +
      '<button type="button" class="lk" data-talk="' + n + '" data-q="' + esc(z.id) + '">' + (n ? 'Do you disagree? Tell the admin' : 'Give feedback on this quiz') + '</button>';
  }
  function doneBody(z) {
    if (z.link) return '<div class="rem"><b>Admin\'s remark</b><p>' + esc(z.note || 'No remark for this quiz.') + '</p></div><div class="row"><button type="button" class="b2" data-open="' + esc(z.link) + '">Open the quiz page</button></div>' + '<div class="qz">' + talk(z, 0) + '</div>';
    return (z.mine ? '<div class="score"><b>' + z.score + ' / ' + z.q.length + '</b><span>' + (z.score === z.q.length ? 'All right. Excellent work.' : z.score * 2 >= z.q.length ? 'Good work. Read the remarks below.' : 'Read the remarks below and try the next quiz.') + '</span></div><div class="row" style="margin:0 0 8px"><button type="button" class="b2" data-share="' + esc(z.id) + '">Share my score</button></div>' : '<p class="meta">You did not answer this quiz.</p>') +
      z.q.map(function (q, i) {
        var m = z.mine ? z.mine[i] : -1;
        return '<div class="qz"><h3><i>' + (i + 1) + '</i><span>' + esc(q.q) + '</span></h3>' +
          q.o.map(function (o, k) { return k === q.a ? row('good', '✓', o, m === k ? 'Right: your answer' : 'Right answer') : k === m ? row('bad', '✕', o, 'Your answer') : row('', '', o, ''); }).join('') +
          (q.e || z.people ? '<div class="rem">' + (q.e ? '<b>Admin\'s remark</b><p>' + esc(q.e) + '</p>' : '') + (z.people && z.right ? '<small>' + z.right[i] + ' of ' + z.people + ' got this right.</small>' : '') + '</div>' : '') + talk(z, i + 1) + '</div>';
      }).join('') + '<div class="qz">' + talk(z, 0) + '</div>';
  }
  function paint() {
    var c = data, t = Q.clock(c), L = c ? c.quizzes : [], live = [], old = [], h = '';
    L.forEach(function (z) { var s = Q.state(z, t); if (s === 'done') { if (z.done) old.push(z); } else live.push([z, s]); });
    if (!L.length) h = '<section class="box"><h2>No quiz yet</h2><p>The first quiz will appear here. You can practise now with the tests in the training module.</p><div class="row"><a class="b2" style="display:inline-flex;align-items:center;text-decoration:none" href="training/index.html">Open the training module</a></div></section>';
    else if (!live.length) h = '<div class="wait">No quiz is open now. Look at the last answers while you wait for the next one.</div>';
    h += live.map(function (x) { return x[0].link ? linkCard(x[0], t) : x[1] === 'open' ? openCard(x[0], t) : waitCard(x[0], t); }).join('');
    if (old.length) h += '<section class="box"><h2>Answers: ' + esc(old[0].title) + '</h2>' + doneBody(old[0]) + '</section>';
    if (old.length > 1) h += '<section class="box"><h2>Older quizzes</h2>' + old.slice(1).map(function (z) { return '<details class="old"><summary>' + esc(z.title) + '<span>' + (z.link ? '' : z.mine ? z.score + ' / ' + z.q.length : 'Not answered') + '</span></summary>' + doneBody(z) + '</details>'; }).join('') + '</section>';
    $('list').innerHTML = h;
    // when the answer time comes while the page is open, fetch the answers
    clearTimeout(timer); var next = live.map(function (x) { return x[0].shows - t; }).filter(function (d) { return d > 0; }).sort(function (a, b) { return a - b; })[0];
    if (next && next < 86400000) timer = setTimeout(refresh, next + 1500);
  }
  function refresh() {
    if (busy) return; busy = true; if (!data) say('Loading the quiz…', true);
    Q.load().then(function (c) { busy = false; data = c; say(''); paint(); }, function (e) { busy = false; say(Q.err(e) + (data ? ' Showing the last quiz saved on this device.' : '')); if (!data) $('list').innerHTML = '<div class="row"><button type="button" class="b2" id="again">Try again</button></div>'; });
  }
  $('list').addEventListener('change', function (e) {
    var f = e.target.closest('[data-z] form'); if (!f) return; var id = f.closest('[data-z]').getAttribute('data-z'), s = Q.get(SEL) || {}, a = s[id] || [];
    a[+e.target.name.slice(1)] = +e.target.value; s = {}; s[id] = a; Q.put(SEL, s);
  });
  $('list').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target; if (!f.closest('[data-z]')) return; var id = f.closest('[data-z]').getAttribute('data-z'), z = data.quizzes.filter(function (x) { return x.id === id; })[0], b = f.querySelector('button'), m = f.querySelector('.say');
    var a = z.q.map(function (q, i) { var r = f.querySelector('input[name=q' + i + ']:checked'); return r ? +r.value : -1; }), miss = a.indexOf(-1);
    if (miss >= 0) { m.className = 'say err'; m.textContent = 'Please answer question ' + (miss + 1) + '.'; f.querySelectorAll('.qz')[miss].scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    b.disabled = true; m.className = 'say ok'; m.textContent = 'Sending…';
    IMCloud.userCall('quizAnswer', { quizId: id, a: a }).then(function (r) {
      Q.put(SEL, null); if (!r.already) { z.mine = a; if (r.marks) { z.marks = r.marks; z.score = r.score; } z.people = (z.people || 0) + 1; Q.put('bf-quiz-cache', data); }
      paint(); window.scrollTo(0, 0); if (r.already) say('You have already answered this quiz. Your first answers count.', true); refresh();
    }, function (er) { b.disabled = false; m.className = 'say err'; m.textContent = Q.err(er) + ' Your choices are kept.'; });
  });
  document.addEventListener('click', function (e) {
    if (e.target.id === 'again') return refresh();
    var w = e.target.closest('[data-open]'); if (w) { if (window.IMOut) IMOut.open(w.getAttribute('data-open')); else window.open(w.getAttribute('data-open'), '_blank'); return; }
    var k = e.target.closest('[data-talk]'); if (k) {
      var n = +k.getAttribute('data-talk'), d = document.createElement('form'); d.className = 'tkf'; d.noValidate = true;
      d.innerHTML = '<label class="f">' + (n ? 'Why do you disagree with question ' + n + '?' : 'Your feedback on this quiz') + '<textarea rows="3" maxlength="1000"></textarea></label><p class="meta" style="margin:6px 0 0!important">Only the admin sees this, with your name and login ID.</p><div class="row"><button type="submit" class="b1">Send to admin</button><button type="button" class="b2" data-no>Cancel</button></div><p class="say" role="status"></p>';
      k.hidden = true; k.parentNode.insertBefore(d, k.nextSibling); var a = d.querySelector('textarea'), m = d.querySelector('.say'), b = d.querySelector('.b1'); a.focus();
      d.querySelector('[data-no]').onclick = function () { d.remove(); k.hidden = false; };
      d.onsubmit = function (ev) {
        ev.preventDefault(); ev.stopPropagation(); var t = a.value.trim(); if (t.length < 3) { m.className = 'say err'; m.textContent = 'Please write your message.'; return; }
        b.disabled = true; m.className = 'say ok'; m.textContent = 'Sending…';
        IMCloud.userCall('quizTalk', { quizId: k.getAttribute('data-q'), n: n, text: t }).then(function () {
          var z = data.quizzes.filter(function (x) { return x.id === k.getAttribute('data-q'); })[0], box = document.createElement('div'); (z.talk = z.talk || []).push({ n: n, m: t, r: '' }); Q.put('bf-quiz-cache', data);
          box.className = 'tk'; box.innerHTML = '<b>You wrote</b><p>' + esc(t) + '</p><small>Sent. The admin\'s reply will show here.</small>'; d.replaceWith(box); k.hidden = false;
        }, function (er) { b.disabled = false; m.className = 'say err'; m.textContent = Q.err(er); });
      };
      return;
    }
    var s = e.target.closest('[data-share]'); if (!s) return; var z = data.quizzes.filter(function (x) { return x.id === s.getAttribute('data-share'); })[0];
    Q.share('Iron Making quiz', 'I scored ' + z.score + ' of ' + z.q.length + ' in the Iron Making quiz "' + z.title + '". Try the next one in the free app: ' + Q.PLAY);
  });
  Q.cloud(function (I) { if (I.admin && I.admin()) $('adm').hidden = false; });
  if (!Q.me()) { $('list').innerHTML = '<section class="box"><h2>Log in to play</h2><p>The quiz needs your own login, so your score is kept for you.</p><div class="row"><a class="b1" style="display:inline-flex;align-items:center;text-decoration:none" href="auth.html">Log in</a></div></section>'; return; }
  data = Q.cached(); if (data) paint(); refresh();
  document.addEventListener('visibilitychange', function () { if (!document.hidden && data && Date.now() - data.at > 5 * 60000 && !Q.get(SEL)) refresh(); });
})();
