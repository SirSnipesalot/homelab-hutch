// The few moving things on the front page.
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the light above the entry of the section you are in
  const links = $$('.top nav a[href^="#"]'), marks = links.map((a) => $(a.getAttribute('href')));
  const here = () => { let k = -1; marks.forEach((m, i) => { if (m && m.getBoundingClientRect().top < innerHeight * 0.4) k = i; }); links.forEach((a, i) => a.toggleAttribute('aria-current', i === k)); };
  addEventListener('scroll', here, { passive: true }); addEventListener('resize', here); here();

  // the film runs while you can see it, unless you stop it or your computer asks for no motion
  const v = $('#movie'), key = $('#movie-key'); let stopped = still;
  const say = () => { key.textContent = v.paused ? 'Play' : 'Pause'; }, run = () => v.play().catch(() => say());
  v.addEventListener('play', say); v.addEventListener('pause', say); key.addEventListener('click', () => { stopped = !v.paused; if (stopped) v.pause(); else run(); }); say();
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !stopped) run(); else if (!e.isIntersecting) v.pause(); }, { threshold: 0.25 }).observe(v);

  // numbers on the picture and in the list belong together
  const dots = $$('.map .dot'), items = $$('.map li'), light = (i) => [dots, items].forEach((L) => L.forEach((e, k) => e.classList.toggle('on', k === i)));
  for (const L of [dots, items]) L.forEach((e, i) => { e.addEventListener('pointerenter', () => light(i)); e.addEventListener('pointerleave', () => light(-1)); e.addEventListener('click', () => light(i)); e.addEventListener('focus', () => light(i)); });

  // three looks into the bay
  const keys = $$('#bay-keys button'), pics = $$('#bay-stack img'); keys.forEach((b, i) => b.addEventListener('click', () => { keys.forEach((q, k) => q.setAttribute('aria-pressed', k === i)); pics.forEach((q, k) => q.classList.toggle('on', k <= i)); }));

  // the line between the two doors
  const s = $('#slide'), r = $('input', s); r.addEventListener('input', () => s.style.setProperty('--at', `${r.value}%`));

  Fit($('#fit-tool'), { gear: window.GEAR });
})();
