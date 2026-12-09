/* First thing on every page: no saved login on this device -> the login page. Guest use is no longer allowed (5.9).
   Then loads the cloud sync (Google Drive of the admin) in the background. */
(function () {
  var u = null;
  try { u = JSON.parse(localStorage.getItem('bf-user') || 'null'); } catch (e) { }
  if (u && u.guest) { try { localStorage.removeItem('bf-user'); } catch (e) { } u = null; }
  var me = document.currentScript, base = me && me.src ? me.src.replace(/gate\.js(\?.*)?$/, '') : '';
  if (!u || !u.loginId) { location.replace(base + 'auth.html'); return; }
  if (document.readyState === 'loading') document.write('<script src="' + base + 'licence-gate.js"><\/script>');   // paid copies: licence check before the page shows
  ['cloud-config.js', 'im-cloud.js', 'im-out.js', 'upd-notify.js', 'im-report.js'].forEach(function (f) { var s = document.createElement('script'); s.src = base + f; s.async = false; document.head.appendChild(s); });
})();
