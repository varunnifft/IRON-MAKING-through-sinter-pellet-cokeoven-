/* Privacy and your data: online backup on/off, delete online copies, delete account. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var u = window.BFAuth && BFAuth.user(); if (u && u.guest) u = null;
  if (!u) $('up').href = 'auth.html';
  function say(el, t, ok) { el.textContent = t || ''; el.className = 'say' + (t ? (ok ? ' ok' : ' err') : ''); }
  function plain(e) { var m = (e && e.message) || String(e); return /Failed to fetch|network|NetworkError|timed? ?out|no internet|offline|UnknownHost/i.test(m) ? 'No internet. Connect and try again.' : m; }

  // ---- online backup
  function paint() {
    var on = window.IMCloud && IMCloud.choice() === 'yes';
    $('bk').className = 'sw' + (on ? ' on' : '');
    $('bkT').textContent = on ? 'Online backup is on' : 'Online backup is off';
    $('bkS').textContent = on ? 'Your saved inputs are copied to the app owner’s Google Drive when they change.' : 'Saved inputs stay only on this device.';
    $('bkB').textContent = on ? 'Turn off' : 'Turn on'; $('bkB').setAttribute('aria-pressed', on ? 'true' : 'false');
    if (!u) { $('bkB').disabled = true; $('delBk').hidden = true; $('bkS').textContent = 'Log in to use online backup.'; }
  }
  $('bkB').onclick = function () {
    var on = IMCloud.choice() !== 'yes'; IMCloud.setChoice(on ? 'yes' : 'no'); paint();
    say($('bkMsg'), on ? 'Backup is on.' : 'Backup is off. Nothing more is copied. To remove the copy already online, tap "Delete my online copies".', true);
  };

  // ---- a request that reaches the app owner's list of queries (with a reference), or his email
  function request(what, id, email) {
    var m = 'DELETE ' + what + ' (request from the app)\nLogin ID: ' + id + '\nEmail: ' + (email || 'not given');
    var d = { name: (u && u.name) || id, company: (u && u.company) || '', topic: 'Account / login', message: m, phone: (u && u.mobile) || '', email: email || '', app: 'Iron Making ' + (window.BF_APP_VERSION || '') };
    var p = !window.IMCloud || !IMCloud.configured() ? Promise.reject(new Error('The server link is not set up.'))
      : u ? IMCloud.userCall('feedback', d).catch(function () { return IMCloud.call('feedback', d); }) : IMCloud.call('feedback', d);
    return p.then(function (r) { return { ref: r.ref || '' }; });
  }
  function mail(what, id) {
    var h = 'mailto:' + (window.BF_ADMIN_EMAIL || 'varunnifft@gmail.com') + '?subject=' + encodeURIComponent('Delete my account') + '&body=' + encodeURIComponent('DELETE ' + what + '\nLogin ID: ' + id);
    if (window.IMOut) IMOut.open(h); else location.href = h;
  }

  $('delBk').onclick = function () {
    var b = this; if (!confirm('Ask the app owner to delete your online backup, and the files and reports copied by older versions? Your login stays. Backup is switched off.')) return;
    b.disabled = true; say($('bkMsg'), 'Sending…', true); IMCloud.setChoice('no'); paint();
    request('ONLINE COPIES', u.loginId, u.email).then(function (r) { say($('bkMsg'), 'Request sent' + (r.ref ? ' (reference ' + r.ref + ')' : '') + '. Your online copies are deleted within 30 days.', true); },
      function (e) { b.disabled = false; say($('bkMsg'), plain(e) + ' You can also email ' + (window.BF_ADMIN_EMAIL || 'varunnifft@gmail.com') + '.'); });
  };

  // ---- delete account
  var f = $('delF');
  if (u) { $('delWho').innerHTML = 'You are logged in as <b></b>.'; $('delWho').querySelector('b').textContent = u.loginId; $('lId').hidden = true; f.elements.id.value = u.loginId; }
  else $('delWho').hidden = true;
  function ready() { $('delB').disabled = !(f.elements.ok.checked && f.elements.id.value.trim()); }
  f.addEventListener('input', ready); f.addEventListener('change', ready);
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if ($('delB').disabled) return;
    if (u && u.cloudAdmin) return say($('delMsg'), 'The admin login cannot be deleted from here.');
    var id = f.elements.id.value.trim(), pw = f.elements.pw.value, em = (u && u.email) || (/@/.test(id) ? id : '');
    if (!confirm('Delete the account ' + id + '? This cannot be undone.')) return;
    $('delB').disabled = true; say($('delMsg'), 'Deleting…', true);
    // the login itself is removed at once when the password is given; everything else kept online goes with the request
    var first = pw ? BFAuth.call('deleteAccount', { loginId: id, password: pw }).then(function () { return true; }, function (er) { if (/unknown action/i.test(er.message)) return false; throw er; }) : Promise.resolve(false);
    first.then(function (gone) {
      return request('ACCOUNT' + (gone ? ' (login already removed; delete backup, files, reports, messages and the register row)' : ''), id, em).then(function (r) { return { gone: gone, ref: r.ref }; }, function (er) { if (!gone) throw er; return { gone: gone, ref: '', mail: true }; });
    }).then(function (r) {
      if (window.IMCloud) IMCloud.setChoice('no');
      f.hidden = true; $('delDone').hidden = false;
      $('ddT').textContent = r.gone ? 'Your login is deleted.' : 'Your request to delete the account is sent.';
      $('ddS').textContent = r.mail ? 'The request to delete your online copies could not be sent. Please email ' + (window.BF_ADMIN_EMAIL || 'varunnifft@gmail.com') + ' from the address on your account.'
        : 'Everything kept online for this account is deleted within 30 days.' + (r.ref ? ' Reference: ' + r.ref + '.' : '');
      if (r.mail) mail('ACCOUNT', id);
      $('delete').scrollIntoView({ block: 'start' });
    }, function (er) { ready(); say($('delMsg'), plain(er) + ' You can also email ' + (window.BF_ADMIN_EMAIL || 'varunnifft@gmail.com') + '.'); });
  });
  function out(erase) {
    if (window.BFAuth) BFAuth.signOut();
    if (erase) { try { localStorage.clear(); sessionStorage.clear(); } catch (e) { } try { if (window.indexedDB && indexedDB.databases) indexedDB.databases().then(function (L) { L.forEach(function (d) { indexedDB.deleteDatabase(d.name); }); }); } catch (e) { } }
    setTimeout(function () { location.replace('auth.html'); }, erase ? 400 : 0);
  }
  $('ddErase').onclick = function () { if (confirm('Erase all inputs, plans and settings saved by Iron Making on this device?')) out(true); };
  $('ddKeep').onclick = function () { out(false); };
  paint(); ready();
  if (location.hash === '#delete' || location.hash === '#terms' || location.hash === '#policy') setTimeout(function () { var t = $(location.hash.slice(1)); if (t) t.scrollIntoView(); }, 50);
})();
