/* TPM & equipment preventive: the link between this section and the Iron Making app
   (share, copy, voice where the device has one, and the phone's back button). */
(function () {
  'use strict';
  // ---- share and copy
  window.EPA = {
    shareText: function (title, text) {
      if (window.IMOut && IMOut.share) { IMOut.share(title, text); return; }
      if (window.Android && Android.share) { Android.share(title, text); return; }
      if (navigator.share) { navigator.share({ title: title, text: text }).catch(function () { }); return; }
      window.EPA.copy(text);
    },
    copy: function (text) {
      function old() { var a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;left:-99px;top:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) { } a.remove(); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { }, old); else old();
    }
  };
  // ---- voice buttons only where the device can speak
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    var s = document.createElement('style'); s.textContent = '#flv,#fvo,[data-tq=flv],[data-tp^="film:"]{display:none!important}'; document.head.appendChild(s);
  }
  // ---- back: each screen opened adds one step, so the phone's back button goes one screen back and then to the first page
  var depth = (history.state && history.state.tpm) || 0, popping = false;
  function prevIsHome() { try { var n = JSON.parse(sessionStorage.getItem('im.nav') || '[]'); return n.length > 0 && n[n.length - 1] !== location.pathname; } catch (e) { return false; } }
  function leave(d) {
    var home = location.href.replace(/tpm\/[^\/]*$/, 'index.html');
    if (!prevIsHome() || history.length < d + 2) { location.replace(home); return; }
    history.go(-(d + 1));
    setTimeout(function () { if (!document.hidden) location.replace(home); }, 900);
  }
  window.tpmLeave = function () { leave(depth); };
  window.tpmDepth = function (n) {
    if (popping) return;
    while (depth < n - 1) { depth++; try { history.pushState({ tpm: depth }, ''); } catch (e) { return; } }
  };
  window.addEventListener('popstate', function (e) {
    var d = (e.state && e.state.tpm) || 0;
    if (d > depth) { depth = d; return; }                     // forward on a computer
    depth = d; popping = true; var moved = false;
    try { moved = !!(window.epaBack && window.epaBack()); } finally { popping = false; }
    if (moved) window.tpmDepth(window.tpmStack ? window.tpmStack() : 1); else leave(depth);
  });
})();
