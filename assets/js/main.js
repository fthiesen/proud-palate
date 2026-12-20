// Proud Palate — menu, scroll reveals, logo colour + animation
(() => {
  const openBtn = document.querySelector('.rail__menu');
  const railLogo = document.querySelector('.rail__logo');
  const menu = document.getElementById('menu');
  const closeBtn = menu.querySelector('.menu__close');

  // ---- Animated logo (same idea as the "Proud Palate – logo animation" design):
  // the letters of PALATE fall from the top of the page, hit the rim of the bowl,
  // slide along its curve like food, then settle into their places in the logo.
  const BOWL = { cx: 454, cy: 238 };   // centre of the bowl arc in logo units
  const LETTERS = [ // x of the fall, y where it hits the rim, point where it leaves the rim, final pose
    { c: 'pp-f0', x: 194.0, hitY: 299.0, out: [223.6, 348.3], end: [252.9, 353.99], k: 1.074, r: [-30, 74.9, 60.3, 43.0],  delay: 1.02, hitAt: .714, outAt: .80,  dur: 1.2 },
    { c: 'pp-f1', x: 189.3, hitY: 279.8, out: [263.3, 426.3], end: [303.97, 445.06], k: 1.032, r: [140, 81, 45.4, -95.0], delay: 0.80, hitAt: .586, outAt: .757, dur: 1.3 },
    { c: 'pp-f2', x: 187.0, hitY: 251.1, out: [387.5, 495.3], end: [432.93, 390.5], k: 0.889, r: [-120, 79, 18.6, 32.5],  delay: 0.55, hitAt: .457, outAt: .686, dur: 1.15 },
    { c: 'pp-f3', x: 720.5, hitY: 257.5, out: [555.1, 484.7], end: [504.67, 454.04], k: 1.0, r: [-150, -85.7, -24.6, -24.0], delay: 0.62, hitAt: .50, outAt: .757, dur: 1.25 },
    { c: 'pp-f4', x: 717.9, hitY: 279.4, out: [629.1, 433.6], end: [558.16, 375.88], k: 0.944, r: [60, -78.1, -46, -40.0], delay: 0.90, hitAt: .571, outAt: .714, dur: 1.15 },
    { c: 'pp-f5', x: 712.9, hitY: 303.4, out: [684.4, 350.9], end: [652.0, 356.39], k: 0.963, r: [-80, -75.1, -48.1, -18.0], delay: 1.10, hitAt: .714, outAt: .80, dur: 1.3 },
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animateLetters = svg => {
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const unit = r.width / 728;                     // screen px per logo unit
    const topY = 80 - (r.top + 90) / unit;          // ~90px above the top of the page, in logo units
    const g = 2600 / unit;                          // gravity, in logo units per s²
    LETTERS.forEach(L => {
      const el = svg.querySelector('.' + L.c);
      if (!el) return;
      el.getAnimations().forEach(a => a.cancel());
      if (reduce) return;
      const y0 = Math.min(topY, L.hitY - 160);
      const tFall = Math.sqrt(2 * (L.hitY - y0) / g);
      const tSlide = (L.outAt - L.hitAt) * L.dur;
      const tSettle = (1 - L.outAt) * L.dur;
      const total = tFall + tSlide + tSettle;
      const hx = L.x, hy = L.hitY;
      const a0 = Math.atan2(hy - BOWL.cy, hx - BOWL.cx), a1 = Math.atan2(L.out[1] - BOWL.cy, L.out[0] - BOWL.cx);
      const r0 = Math.hypot(hx - BOWL.cx, hy - BOWL.cy), r1 = Math.hypot(L.out[0] - BOWL.cx, L.out[1] - BOWL.cy);
      const frames = [];
      const push = (t, x, y, rot, sc) => frames.push({ offset: Math.min(1, t / total), transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${(sc ?? 1).toFixed(3)})` });
      const N1 = 24, N2 = 18, N3 = 18;
      for (let i = 0; i < N1; i++) { // free fall (gravity), spinning
        const u = i / N1, t = u * tFall;
        push(t, hx, y0 + 0.5 * g * t * t, lerp(L.r[0], L.r[1], u * u));
      }
      for (let i = 0; i < N2; i++) { // slide along the rim of the bowl, losing speed
        const u = i / N2, e = 1 - (1 - u) * (1 - u);
        const a = lerp(a0, a1, e), rad = lerp(r0, r1, e);
        push(tFall + u * tSlide, BOWL.cx + rad * Math.cos(a), BOWL.cy + rad * Math.sin(a), lerp(L.r[1], L.r[2], e));
      }
      for (let i = 0; i <= N3; i++) { // ease into its place in the logo
        const u = i / N3, e = 1 - Math.pow(1 - u, 3.2);
        push(tFall + tSlide + u * tSettle * 1.6, lerp(L.out[0], L.end[0], e), lerp(L.out[1], L.end[1], e), lerp(L.r[2], L.r[3], e), lerp(1, L.k, e));
      }
      const totalMs = (tFall + tSlide + tSettle * 1.6) * 1000;
      frames.forEach(f => { f.offset = Math.min(1, f.offset * total * 1000 / totalMs); });
      frames[frames.length - 1].offset = 1;
      frames[0].opacity = 0; frames[2].opacity = 1;
      frames.forEach((f, i) => { if (i > 2) f.opacity = 1; });
      frames[1].opacity = 0.5;
      const anim = el.animate(frames, { duration: totalMs, delay: L.delay * 1000, easing: 'linear', fill: 'backwards' });
      anim.onfinish = () => anim.cancel(); // hand back to the crisp static pose (no leftover compositor layer)
    });
  };
  const play = svg => { const now = performance.now(); if (!svg.getBoundingClientRect().width) return; if (svg._pp && now - svg._pp < 4000) return; svg._pp = now; svg.classList.remove('pp-run'); void svg.getBoundingClientRect(); svg.classList.add('pp-run'); animateLetters(svg); };
  // ---- Big logo in the footer (copy of the rail logo); the small rail logo fades out there
  const footBottom = document.querySelector('.footer__bottom');
  if (footBottom && railLogo && !footBottom.querySelector('.footer__logo')) {
    const wrap = document.createElement('a');
    wrap.className = 'footer__logo'; wrap.href = '#top'; wrap.setAttribute('aria-label', 'Proud Palate, back to top');
    wrap.appendChild(railLogo.querySelector('.pp-logo').cloneNode(true));
    footBottom.appendChild(wrap);
  }
  const hero = document.getElementById('top');
  const heroKicker = hero && hero.querySelector('.panel__kicker');
  if (heroKicker && railLogo && !hero.querySelector('.hero__logo')) {
    const h = document.createElement('a');
    h.className = 'hero__logo'; h.href = '#meal-prep'; h.setAttribute('aria-label', 'Proud Palate');
    h.appendChild(railLogo.querySelector('.pp-logo').cloneNode(true));
    heroKicker.after(h);
  }
  // desktop: centre the hero logo in the white space between the left texts and the plate
  const PLATE = [1,1,1,.3594,.2676,.2155,.1803,.1576,.1413,.1263,.1243,.1283,.1315,.1413,.1576,.1823,.2155,.2617,.3281,1,1];
  const placeHeroLogo = () => {
    const lg = hero && hero.querySelector('.hero__logo'); if (!lg) return;
    if (window.innerWidth <= 760) { lg.classList.remove('is-placed'); lg.style.left = lg.style.top = lg.style.width = ''; return; }
    // offsets ignore transforms, so the intro animations can't skew the measurement
    const tt = hero.querySelector('.panel__title'), im = hero.querySelector('.food');
    const kL = heroKicker.offsetLeft, kB = heroKicker.offsetTop + heroKicker.offsetHeight, tT = tt.offsetTop;
    lg.classList.add('is-placed'); lg.style.width = '';
    const w0 = lg.offsetWidth, h0 = lg.offsetHeight;
    const cy = (kB + tT) / 2;                                 // vertical centre between the two texts
    const yr = Math.min(1, Math.max(0, (cy - im.offsetTop) / im.offsetHeight)) * (PLATE.length - 1);
    const i = Math.floor(yr), f = yr - i, a = PLATE[i], b = PLATE[Math.min(i + 1, PLATE.length - 1)];
    const frac = (a === 1 || b === 1) ? Math.min(a, b) : a + (b - a) * f;
    const space = im.offsetLeft + frac * im.offsetWidth - kL;
    const w = Math.min(w0, space * 0.8);
    lg.style.width = w + 'px';
    const h = h0 * (w / w0);
    lg.style.left = kL + 'px';                                // left-aligned with the texts
    lg.style.top = (cy - h / 2) + 'px';
  };
  if (hero) { window.addEventListener('resize', placeHeroLogo); window.addEventListener('load', placeHeroLogo); document.fonts && document.fonts.ready.then(placeHeroLogo); placeHeroLogo(); }
  document.querySelectorAll('.pp-logo').forEach(svg => {
    if (svg.closest('.hero__logo')) {           // hero logo enters last, after the intro
      const lg = svg.closest('.hero__logo');
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => { lg.classList.add('is-on'); play(svg); }, still ? 0 : 450);
    } else if (!svg.closest('.footer__logo')) requestAnimationFrame(() => play(svg));
    svg.parentElement.addEventListener('mouseenter', () => play(svg));
  });

  // ---- Menu
  const open = () => {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    play(menu.querySelector('.pp-logo'));
    setTimeout(() => { const f = menu.querySelector('.menu__nav a'); if (f) f.focus({ preventScroll: true }); }, 300);
  };
  const close = () => {
    menu.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => { menu.hidden = true; }, 350);
  };
  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) close(); });
  menu.querySelectorAll('.menu__nav a').forEach(a => a.addEventListener('click', close));

  // ---- Wine on light backgrounds, yellow on dark ones
  const toneAt = el => {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (const n of document.elementsFromPoint(x, y)) {
      const t = n.closest && n.closest('[data-tone]');
      if (t) return t.classList.contains('panel--yellow') ? 'yellow' : t.dataset.tone;
    }
    return 'light';
  };
  let ticking = false;
  const updateTone = () => {
    ticking = false;
    [openBtn, railLogo].forEach(el => { const t = toneAt(el); el.classList.toggle('on-dark', t === 'dark'); el.classList.toggle('on-yellow', t === 'yellow'); });
  };
  // one scroll loop for everything: all reads first, then all writes (no layout thrash)
  const readers = [];
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; const w = readers.map(r => r()); w.forEach(f => f && f()); }); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  readers.push(() => { const t = [openBtn, railLogo].map(toneAt); return () => [openBtn, railLogo].forEach((el, i) => { el.classList.toggle('on-dark', t[i] === 'dark'); el.classList.toggle('on-yellow', t[i] === 'yellow'); }); });
  updateTone();

  // ---- Doodles drift a little with the scroll
  // doodles inside pinned panels drift via CSS (scroll-driven); JS only drives the rest
  const doodles = [...document.querySelectorAll('.panel .doodle')].filter(d => !(document.documentElement.classList.contains('sda') || (window.CSS && CSS.supports('animation-timeline: view()'))) || !d.parentElement.matches('.panel--photo, .panel--food, .panel--color'));
  const driftRead = () => {
    const vh = innerHeight;
    const v = doodles.map((d, i) => {
      const r = d.parentElement.getBoundingClientRect();
      if (r.bottom < -vh || r.top > 2 * vh) return null;  // off screen: leave it
      const k = (r.top + r.height / 2 - vh / 2) / vh;      // -1 .. 1 around the middle
      return (k * (i % 2 ? -40 : 40)).toFixed(1) + 'px';
    });
    return () => doodles.forEach((d, i) => { if (v[i] !== null) d.style.setProperty('--py', v[i]); });
  };
  readers.push(driftRead);
  driftRead()();

  // ---- Reveal each panel as it comes in
  // ---- Footer reveal: only when the whole footer fits on screen
  const footer = document.querySelector('.footer');
  const fitFooter = () => {
    document.documentElement.classList.remove('has-reveal');
    const h = footer.offsetHeight;
    if (h && h <= window.innerHeight) {
      document.documentElement.style.setProperty('--foot-h', h + 'px');
      document.documentElement.classList.add('has-reveal');
    }
  };
  fitFooter();
  window.addEventListener('resize', fitFooter);
  window.addEventListener('load', fitFooter);


  // ---- Testimonials: drag, arrow to the next one, autoplay; endless loop to the right
  document.querySelectorAll('[data-drag]').forEach(box => {
    const track = box.querySelector('.quotes__track');
    const items = [...track.children];
    const n = items.length;
    items.forEach(it => { const c = it.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('is-clone'); track.appendChild(c); });
    const all = [...track.children];
    const btn = box.querySelector('.quotes__next');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = 0, start = 0, base = 0, down = false, idx = 0, timer = null, seen = false;
    const stop = i => -(all[i].offsetLeft - all[0].offsetLeft);
    const set = v => { x = v; track.style.transform = `translate3d(${v}px,0,0)`; };
    const textRight = it => {
      const r = document.createRange(); r.selectNodeContents(it.querySelector('blockquote'));
      const left = it.getBoundingClientRect().left;
      return Math.max(...[...r.getClientRects()].map(c => c.right)) - left;
    };
    const placeBtn = () => {};   // arrow position is pure CSS (above the 2nd column, right-aligned)
    const go = (i, anim = true) => {
      idx = i;
      track.classList.toggle('is-snapping', anim);
      set(stop(idx));
      if (!anim) { idx = ((idx % n) + n) % n; set(stop(idx)); }
      placeBtn();
    };
    track.addEventListener('transitionend', () => {
      track.classList.remove('is-snapping');
      if (idx >= n) { idx -= n; set(stop(idx)); placeBtn(); }   // seamless wrap: clone -> original
    });
    const restart = () => { clearInterval(timer); if (!still && seen) timer = setInterval(() => { if (!down) go(idx + 1); }, 6000); };
    if (btn) btn.addEventListener('click', () => { if (idx >= n) { idx -= n; set(stop(idx)); } go(idx + 1); restart(); });
    box.addEventListener('pointerdown', e => {
      if (e.target.closest('.quotes__next')) return;
      if (idx >= n) { idx -= n; set(stop(idx)); }
      down = true; start = e.clientX; base = x;
      track.classList.remove('is-snapping'); box.classList.add('is-dragging');
      box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', e => {
      if (!down) return;
      let v = base + e.clientX - start;
      if (v > 0) v = v * 0.3;
      set(v);
    });
    const up = () => {
      if (!down) return; down = false; box.classList.remove('is-dragging');
      let best = 0;
      all.forEach((_, i) => { if (Math.abs(stop(i) - x) < Math.abs(stop(best) - x)) best = i; });
      go(best); restart();
    };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('dragstart', e => e.preventDefault());
    window.addEventListener('resize', () => go(idx % n, false));
    new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen) restart(); else clearInterval(timer); }, { threshold: .4 }).observe(box);
    placeBtn(); window.addEventListener('load', placeBtn); document.fonts && document.fonts.ready.then(placeBtn);
  });

  // ---- Meal prep strip: rows run with the scroll (top row right, bottom row left)
  const strip = document.querySelector('.strip');
  const sda = window.CSS && CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: cover 0% cover 100%');
  if (sda) document.documentElement.classList.add('sda');
  if (strip && sda) {
    // scroll-driven CSS animation runs on the compositor; JS only measures on resize
    const rows = [...strip.querySelectorAll('.strip__row')];
    const size = () => rows.forEach(row => row.style.setProperty('--a', Math.min(row.scrollWidth - innerWidth, innerWidth * 0.6).toFixed(0)));
    size(); window.addEventListener('resize', size); window.addEventListener('load', size);
  } else if (strip) {
    const rows = [...strip.querySelectorAll('.strip__row')];
    let q = false;
    const run = () => {
      q = false;
      const r = strip.getBoundingClientRect(), vh = window.innerHeight, vw = window.innerWidth;
      if (r.bottom < -50 || r.top > vh + 50) return;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      rows.forEach(row => {
        const a = Math.min(row.scrollWidth - vw, vw * 0.6);
        const v = row.classList.contains('strip__row--right') ? -a + p * a : -p * a;
        row.style.transform = `translate3d(${v}px,0,0)`;
      });
    };
    const ask = () => { if (!q) { q = true; requestAnimationFrame(run); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask); window.addEventListener('load', ask); run();
  }

  // fade the rail logo out while the footer (with its big logo) is on screen; play the big logo once
  const footEl = document.querySelector('.footer'), footLogo = document.querySelector('.footer__logo .pp-logo');
  if (footEl && railLogo) {
    let played = false;
    let inFoot = false, inHero = true;
    const mob = window.matchMedia('(max-width: 760px)');   // phones: the small logo stays top-left on the hero too
    const sync = () => { railLogo.classList.toggle('is-hidden', !mob.matches && (inFoot || inHero)); railLogo.classList.toggle('is-big', mob.matches); };
    // phones: the logo lives on the hero only; the 2nd section slides over it and covers it (clipped from the bottom up)
    let lastCut = -1;
    const heroClip = () => {
      if (!mob.matches || !hero) return () => { lastCut = -1; railLogo.style.clipPath = ''; railLogo.style.visibility = ''; };
      const lr = railLogo.getBoundingClientRect(), hb = hero.getBoundingClientRect().bottom;
      const cut = Math.round(Math.max(0, Math.min(lr.height, lr.bottom - hb)));
      if (cut === lastCut) return null;
      return () => { lastCut = cut; railLogo.style.clipPath = cut > 0 ? `inset(0 0 ${cut}px 0)` : ''; railLogo.style.visibility = cut >= lr.height ? 'hidden' : ''; };
    };
    readers.push(heroClip); heroClip()();
    // the footer is fixed underneath (reveal), so judge by how far the page has scrolled
    let fh = 0, end = 0;
    const measure = () => { fh = footEl.offsetHeight; end = document.documentElement.scrollHeight; };
    measure(); window.addEventListener('resize', measure); window.addEventListener('load', measure);
    const footRead = () => {
      const now = window.scrollY + window.innerHeight > end - fh * 0.65;
      if (now === inFoot) return null;
      return () => { inFoot = now; sync(); if (inFoot && footLogo && !played) { played = true; play(footLogo); } };
    };
    const footCheck = () => { const f = footRead(); if (f) f(); else sync(); };
    readers.push(footRead);
    // the big hero logo covers the start; the small rail logo fades in from the 2nd section
    if (hero) new IntersectionObserver(([en]) => { inHero = en.intersectionRatio > 0.5; sync(); }, { threshold: [0, 0.5, 1] }).observe(hero);
    footCheck();
  }

  // ---- ju.st-style section transitions (see style.css "Round 5")
  const fxPanels = [...document.querySelectorAll('.panel--photo, .panel--food, .panel--color')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phoneFx = window.matchMedia('(max-width: 760px)');
  let fxQueued = false;
  const fxUpdate = () => {
    fxQueued = false;
    const vh = window.innerHeight;
    fxPanels.forEach(p => {
      const h = p.offsetHeight;
      // phones: a panel shorter than the screen (testimonials) scrolls normally, so its content shows as soon as it enters
      const ok = !reduceMotion && h <= vh * 1.08;
      p.classList.toggle('fx', ok);
      if (!ok) return;
      const top = p.getBoundingClientRect().top;
      const r = Math.max(-h, Math.min(vh, top));            // >0 entering from below, <0 leaving at the top
      p.style.setProperty('--r', r.toFixed(1));
      const enter = r > 0 ? r / vh : 0;                     // 1 → 0 while it comes in
      // phones: text starts readable (55%) and is fully opaque once the panel is about two-thirds in
      const o = phoneFx.matches ? 1 - 0.45 * Math.min(1, Math.max(0, (enter - 0.35) / 0.5)) : 1 - 0.75 * Math.min(1, enter * 1.4);
      p.style.setProperty('--o', o.toFixed(3));
    });
  };
  const fxQueue = () => { if (!fxQueued) { fxQueued = true; requestAnimationFrame(fxUpdate); } };
  if (sda) {
    // modern browsers: the pin/parallax/fade is a CSS scroll-driven animation (smooth, on the compositor);
    // JS only tells each panel its height on resize
    const fxSize = () => {
      const vh = window.innerHeight;
      const hs = fxPanels.map(p => p.offsetHeight);
      fxPanels.forEach((p, i) => { const ok = !reduceMotion && hs[i] <= vh * 1.08; p.classList.toggle('fxs', ok); p.style.setProperty('--h', hs[i]); });
    };
    fxSize(); window.addEventListener('resize', fxSize); window.addEventListener('load', fxSize);
  } else {
    window.addEventListener('scroll', fxQueue, { passive: true });
    window.addEventListener('resize', fxQueue);
    fxUpdate();
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('is-in'); });
  }, { threshold: phoneFx.matches ? 0.12 : 0.35 });
  document.querySelectorAll('.panel').forEach(p => io.observe(p));
})();
