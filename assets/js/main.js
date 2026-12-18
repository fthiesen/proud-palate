// Proud Palate — menu, scroll reveals, logo colour + animation
(() => {
  const openBtn = document.querySelector('.rail__menu');
  const railLogo = document.querySelector('.rail__logo');
  const menu = document.getElementById('menu');
  const closeBtn = menu.querySelector('.menu__close');

  // ---- Animated logo: play once on load, replay on hover
  const play = svg => { svg.classList.remove('pp-run'); void svg.getBoundingClientRect(); svg.classList.add('pp-run'); };
  document.querySelectorAll('.pp-logo').forEach(svg => {
    play(svg);
    svg.parentElement.addEventListener('mouseenter', () => play(svg));
  });

  // ---- Menu
  const open = () => {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    play(menu.querySelector('.pp-logo'));
    setTimeout(() => menu.querySelector('input').focus({ preventScroll: true }), 300);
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
      if (t) return t.dataset.tone;
    }
    return 'light';
  };
  let ticking = false;
  const updateTone = () => {
    ticking = false;
    [openBtn, railLogo].forEach(el => el.classList.toggle('on-dark', toneAt(el) === 'dark'));
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(updateTone); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateTone();

  // ---- Doodles drift a little with the scroll
  const doodles = [...document.querySelectorAll('.panel .doodle')];
  const drift = () => {
    const vh = innerHeight;
    doodles.forEach((d, i) => {
      const r = d.parentElement.getBoundingClientRect();
      const k = (r.top + r.height / 2 - vh / 2) / vh;      // -1 .. 1 around the middle
      d.style.setProperty('--py', (k * (i % 2 ? -40 : 40)).toFixed(1) + 'px');
    });
  };
  window.addEventListener('scroll', () => requestAnimationFrame(drift), { passive: true });
  drift();

  // ---- Reveal each panel as it comes in
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('is-in'); });
  }, { threshold: 0.35 });
  document.querySelectorAll('.panel').forEach(p => io.observe(p));
})();
