/* First page: the "Daily quiz" tile. Shows a new quiz, the answer time, or that the answers are ready. */
(function () {
  'use strict';
  function start() {
    var Q = window.IMQuiz, el = document.getElementById('quizTile'); if (!Q || !el || !Q.me()) return;
    var line = document.getElementById('quizLine'), go = document.getElementById('quizGo'), SEEN = 'bf-quiz-cache-home', REP = 'bf-quiz-cache-rep';
    function replies(c) { return c.quizzes.reduce(function (s, x) { return s + (x.talk || []).filter(function (k) { return k.r; }).length; }, 0); }
    function paint(c) {
      if (!c || !c.quizzes.length) return;
      var t = Q.clock(c), z = c.quizzes.filter(function (x) { return Q.state(x, t) !== 'done'; })[0], d = c.quizzes.filter(function (x) { return x.shows <= t; })[0], hot = false;
      if (z && !z.mine) { line.textContent = 'New: ' + z.title + (z.link ? '' : ' · ' + z.q.length + ' questions'); go.textContent = 'Play ›'; hot = true; }
      else if (d && t - d.shows < 3 * 86400000 && Q.get(SEEN) !== d.id) { line.textContent = d.mine ? 'Your result: ' + d.score + ' of ' + d.q.length + ' right. See the remarks' : 'Answers and remarks are ready: ' + d.title; go.textContent = 'See ›'; hot = true; }
      else if (replies(c) > (Q.get(REP) || 0)) { line.textContent = 'The admin replied to your quiz feedback'; go.textContent = 'See ›'; hot = true; }
      else if (z) { line.textContent = (z.marks ? z.score + ' of ' + z.q.length + ' right. ' : '') + 'Answers show ' + Q.when(z.shows, t); go.textContent = 'Open ›'; }
      el.classList.toggle('hot', hot);
      el.onclick = function () { if (d) Q.put(SEEN, d.id); Q.put(REP, replies(c)); };
    }
    var c = Q.cached(); paint(c);
    if (!c || Date.now() - c.at > 5 * 60000) setTimeout(function () { Q.load().then(paint, function () { }); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
