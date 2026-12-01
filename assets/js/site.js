/* ==========================================================
   RealDeal IT — shared site engine (all pages)
   - Eased smooth scrolling (mouse/trackpad); native scrolling on touch
   - .section video scenes: pinned while their video plays with the scroll
   - Scroll-driven reveal: writes --r on sections and [data-reveal] blocks
   - Contact video: real buttons over the drawn ones
   - Mobile menu, in-page links, equipment filter, enquiry form
   ========================================================== */
(() => {
  const root = document.documentElement;
  const stage = document.getElementById('smooth');
  const progress = document.getElementById('progress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Eased scrolling only for mouse/trackpad devices; touch keeps native momentum + CSS sticky */
  const smooth = !reduced && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  if (smooth) { root.classList.add('smooth'); if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; }

  const scenes = [...document.querySelectorAll('.section')].map(s => ({
    s, cv: s.querySelector('canvas.seq'), top: 0, h: 0, shown: 0, r: -1, loaded: false, ready: false,
    imgs: [], n: 0, queue: [], inflight: 0, drawn: -1, dirty: false, vals: {},
    intro: s.hasAttribute('data-intro'), contact: s.classList.contains('contact'),
    start: parseFloat(s.dataset.start || 0),         /* data-start="0.3": video begins 30% in            */
    entry: parseFloat(s.dataset.entry || 0)          /* data-entry="0.35": first 35% plays while arriving */
  }));
  const blocks = [...document.querySelectorAll('[data-reveal]')].map(el => ({ el, top: 0, r: -1 }));

  let cur = scrollY, vh = innerHeight, last = performance.now(), running = false;
  const introStart = performance.now();
  const docTop = el => el.getBoundingClientRect().top + (smooth ? cur : scrollY);
  /* layout position, ignoring animation transforms (used for link targets) */
  const layoutTop = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };

  /* ---------- Frame sequences ----------
     Each video is a folder of still frames (assets/frames/<name>/001.webp ...) drawn onto a
     <canvas>. Drawing a ready image never stalls, unlike seeking inside a video file, so
     scroll playback stays smooth. Frames load coarse-to-fine (every 16th, 8th, 4th ...), so
     scrubbing works almost immediately and sharpens as the rest arrive. */
  function load(sc) {
    if (sc.loaded || !sc.cv) return; sc.loaded = true;
    const n = sc.n = +sc.cv.dataset.frames;
    sc.imgs = new Array(n);
    if (reduced) sc.queue = [n - 1];                 // reduced motion: only the finished frame
    else {
      const seen = new Set();
      [0, n - 1].forEach(i => { seen.add(i); sc.queue.push(i); });
      for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); sc.queue.push(i); }
    }
    pump(sc);
  }
  function pump(sc) {
    while (sc.inflight < 6 && sc.queue.length) {
      const i = sc.queue.shift(), img = new Image();
      sc.inflight++;
      img.decoding = 'async';
      img.src = `assets/frames/${sc.cv.dataset.seq}/${String(i + 1).padStart(3, '0')}.webp`;
      const done = ok => { sc.inflight--; if (ok) { sc.imgs[i] = img; sc.dirty = true; kick(); } pump(sc); };
      img.onload = () => (img.decode ? img.decode() : Promise.resolve()).then(() => done(true), () => done(true));
      img.onerror = () => done(false);
    }
  }
  /* canvas backing size follows its on-screen size (capped for performance) */
  const sizeCanvas = sc => {
    const cv = sc.cv, r = cv.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.min(2200, Math.round(cv.offsetWidth * dpr)), h = Math.round(w * cv.offsetHeight / Math.max(1, cv.offsetWidth));
    if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; sc.dirty = true; }
  };
  const ro = new ResizeObserver(entries => entries.forEach(en => { const sc = scenes.find(x => x.cv === en.target); if (sc) { sizeCanvas(sc); kick(); } }));
  scenes.forEach(sc => { if (sc.cv) { sc.ctx = sc.cv.getContext('2d'); ro.observe(sc.cv); sizeCanvas(sc); } });
  function draw(sc, want) {
    const n = sc.n; if (!n) return;
    let idx = -1;
    for (let d = 0; d < n; d++) {                     // nearest frame that has arrived
      if (sc.imgs[want - d]) { idx = want - d; break; }
      if (sc.imgs[want + d]) { idx = want + d; break; }
    }
    if (idx < 0 || (idx === sc.drawn && !sc.dirty)) return;
    const img = sc.imgs[idx], cv = sc.cv, ctx = sc.ctx;
    const k = Math.max(cv.width / img.naturalWidth, cv.height / img.naturalHeight);   // cover fit
    const w = img.naturalWidth * k, h = img.naturalHeight * k;
    ctx.drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    sc.drawn = idx; sc.dirty = false;
  }
  const setVar = (sc, k, v) => { if (sc.vals[k] !== v) { sc.vals[k] = v; sc.s.style.setProperty(k, v); } };

  /* ---------- Layout cache ---------- */
  function layout() {
    vh = innerHeight;
    scenes.forEach(sc => {
      sc.top = docTop(sc.s); sc.h = sc.s.offsetHeight;
      /* content taller than the screen pans from top to bottom while the video plays */
      const c = sc.s.querySelector('.content:not(.sr-only)'), pin = sc.s.querySelector('.pin');
      if (c && pin) {
        const cs = getComputedStyle(pin);
        const room = pin.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const over = Math.max(0, c.offsetHeight - room + 64);   // 64px keeps the end clear of the counter
        sc.s.style.setProperty('--over', over + 'px');
      }
    });
    blocks.forEach(b => { b.top = docTop(b.el); });
    if (smooth) document.body.style.height = stage.getBoundingClientRect().height + 'px';
    kick();
  }
  if (stage) new ResizeObserver(layout).observe(stage);
  addEventListener('resize', layout);
  addEventListener('load', layout);

  /* ---------- Main loop: eased scroll → pin → video scrub → reveal values ---------- */
  function frame(now) {
    const dt = Math.min(64, now - last); last = now;
    const target = scrollY;
    if (smooth) {
      cur += (target - cur) * (1 - Math.pow(0.9, dt / 16.67));   // frame-rate independent easing
      if (Math.abs(target - cur) < 0.1) cur = target;
      stage.style.transform = `translate3d(0,${-cur.toFixed(2)}px,0)`;
    } else cur = target;
    let busy = cur !== target;

    scenes.forEach(sc => {
      const { s, top, h } = sc;
      const run = Math.max(1, h - vh);                 // scroll distance while pinned
      const o = clamp((top - cur) / vh, 0, 1);         // entering
      const t = clamp((cur - top) / run, 0, 1);        // video progress
      const e = clamp((cur - top - run) / vh, 0, 1);   // leaving
      const near = top - cur < vh * 1.6 && cur - (top + h) < vh * .6;
      if (near) {
        load(sc);
        setVar(sc, '--o', o.toFixed(4));
        setVar(sc, '--t', t.toFixed(4));
        setVar(sc, '--e', e.toFixed(4));
        if (smooth) setVar(sc, '--pin', clamp(cur - top, 0, run).toFixed(2) + 'px');
      }

      /* Content reveal follows the scroll; the first scene of a page opens on load */
      let r;
      if (sc.intro) { r = clamp((now - introStart - 150) / 1400, 0, 1); if (r < 1) busy = true; }
      else r = clamp(((1 - o) + t - .5) / .65, 0, 1);
      if (Math.abs(r - sc.r) > .0005) { sc.r = r; s.style.setProperty('--r', r.toFixed(4)); }

      const vt = sc.start + (1 - sc.start) * (sc.entry * (1 - o) + (1 - sc.entry) * t);   // video position (0 → 1)

      /* Contact video: real buttons switch on when the drawn buttons appear */
      if (sc.contact) {
        const ready = vt > .72 && e < .5;
        if (ready !== sc.ready) { sc.ready = ready; s.classList.toggle('cta-ready', ready); }
      }

      /* Frame follows the scroll. Smooth (desktop) scrolling is already eased; on touch
         a light easing evens out uneven scroll steps. */
      if (near && sc.n) {
        const goal = reduced ? sc.n - 1 : vt * (sc.n - 1);
        if (smooth || reduced) sc.shown = goal;
        else { sc.shown += (goal - sc.shown) * (1 - Math.pow(.6, dt / 16.67)); if (Math.abs(goal - sc.shown) < .05) sc.shown = goal; else busy = true; }
        draw(sc, Math.round(sc.shown));
      }
    });

    /* Content blocks open as they rise into the lower part of the screen */
    blocks.forEach(b => {
      const r = clamp((cur + vh * .92 - b.top) / (vh * .38), 0, 1);
      if (Math.abs(r - b.r) > .0005) { b.r = r; b.el.style.setProperty('--r', r.toFixed(4)); }
    });

    const max = (smooth ? parseFloat(document.body.style.height) : root.scrollHeight) - vh;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? clamp(cur / max, 0, 1) : 0})`;

    running = busy;
    if (running) requestAnimationFrame(frame);
  }
  function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });

  /* ---------- In-page links glide to their target ---------- */
  function targetY(el) {
    const sec = el.closest('.section');
    if (sec) {
      const top = docTop(sec);
      /* the contact video lands on its finished composition, buttons ready */
      return sec.classList.contains('contact') ? top + sec.offsetHeight - vh : top;
    }
    return layoutTop(el) - 100;
  }
  document.querySelectorAll('a[href*="#"]').forEach(a => a.addEventListener('click', e => {
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || url.search !== location.search) return;   // another page
    const id = url.hash.slice(1);
    const el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (el.closest('.cat-group[hidden]') || (el.classList.contains('cat-group') && el.hidden)) applyFilter('all');
    scrollTo({ top: targetY(el), behavior: smooth || reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
  }));

  /* Keyboard users: keep the focused element on screen while the stage is transformed */
  if (stage) stage.addEventListener('focusin', e => {
    if (!smooth) return;
    const box = e.target.getBoundingClientRect();
    if (box.top < 90 || box.bottom > vh - 20) {
      const sec = e.target.closest('.section');
      scrollTo(0, sec ? docTop(sec) : docTop(e.target) - vh / 2);
    }
  });

  /* ---------- Menu: mobile toggle + mega menu (hover on desktop, tap/click/keyboard everywhere) ---------- */
  const menu = document.getElementById('menu'), nav = document.getElementById('nav');
  if (menu && nav) {
    const items = [...nav.querySelectorAll('.item')];
    const closeItems = except => items.forEach(it => { if (it !== except) { it.classList.remove('open'); it.querySelector('.trigger').setAttribute('aria-expanded', 'false'); } });
    menu.onclick = () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', open); if (!open) closeItems(); };
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); closeItems(); a.blur(); }));
    items.forEach(it => {
      const t = it.querySelector('.trigger');
      t.addEventListener('click', e => { e.stopPropagation(); const open = !it.classList.contains('open'); closeItems(it); it.classList.toggle('open', open); t.setAttribute('aria-expanded', open); });
    });
    document.addEventListener('click', e => { if (!nav.contains(e.target)) closeItems(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeItems(); if (document.activeElement && nav.contains(document.activeElement)) document.activeElement.blur(); } });
  }

  /* ---------- Equipment catalog filter ---------- */
  const filterBtns = [...document.querySelectorAll('[data-filter]')];
  function applyFilter(cat) {
    filterBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === cat));
    document.querySelectorAll('.cat-group').forEach(g => { g.hidden = cat !== 'all' && g.id !== cat; });
    layout();
  }
  filterBtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

  /* ---------- Enquiry form: opens the visitor's email app with the message filled in ---------- */
  const form = document.getElementById('enquiry-form');
  if (form) {
    const topic = new URLSearchParams(location.search).get('topic');
    const sel = form.elements.topic;
    /* links such as contact.html?topic=networking pre-select the matching option */
    const ALIAS = { equipment: 'servers', workstations: 'laptops', sourcing: 'services', procurement: 'services', support: 'services' };
    const key = topic && (ALIAS[topic] || topic);
    if (key && sel) [...sel.options].forEach(o => { if (o.dataset.key === key) sel.value = o.value; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const f = form.elements, to = form.dataset.to;
      /* every filled-in field becomes a labelled line; the message goes last */
      const lines = [];
      [...f].forEach(el => {
        if (!el.name || el.name === 'message' || !el.value.trim()) return;
        const label = (form.querySelector(`label[for="${el.id}"]`)?.childNodes[0]?.textContent || el.name).trim();
        lines.push(`${label}: ${el.value.trim()}`);
      });
      const subject = `Quote request: ${f.topic.value}${f.company.value ? ' (' + f.company.value + ')' : ''}`;
      const body = lines.join('\n') + (f.message.value.trim() ? '\n\n' + f.message.value.trim() : '');
      location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const st = document.getElementById('form-status');
      if (st) st.textContent = 'Your email app should now open with your enquiry ready to send.';
    });
  }

  /* ---------- Track order form: opens an email with the order number ---------- */
  const track = document.getElementById('track-form');
  if (track) track.addEventListener('submit', e => {
    e.preventDefault();
    if (!track.reportValidity()) return;
    const f = track.elements;
    const body = `Order number: ${f.order.value}\nEmail: ${f.email.value}` + (f.company.value ? `\nCompany: ${f.company.value}` : '');
    location.href = `mailto:${track.dataset.to}?subject=${encodeURIComponent('Order status request: ' + f.order.value)}&body=${encodeURIComponent(body)}`;
    document.getElementById('track-status').textContent = 'Your email app should now open with your request ready to send.';
  });

  /* ---------- Start ---------- */
  if (reduced) scenes.forEach(load);
  layout();
  /* Links from other pages (page.html#section): land below the header once the page has settled,
     after the browser's own jump, with any catalog filter cleared */
  if (location.hash && document.getElementById(location.hash.slice(1))) {
    const el = document.getElementById(location.hash.slice(1));
    const go = () => { if (el.closest('.cat-group[hidden]')) applyFilter('all'); layout(); scrollTo(0, targetY(el)); cur = scrollY; kick(); };
    requestAnimationFrame(go);
    addEventListener('load', () => setTimeout(go, 60), { once: true });
  }
})();
