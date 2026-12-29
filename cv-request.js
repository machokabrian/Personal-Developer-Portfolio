/* ===== Request-my-CV form - FINAL with WhatsApp + Email ===== */
(function () {
  'use strict';
  var CONFIG = {
    endpoint: 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE', // Optional later
    whatsapp: '254716635052',
    email: 'machokabrian0@gmail.com',
    minSeconds: 3,
    cooldownSeconds: 60
  };

  var css = ''
    + '.cvr-backdrop{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:1rem;background:rgba(0,0,0,.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}'
    + '.cvr-backdrop[hidden]{display:none}'
    + '.cvr-box{position:relative;width:min(440px,100%);max-height:calc(100dvh - 2rem);overflow:auto;background:#0e0e11;border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:1.4rem;color:#f4f4f5;font-family:Poppins,system-ui,sans-serif;box-shadow:0 30px 90px rgba(0,0,0,.75)}'
    + '.cvr-box h3{font-size:1.25rem;margin:0 2rem .4rem 0}'
    + '.cvr-box p{color:#9a9aa5;font-size:.88rem;line-height:1.6;margin:0 0 1rem}'
    + '.cvr-box label{display:block;font-size:.78rem;color:#d4d4d8;margin:.7rem 0 .25rem}'
    + '.cvr-box input{width:100%;padding:.75rem .85rem;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:#131316;color:#f4f4f5;font:inherit;font-size:.95rem;box-sizing:border-box}'
    + '.cvr-box input:focus{outline:2px solid #e0b341;outline-offset:1px}'
    + '.cvr-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0!important}'
    + '.cvr-x{position:absolute;top:.8rem;right:.8rem;width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:#131316;color:#fff;font-size:1.2rem;line-height:1;cursor:pointer}'
    + '.cvr-actions{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-top:1.1rem}'
    + '.cvr-submit{padding:.9rem .5rem;border:0;border-radius:12px;background:linear-gradient(135deg,#e0b341,#c99a2e);color:#111;font:600 .9rem Poppins,system-ui,sans-serif;cursor:pointer}'
    + '.cvr-email{padding:.9rem .5rem;border-radius:12px;background:rgba(255,255,255,.06);color:#fff;border:1px solid rgba(255,255,255,.18);font:600 .9rem Poppins,system-ui,sans-serif;cursor:pointer}'
    + '.cvr-email:hover{border-color:#e0b341;color:#e0b341}'
    + '.cvr-submit:disabled,.cvr-email:disabled{opacity:.6;cursor:default}'
    + '.cvr-msg{margin:.9rem 0 0!important;font-size:.85rem!important;min-height:1.2em}'
    + '.cvr-msg.ok{color:#25d366!important}.cvr-msg.err{color:#ff6b6b!important}'
    + '@media(max-width:380px){.cvr-actions{grid-template-columns:1fr}}';

  var openedAt = 0, modal, form, msg, lastFocus = null, method = 'whatsapp';

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    modal = document.createElement('div');
    modal.className = 'cvr-backdrop'; modal.hidden = true;
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'cvrTitle');
    modal.innerHTML = ''
      + '<form class="cvr-box" novalidate>'
      +   '<button type="button" class="cvr-x" aria-label="Close">&times;</button>'
      +   '<h3 id="cvrTitle">Request my CV</h3>'
      +   '<p>To protect my privacy, my CV is shared on request. Tell me who you are and I will email it to you once I approve.</p>'
      +   '<label for="cvrName">Your name</label><input id="cvrName" name="name" required maxlength="80" autocomplete="name">'
      +   '<label for="cvrEmail">Your email</label><input id="cvrEmail" name="email" type="email" required maxlength="120" autocomplete="email" inputmode="email">'
      +   '<label for="cvrPurpose">Company or reason</label><input id="cvrPurpose" name="purpose" maxlength="160" placeholder="e.g. hiring for a junior developer role">'
      +   '<input class="cvr-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'
      +   '<div class="cvr-actions">'
      +     '<button class="cvr-submit" type="submit" data-method="whatsapp">💬 WhatsApp</button>'
      +     '<button class="cvr-email" type="submit" data-method="email">✉️ Email</button>'
      +   '</div>'
      +   '<p class="cvr-msg" role="status"></p>'
      + '</form>';
    document.body.appendChild(modal);
    form = modal.querySelector('form'); msg = modal.querySelector('.cvr-msg');
    modal.querySelector('.cvr-x').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
    form.querySelectorAll('[data-method]').forEach(function(btn){
      btn.addEventListener('click', function(){ method = btn.getAttribute('data-method'); });
    });
    form.addEventListener('submit', onSubmit);
  }

  function open() {
    if (!modal) build();
    lastFocus = document.activeElement;
    msg.textContent = ''; msg.className = 'cvr-msg';
    modal.hidden = false; document.body.style.overflow = 'hidden'; openedAt = Date.now();
    setTimeout(function () { var f = form.elements.namedItem('name'); if (f) f.focus(); }, 50);
  }
  function close() {
    modal.hidden = true; document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function say(text, cls) { msg.textContent = text; msg.className = 'cvr-msg ' + (cls || ''); }

  function onSubmit(e) {
    e.preventDefault();
    var d = {
      name: form.elements.namedItem('name').value.trim(),
      email: form.elements.namedItem('email').value.trim(),
      purpose: form.elements.namedItem('purpose').value.trim(),
      website: form.elements.namedItem('website').value
    };
    if (!d.name) return say('Please enter your name.', 'err');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return say('Please enter a valid email address.', 'err');
    if (d.website) return;
    if ((Date.now() - openedAt) / 1000 < CONFIG.minSeconds) return say('One moment, then tap send again.', 'err');
    var last = 0; try { last = Number(localStorage.getItem('cvrLast')) || 0; } catch (x) {}
    if ((Date.now() - last) / 1000 < CONFIG.cooldownSeconds) return say('You just sent a request. Please wait a minute.', 'err');

    var text = 'Hello Brian, I would like to request your CV.\n\n'
      + 'Name: ' + d.name + '\n'
      + 'Email: ' + d.email + '\n'
      + 'Company / Reason: ' + (d.purpose || '-');

    try { localStorage.setItem('cvrLast', String(Date.now())); } catch (x) {}

    // If Apps Script is connected and they chose Email, send silently to Apps Script
    if (method === 'email' && CONFIG.endpoint.indexOf('PASTE_') !== 0) {
      say('Sending...', '');
      fetch(CONFIG.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
        .then(function () { say('Request sent! I will email your CV to ' + d.email + ' once I approve it.', 'ok'); form.reset(); })
        .catch(function () { say('Could not send. Try WhatsApp instead.', 'err'); });
      return;
    }

    if (method === 'email') {
      say('Opening your email app... I will reply to ' + d.email + ' with my CV.', 'ok');
      window.location.href = 'mailto:' + CONFIG.email
        + '?subject=' + encodeURIComponent('CV Request from ' + d.name)
        + '&body=' + encodeURIComponent(text);
    } else {
      say('Opening WhatsApp... I will email your CV to ' + d.email + ' once I approve it.', 'ok');
      window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text), '_blank');
    }
    form.reset();
    setTimeout(close, 1200);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-cv-request],a[href="#request-cv"]');
    if (!el) return;
    e.preventDefault(); open();
  });
})();