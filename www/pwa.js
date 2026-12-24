/* Installable desktop app (6.3.7): registers the offline cache and keeps the browser's install offer for install.html. */
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    try { navigator.serviceWorker.register('sw.js'); } catch (e) { }
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__imInstall = e; document.dispatchEvent(new Event('im-can-install')); });
  window.addEventListener('appinstalled', function () { window.__imInstall = null; try { localStorage.setItem('im.installed', '1'); } catch (x) { } document.dispatchEvent(new Event('im-installed')); });
})();
/* 6.4.9 · website only: the Sinter and Coke pages are hosted in ../app/ (in the phone and desktop apps they sit next to www/). */
(function () {
  var here = location.pathname, i = here.lastIndexOf('/www/'); if (i < 0 || /\/app\/www\//.test(here) || !/^https?:$/.test(location.protocol)) return;
  var root = location.origin + here.slice(0, i + 1);
  function to(h) {
    var m = String(h).match(/^ironmakingapk:\/\/(\w+)/);
    if (m) return m[1] === 'sinter' ? root + 'app/index.html' : m[1] === 'coke' ? root + 'app/xco/index.html' : root + 'www/index.html';
    if (h.indexOf(root) !== 0) return h;
    var r = h.slice(root.length);
    return /^(index\.html|xco\/|sinter[\w-]*\.html|how-sinter\.html)/.test(r) ? root + 'app/' + r : h;
  }
  function fix(e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a) { var n = to(/^ironmakingapk:/.test(a.getAttribute('href')) ? a.getAttribute('href') : a.href); if (n !== a.href) a.setAttribute('href', n); } }
  window.addEventListener('click', fix, true); window.addEventListener('auxclick', fix, true);
})();
