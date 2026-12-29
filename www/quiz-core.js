/* Daily quiz: shared by the quiz page, the admin page and the first page (6.5.2). */
(function () {
  'use strict';
  var C = 'bf-quiz-cache', PLAY = 'https://play.google.com/store/apps/details?id=com.bfburdenmodel.app';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function cloud(fn) { var n = 0; (function w() { if (window.IMCloud && IMCloud.userCall) fn(IMCloud); else if (++n < 100) setTimeout(w, 100); })(); }
  function when(ms, base) {      // "today at 9:00 am", "tomorrow at 9:00 am", "on Tue 29 Dec at 9:00 am"
    var d = new Date(ms), t = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase(), day = function (x) { x = new Date(x); return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
    var k = Math.round((day(ms) - day(base || Date.now())) / 86400000);
    return (k === 0 ? 'today' : k === 1 ? 'tomorrow' : k === -1 ? 'yesterday' : 'on ' + d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })) + ' at ' + t;
  }
  function err(e) {
    var m = (e && e.message) || String(e);
    if (/old code|Unknown action/i.test(m)) return 'The quiz is not switched on yet. Please check again later.';
    if (/fetch|network|offline|internet|timed? ?out|UnknownHost|Unable to resolve|HTTP 5/i.test(m)) return 'No internet. Connect and try again.';
    return m;
  }
  function me() { var u = get('bf-user'); return u && u.loginId && !u.guest ? u : null; }
  function cached() { var c = get(C), u = me(); return c && u && c.u === u.loginId ? c : null; }
  function load() {
    return new Promise(function (ok, no) {
      cloud(function (I) { I.userCall('quizNow').then(function (r) { var u = me(), c = { u: u && u.loginId, at: Date.now(), skew: (r.now || Date.now()) - Date.now(), quizzes: r.quizzes || [] }; put(C, c); seen(c); ok(c); }, no); });
    });
  }
  function clock(c) { return Date.now() + ((c && c.skew) || 0); }
  function state(z, t) { return z.done || z.shows <= t ? 'done' : z.mine ? 'wait' : 'open'; }
  function seen(c) {             // the phone does not alert again for what the user has already seen on the quiz page
    if (!/quiz\.html$/.test(location.pathname) || !window.Android || !Android.quizSeen) return;
    var t = clock(c), b = null; c.quizzes.forEach(function (z) { var d = z.shows <= t, x = d ? z.shows : z.opens; if (!b || x > b.t) b = { t: x, id: d ? z.id + '-a' : z.id }; });
    if (b) try { Android.quizSeen(b.id); } catch (e) { }
  }
  function share(title, text) { cloud(function () { if (window.Android && Android.share) Android.share(title, text); else if (navigator.share) navigator.share({ title: title, text: text }).catch(function () { }); else if (window.IMOut) IMOut.share(title, text); }); }
  window.IMQuiz = { esc: esc, get: get, put: put, cloud: cloud, when: when, err: err, me: me, cached: cached, load: load, clock: clock, state: state, share: share, PLAY: PLAY, L: ['A', 'B', 'C', 'D'] };
})();
