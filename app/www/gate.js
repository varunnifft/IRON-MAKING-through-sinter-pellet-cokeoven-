/* First thing on every page: no saved login on this device -> the login page. Guest use is no longer allowed (5.9).
   Then loads the cloud sync (Google Drive of the admin) in the background. */
(function () {
  // 6.5.1, once: saved furnace data keeps working under the new storage and material names
  try {
    if (!localStorage.getItem('im.mig651')) {
      var ks = [], i, k, NEW = 'im_bf_burden_v1', LNK = 'im-calc-link';
      for (i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i));
      for (i = 0; i < ks.length; i++) {
        k = ks[i];
        if (/^[a-z]+_bf_burden_v1$/.test(k) && k !== NEW) {
          var t = localStorage.getItem(k) || '';
          t = t.replace(/"TA[A-Z]A"/g, '"ORE1"').replace(/"APH[A-Z]+"/g, '"ORE2"').replace(/"ACC_[A-Z]{6}"/g, '"ACC1"').replace(/"[A-Z]{3}_ACC"/g, '"ACC2"');
          if (!localStorage.getItem(NEW)) localStorage.setItem(NEW, t);
          localStorage.removeItem(k);
        } else if (/^bf\d+-link$/.test(k)) {
          if (!localStorage.getItem(LNK)) localStorage.setItem(LNK, localStorage.getItem(k));
          localStorage.removeItem(k);
        }
      }
      localStorage.setItem('im.mig651', '1');
    }
  } catch (e) { }
  var u = null;
  try { u = JSON.parse(localStorage.getItem('bf-user') || 'null'); } catch (e) { }
  if (u && u.guest) { try { localStorage.removeItem('bf-user'); } catch (e) { } u = null; }
  var me = document.currentScript, base = me && me.src ? me.src.replace(/gate\.js(\?.*)?$/, '') : '';
  if (!u || !u.loginId) { location.replace(base + 'auth.html'); return; }
  if (document.readyState === 'loading') document.write('<script src="' + base + 'licence-gate.js"><\/script>');   // paid copies: licence check before the page shows
  ['cloud-config.js', 'im-cloud.js', 'im-out.js', 'upd-notify.js', 'im-report.js'].forEach(function (f) { var s = document.createElement('script'); s.src = base + f; s.async = false; document.head.appendChild(s); });
})();
