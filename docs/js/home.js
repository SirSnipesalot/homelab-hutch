// The few moving things on the front page.
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the line under the word for the part of the page you are in
  const links = $$('.top .tabs a'), marks = links.map((a) => $(a.getAttribute('href')));
  const here = () => { let k = -1; marks.forEach((m, i) => { if (m && m.getBoundingClientRect().top < innerHeight * 0.4) k = i; }); links.forEach((a, i) => a.toggleAttribute('aria-current', i === k)); };
  addEventListener('scroll', here, { passive: true }); addEventListener('resize', here); here();

  // the film runs while you can see it, unless you stop it or your computer asks for no motion
  const v = $('#movie'), key = $('#movie-key'); let stopped = still;
  const say = () => { key.textContent = v.paused ? 'Play' : 'Pause'; }, run = () => v.play().catch(() => say());
  v.addEventListener('play', say); v.addEventListener('pause', say); key.addEventListener('click', () => { stopped = !v.paused; if (stopped) v.pause(); else run(); }); say();
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !stopped) run(); else if (!e.isIntersecting) v.pause(); }, { threshold: 0.25 }).observe(v);

  // three looks into the bay
  const keys = $$('#bay-keys button'), pics = $$('#bay-stack img'); keys.forEach((b, i) => b.addEventListener('click', () => { keys.forEach((q, k) => q.setAttribute('aria-pressed', k === i)); pics.forEach((q, k) => q.classList.toggle('on', k <= i)); }));

  Fit($('#fit-tool'), { gear: window.GEAR });
})();
