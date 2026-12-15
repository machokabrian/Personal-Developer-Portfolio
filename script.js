/* Brian Machoka portfolio: script.js - UPDATED
   Matches index.html + style.css (ids and classes unchanged). */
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
  let lastMenuOpener = null;
  const lockBody = (lock) => { document.body.style.overflow = lock ? 'hidden' : ''; };

  const setMenu = (open) => {
    if (!menu || !burger) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (overlay) overlay.classList.toggle('show', open);
    // Only lock body if dialog is not open
    if (!dialog || !dialog.open) lockBody(open);
    if (open) lastMenuOpener = burger;
  };
  if (burger) burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  if (overlay) overlay.addEventListener('click', () => setMenu(false));

  // FIX: auto-close menu when resizing to desktop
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

  /* ---------- Live project previews (pop-up) ---------- */
  if (dialog) {
    const frame = dialog.querySelector('.project-dialog-frame');
    const titleEl = $('#projectDialogTitle');
    const openLink = dialog.querySelector('.project-dialog-link');
    const closeBtn = dialog.querySelector('.project-dialog-close');
    let lastPreviewLink = null;

    const NEW_TAB_HOSTS = [
  'www.lemwaysnest.co.ke',
  'lemwaysnest.co.ke',
  'modern-salon-atelier-lune.vercel.app',
  'mwamba-logistics.vercel.app',
  'machokamwamba.co.ke'
];
    const opensInNewTab = link => {
      try { return NEW_TAB_HOSTS.includes(new URL(link.href).hostname); } catch (_) { return false; }
    };

    const closeDialog = () => {
      if (dialog.open) dialog.close();
      if (frame) frame.src = 'about:blank';
      lockBody(false);
      if (lastPreviewLink) lastPreviewLink.focus({ preventScroll: true });
    };

    $$('.project-preview').forEach(link => {
      if (opensInNewTab(link)) {
        link.target = '_blank';
        link.rel = 'noopener';
        return;
      }
      link.addEventListener('click', e => {
        if (typeof dialog.showModal !== 'function' || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        lastPreviewLink = link;
        const card = link.closest('.card');
        const title = card && card.querySelector('h3') ? card.querySelector('h3').textContent.trim() : 'Project preview';
        if (titleEl) titleEl.textContent = title;
        if (frame) { frame.title = title + ' preview'; frame.src = link.href; }
        if (openLink) openLink.href = link.href;
        setMenu(false);
        lockBody(true);
        dialog.showModal();
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeDialog);
    // FIX: let ESC work naturally - don't preventDefault
    dialog.addEventListener('close', () => {
      if (frame) frame.src = 'about:blank';
      lockBody(false);
      if (lastPreviewLink) lastPreviewLink.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', e => { if (e.target === dialog) closeDialog(); });
  }

  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      // Dialog handles its own ESC. Only close menu here.
      if (!dialog || !dialog.open) setMenu(false);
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

  /* ---------- Staggered reveal on scroll - FIXED: don't remove .in ---------- */
  $$('.grid,.skills,.stats,.cgrid,.certs').forEach(g =>
    [...g.children].forEach((c, i) => { c.style.transitionDelay = (i % 4) * 90 + 'ms'; }));

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const t = e.target;
    t.classList.add('in');
    io.unobserve(t);
    // Clear stagger delay after animation, but KEEP .in
    setTimeout(() => { t.style.transitionDelay = ''; }, 1200);
    const c = t.querySelector('[data-count]');
    if (c) count(c);
    // Also count if the element itself is the counter
    if (t.hasAttribute('data-count')) count(t);
  }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  // Counters outside .reveal still work
  $$('[data-count]').forEach(el => {
    if (el.closest('.reveal')) return;
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { count(el); cio.disconnect(); }
    }), { threshold: .4 });
    cio.observe(el);
  });

  /* ---------- Cursor spotlight on cards (throttled, hover only) ---------- */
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

  /* ---------- Highlight the nav link of the section in view ---------- */
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Typing effect for the role line ---------- */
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
      // Stop typing if tab hidden - saves battery
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && timer) clearTimeout(timer);
      });
    }
  }
})();