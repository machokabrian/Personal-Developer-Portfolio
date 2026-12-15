/* Brian Machoka portfolio: script.js - UPDATED
   Matches index.html (screenshot popup, NOT iframe) + style.css
   Ids/classes unchanged: #nav #burger #menu #navOverlay #progress #year #typed #projectDialog */
(() => {
  'use strict';

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;

  const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  const overlay = $('#navOverlay'), bar = $('#progress');
  const links = menu ? [...menu.querySelectorAll('a')] : [];
  const dialog = $('#projectDialog');

  /* ---------- Mobile menu ---------- */
  const lockBody = (lock) => { document.body.style.overflow = lock ? 'hidden' : ''; };
  const setMenu = (open) => {
    if (!menu || !burger) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (overlay) overlay.classList.toggle('show', open);
    if (!dialog || !dialog.open) lockBody(open);
  };
  if (burger) burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  if (overlay) overlay.addEventListener('click', () => setMenu(false));

  // Auto-close menu on desktop resize
  const mqDesktop = matchMedia('(min-width: 900px)');
  const onResizeMenu = () => { if (mqDesktop.matches) setMenu(false); };
  mqDesktop.addEventListener('change', onResizeMenu);
  addEventListener('resize', onResizeMenu, { passive: true });

  links.forEach(a => a.addEventListener('click', e => {
    const hash = a.getAttribute('href');
    const target = hash && hash.startsWith('#') ? $(hash) : null;
    if (target) {
      e.preventDefault();
      try { history.pushState(null, '', hash); } catch (_) {}
      (target.querySelector('.eyebrow') || target).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
    setMenu(false);
  }));

  /* ---------- Nav background + scroll progress (throttled) ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (nav) nav.classList.toggle('scrolled', scrollY > 20);
      if (bar) {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
      }
      ticking = false;
    });
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Footer year ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- CHANGED: Screenshot popup on SAME tab (no iframe) ---------- */
  if (dialog) {
    const img = dialog.querySelector('.project-dialog-img');
    const descEl = dialog.querySelector('.project-dialog-desc');
    const tagsEl = dialog.querySelector('.project-dialog-tags');
    const titleEl = $('#projectDialogTitle');
    const openLink = dialog.querySelector('.project-dialog-link');
    const closeBtn = dialog.querySelector('.project-dialog-close');
    const closeBtn2 = dialog.querySelector('.project-dialog-close-btn');
    let lastLink = null;

    const closeDialog = () => {
      if (dialog.open) dialog.close();
      lockBody(false);
      if (lastLink) lastLink.focus({ preventScroll: true });
    };

    $$('.project-preview').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        lastLink = link;
        const card = link.closest('.card');
        const title = card?.querySelector('h3')?.textContent.trim() || 'Project preview';
        const desc = card?.querySelector('p:not(.tags)')?.textContent.trim() || '';
        const tags = [...(card?.querySelectorAll('.tags span') || [])].map(s => s.textContent.trim());
        const cardImg = card?.querySelector('.shot img')?.getAttribute('src') || '';

        if (titleEl) titleEl.textContent = title;
        if (descEl) descEl.textContent = desc;
        if (tagsEl) tagsEl.innerHTML = tags.map(t => `<span>${t}</span>`).join('');
        if (openLink) openLink.href = link.href;

        if (img) {
          img.alt = title + ' preview';
          // Prefer real screenshot, else thum.io live screenshot
          if (cardImg && cardImg.includes('lemways-nest.jpg')) {
            img.src = 'https://image.thum.io/get/width/900/crop/560/' + link.href;
          } else if (cardImg) {
            img.src = cardImg;
          } else {
            img.src = 'https://image.thum.io/get/width/900/crop/560/' + link.href;
          }
          img.onerror = () => {
            img.src = 'https://image.thum.io/get/width/900/crop/560/' + link.href;
            img.onerror = null;
          };
        }

        setMenu(false);
        lockBody(true);
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeDialog);
    if (closeBtn2) closeBtn2.addEventListener('click', closeDialog);
    dialog.addEventListener('click', e => { if (e.target === dialog) closeDialog(); });
    dialog.addEventListener('close', () => { lockBody(false); if (lastLink) lastLink.focus({ preventScroll: true }); });
  }

  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!dialog || !dialog.open) setMenu(false);
      // If dialog is open, browser closes it natively
    }
  });

  /* ---------- Number count-up (once only) ---------- */
  const count = el => {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce || !end) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1400;
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };

  /* ---------- Staggered reveal - FIXED: keep .in ---------- */
  $$('.grid,.skills,.stats,.cgrid,.certs').forEach(g =>
    [...g.children].forEach((c, i) => { c.style.transitionDelay = (i % 4) * 90 + 'ms'; }));

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const t = e.target;
    t.classList.add('in');
    io.unobserve(t);
    setTimeout(() => { t.style.transitionDelay = ''; }, 1200);
    const c = t.querySelector('[data-count]');
    if (c) count(c);
    if (t.hasAttribute('data-count')) count(t);
  }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  $$('[data-count]').forEach(el => {
    if (el.closest('.reveal')) return;
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { count(el); cio.disconnect(); }
    }), { threshold: .4 });
    cio.observe(el);
  });

  /* ---------- Cursor spotlight (throttled, hover only) ---------- */
  if (canHover && !reduce) {
    $$('.card,.sk').forEach(el => {
      let raf = null;
      el.addEventListener('pointermove', e => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
          el.style.setProperty('--my', (e.clientY - r.top) + 'px');
          raf = null;
        });
      });
    });
  }

  /* ---------- Nav spy ---------- */
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Typing effect ---------- */
  const typed = $('#typed');
  if (typed) {
    const roles = ['Software Developer', 'IT Systems Specialist', 'Web Applications Engineer'];
    if (reduce) {
      typed.textContent = roles[0];
    } else {
      let r = 0, i = 0, del = false, timer = null;
      (function tick() {
        const w = roles[r];
        typed.textContent = w.slice(0, i);
        if (!del && i === w.length) { del = true; timer = setTimeout(tick, 1800); return; }
        if (del && i === 0) { del = false; r = (r + 1) % roles.length; }
        i += del ? -1 : 1;
        timer = setTimeout(tick, del ? 35 : 75);
      })();
      document.addEventListener('visibilitychange', () => { if (document.hidden && timer) clearTimeout(timer); });
    }
  }
})();