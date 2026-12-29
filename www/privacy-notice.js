/* First page, once per device: what the app sends, and the choice about online backup (6.5.1). Nothing is backed up before a yes. */
(function () {
  'use strict';
  function start() {
    var link = document.getElementById('privL'), u = window.BFAuth && BFAuth.user(), n = 0;
    if (!u || u.guest) return;
    (function wait() {
      if (!window.IMCloud || !IMCloud.choice) { if (++n < 100) setTimeout(wait, 100); return; }
      if (link && IMCloud.choice() === 'yes') link.textContent = 'Online backup is on · Privacy';
      if (!IMCloud.choice()) show(link);
    })();
  }
  function show(link) {
    var s = document.createElement('style');
    s.textContent = '.pn-bg{position:fixed;inset:0;z-index:2147483400;display:flex;align-items:flex-end;justify-content:center;background:rgba(2,8,16,.78)}' +
      '.pn{width:min(560px,100%);max-height:92vh;overflow:auto;box-sizing:border-box;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));border-radius:20px 20px 0 0;background:#0b1f38;border:1px solid #2b4a6e;border-bottom:0;color:#cfdcea;font:15.5px/1.5 var(--f-body)}' +
      '@media(min-width:620px){.pn-bg{align-items:center}.pn{border-radius:20px;border-bottom:1px solid #2b4a6e}}' +
      '.pn h2{margin:0 0 8px;font:700 25px/1.15 var(--f-display);letter-spacing:.02em;color:#fff;text-transform:none}.pn p{margin:8px 0}.pn b{color:#fff}.pn ul{margin:8px 0;padding-left:20px}.pn li{margin:5px 0}.pn a{color:#8fd3ff}' +
      '.pn .q{margin:14px 0 0;padding:14px;border-radius:14px;background:rgba(4,12,23,.6);border:1px solid #2b4a6e}.pn .q h3{margin:0 0 4px;font:700 17px/1.3 var(--f-body);color:#ffd9a8;letter-spacing:0;text-transform:none}' +
      '.pn .r{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}@media(max-width:380px){.pn .r{grid-template-columns:1fr}}.pn button{min-height:50px;padding:8px 10px;border-radius:12px;border:1px solid #ffb547;background:none;color:#ffd9a8;font:700 15.5px/1.2 var(--f-body);cursor:pointer}' +
      '.pn button:focus-visible,.pn a:focus-visible{outline:3px solid #3cc6c4;outline-offset:2px}';
    document.head.appendChild(s);
    var d = document.createElement('div'); d.className = 'pn-bg';
    d.innerHTML = '<div class="pn" role="dialog" aria-modal="true" aria-labelledby="pnT"><h2 id="pnT">Your data, your choice</h2>' +
      '<ul><li>Your work, the files you pick and your reports <b>stay on this device</b>.</li>' +
      '<li>The app owner, Niteen Kumar, keeps your name, email, mobile, company and login ID, and records when you open the app, to run your account.</li>' +
      '<li>Older versions also copied picked files, reports and saved inputs to the app owner’s Google Drive. This has stopped. You can <a href="privacy.html">ask to delete old copies</a>.</li></ul>' +
      '<div class="q"><h3>Do you want an online backup of your saved inputs?</h3>' +
      '<p>It goes to the app owner’s Google Drive with your name, login ID and email, and the app owner can see it. It helps if you change your phone. Do not back up your company’s confidential data unless your company allows it.</p>' +
      '<div class="r"><button type="button" data-v="yes">Yes, back up online</button><button type="button" data-v="no">No, keep it on this device</button></div></div>' +
      '<p>You can change this any time under <b>Privacy and your data</b> on this page. <a href="privacy.html#policy">Privacy policy</a> · <a href="privacy.html#terms">Terms</a></p></div>';
    document.body.appendChild(d);
    var keep = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) return;
      var v = IMCloud.setChoice(b.getAttribute('data-v')); document.documentElement.style.overflow = keep; d.remove();
      if (link && v === 'yes') link.textContent = 'Online backup is on · Privacy';
      if (window.IMOut) IMOut.toast(v === 'yes' ? 'Online backup is on.' : 'Your work stays on this device.');
    });
    var f = d.querySelector('.pn'); f.tabIndex = -1; f.style.outline = 'none'; try { f.focus({ preventScroll: true }); } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
