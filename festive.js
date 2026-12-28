/* ===== Festive mode: falling snow, Santa hat on your logo, twinkling lights and a greeting =====
   TURN IT ON / OFF:  change `enabled` below (true / false), or delete the <script src="festive.js"> line.
   By default it switches itself on between 1 December and 7 January and off the rest of the year.
   Test any time by opening your site with  ?festive=on  (or ?festive=off) at the end of the address. */
(function () {
  'use strict';

  var CONFIG = {
    enabled: true,        // master switch
    autoDates: true,      // true = only show between startMD and endMD; false = always show
    startMD: '12-01',     // month-day to start (1 December)
    endMD: '01-07',       // month-day to stop (7 January)
    snow: true,           // falling snow
    hat: true,            // Santa hat on the BM logo
    lights: true,         // twinkling lights along the top
    greeting: true,       // greeting pop-up (once per visit)
    message: 'Merry Christmas & a Happy New Year 2027! 🎄'
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function inRange() {
    var d = new Date(), md = pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    return CONFIG.startMD <= CONFIG.endMD
      ? (md >= CONFIG.startMD && md <= CONFIG.endMD)
      : (md >= CONFIG.startMD || md <= CONFIG.endMD);
  }
  var q = (location.search.match(/[?&]festive=(on|off)/) || [])[1];
  var active = q ? q === 'on' : (CONFIG.enabled && (!CONFIG.autoDates || inRange()));
  if (!active) return;

  var css = ''
    + '#festive-snow{position:fixed;inset:0;z-index:45;pointer-events:none}'
    + '.logo .mark{position:relative;overflow:visible}'
    + '.festive-hat{position:absolute;left:-9px;top:-17px;width:30px;height:27px;transform:rotate(-16deg);pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4));z-index:2}'
    + '.festive-lights{position:fixed;top:3px;left:0;right:0;height:12px;z-index:69;pointer-events:none;background-repeat:repeat-x;'
    +   'background-image:radial-gradient(circle at 8px 6px,#ff6b6b 0 3.5px,transparent 4.5px),radial-gradient(circle at 8px 6px,#e0b341 0 3.5px,transparent 4.5px),radial-gradient(circle at 8px 6px,#25d366 0 3.5px,transparent 4.5px),radial-gradient(circle at 8px 6px,#ffffff 0 3.5px,transparent 4.5px);'
    +   'background-size:96px 12px;background-position:0 0,24px 0,48px 0,72px 0;animation:festiveTwinkle 1.6s ease-in-out infinite alternate}'
    + '@keyframes festiveTwinkle{from{opacity:.4}to{opacity:1}}'
    + '.festive-toast{position:fixed;top:78px;left:50%;transform:translateX(-50%);z-index:68;display:flex;align-items:center;gap:.8rem;max-width:calc(100% - 2rem);padding:.6rem .6rem .6rem 1.1rem;background:rgba(14,14,17,.94);border:1px solid rgba(224,179,65,.5);border-radius:999px;color:#f3d98a;font:500 .85rem/1.4 Poppins,system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.5);animation:festiveIn .6s cubic-bezier(.2,.7,.2,1) both;transition:opacity .5s}'
    + '.festive-toast.hide{opacity:0}'
    + '.festive-toast button{flex:none;width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;cursor:pointer;font-size:1rem;line-height:1}'
    + '@keyframes festiveIn{from{opacity:0;transform:translate(-50%,-10px)}}'
    + '.festive-toggle{position:fixed;left:16px;bottom:16px;z-index:61;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(14,14,17,.9);color:#e6efff;font-size:1.15rem;cursor:pointer;display:grid;place-items:center}'
    + '@media(prefers-reduced-motion:reduce){.festive-lights,.festive-toast{animation:none}}';

  function addStyles() {
    var s = document.createElement('style');
    s.id = 'festive-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function addHat() {
    var m = document.querySelector('.logo .mark');
    if (!m || m.querySelector('.festive-hat')) return;
    var s = document.createElement('span');
    s.className = 'festive-hat';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<svg viewBox="0 0 40 36" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="festiveHat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a5a"/><stop offset="1" stop-color="#c81e1e"/></linearGradient></defs><path d="M6 26C7 12 17 3 29 6C25 12 27 19 32 26Z" fill="url(#festiveHat)"/><rect x="3" y="23" width="31" height="9" rx="4.5" fill="#fff"/><circle cx="31" cy="7" r="5" fill="#fff"/></svg>';
    m.appendChild(s);
  }

  function addLights() {
    var l = document.createElement('div');
    l.className = 'festive-lights';
    l.setAttribute('aria-hidden', 'true');
    document.body.appendChild(l);
  }

  function greet() {
    try { if (sessionStorage.getItem('festiveGreeted')) return; sessionStorage.setItem('festiveGreeted', '1'); } catch (e) {}
    var t = document.createElement('div');
    t.className = 'festive-toast';
    t.setAttribute('role', 'status');
    var span = document.createElement('span'); span.textContent = CONFIG.message;
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Close'); b.textContent = '×';
    t.appendChild(span); t.appendChild(b);
    document.body.appendChild(t);
    b.addEventListener('click', function () { t.remove(); });
    setTimeout(function () { t.classList.add('hide'); setTimeout(function () { t.remove(); }, 600); }, 9000);
  }

  function startSnow() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.createElement('canvas');
    cv.id = 'festive-snow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [], running = true, t = 0;

    function make(rand) {
      return { x: Math.random() * W, y: rand ? Math.random() * H : -12, r: 1.5 + Math.random() * 4, vy: 0.4 + Math.random() * 1.1,
               ph: Math.random() * 6.28, sw: 0.3 + Math.random() * 0.8, flake: Math.random() < 0.3, rot: Math.random() * 6.28, a: 0.5 + Math.random() * 0.5 };
    }
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(25, Math.min(80, Math.round(W / 16)));
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = Math.min(flakes.length, n);
    }
    function drawFlake(f) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
      ctx.strokeStyle = 'rgba(235,240,255,' + f.a + ')'; ctx.lineWidth = 1.1;
      var L = f.r * 2.6; ctx.beginPath();
      for (var k = 0; k < 6; k++) {
        ctx.rotate(Math.PI / 3);
        ctx.moveTo(0, 0); ctx.lineTo(0, L);
        ctx.moveTo(0, L * 0.55); ctx.lineTo(L * 0.28, L * 0.8);
        ctx.moveTo(0, L * 0.55); ctx.lineTo(-L * 0.28, L * 0.8);
      }
      ctx.stroke(); ctx.restore();
    }
    function drawDot(f) {
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2);
      g.addColorStop(0, 'rgba(255,255,255,' + f.a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 2, 0, 6.2832); ctx.fill();
    }
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H); t += 0.01;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy; f.x += Math.sin(t * f.sw + f.ph) * 0.5; f.rot += 0.004;
        if (f.y > H + 14) { flakes[i] = f = make(false); }
        if (f.flake) drawFlake(f); else drawDot(f);
      }
      requestAnimationFrame(frame);
    }
    size(); window.addEventListener('resize', size);

    var btn = document.createElement('button');
    btn.className = 'festive-toggle'; btn.type = 'button'; btn.textContent = '❄';
    function setSnow(on) {
      running = on; cv.style.display = on ? '' : 'none';
      btn.setAttribute('aria-label', on ? 'Turn snow off' : 'Turn snow on');
      btn.style.opacity = on ? '1' : '.55';
      try { localStorage.setItem('festiveSnow', on ? 'on' : 'off'); } catch (e) {}
      if (on) requestAnimationFrame(frame);
    }
    btn.addEventListener('click', function () { setSnow(!running); });
    document.body.appendChild(btn);
    var saved = null; try { saved = localStorage.getItem('festiveSnow'); } catch (e) {}
    setSnow(saved !== 'off');
  }

  function init() {
    addStyles();
    if (CONFIG.hat) addHat();
    if (CONFIG.lights) addLights();
    if (CONFIG.snow) startSnow();
    if (CONFIG.greeting) setTimeout(greet, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
