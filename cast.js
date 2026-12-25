// The crew. Each character walks around their own section and never leaves it.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // w = one picture's width, n = pictures in the strip, at a height of 600 (the lion's is 168)
  const CAST = {
    jaxxx: { w: 280, n: 4, speed: 78, say: ['Quiet on set.', 'Light first. Talk later.', 'Eyes on the frame.', 'Again. Better.'] },
    effy: { w: 280, n: 4, speed: 92, say: ['Save your work, honey.', 'Cut it. Trust me.', 'Name your files.', 'I can fix that in two clicks.'] },
    chilli: { w: 380, n: 4, speed: 88, say: ['Too bright? Turn it up.', 'Light it like a legend.', 'Beans first. Then lighting.', 'Move the lamp, baby.'] },
    sound: { w: 330, n: 4, speed: 60, say: ['Hey, beautiful people.', 'Hush. You hear that?', 'Headphones on, fam.', 'Love your mama.'] },
    ad: { w: 290, n: 4, speed: 120, say: ['Back to one!', 'Five minutes, people.', 'Who moved my coffee?', 'We are losing the light.'] },
    nikki: { w: 330, n: 5, speed: 74, say: ['Now look.', 'Chin out, baby.', 'The light found me.', 'Do less. Let them come to you.'] },
    india: { w: 330, n: 4, speed: 104, say: ['Budgets are fun! I am fine.', 'Keep your receipts!', 'Did somebody say taxes?', 'Is it warm in here?'] },
    lion: { w: 244, n: 10, h: 168, speed: 120, say: ['', 'Roar.', '', 'Meow.'] }
  };
  const crew = [];
  document.querySelectorAll('.stage[data-who]').forEach(stage => {
    const who = stage.dataset.who, c = CAST[who]; if (!c) return;
    const actor = document.createElement('div'), skin = document.createElement('div'), say = document.createElement('p');
    actor.className = 'actor'; skin.className = 'skin'; say.className = 'say';
    skin.style.backgroundImage = `url(/images/cast/${who}.webp?v=2)`; skin.style.backgroundSize = `${c.n * 100}% 100%`;
    skin.style.aspectRatio = `${c.w} / ${c.h || 600}`;
    actor.append(skin); stage.append(actor, say); stage.setAttribute('aria-hidden', 'true');
    const a = { who, c, stage, actor, skin, say, x: .5, to: .5, wait: 1 + Math.random(), step: 0, line: 0, dir: 1, frame: -1, blink: 2 + Math.random() * 3, on: false, mess: who === 'nikki' };
    crew.push(a); show(a, a.mess ? 4 : 0); place(a, 0);
    // When a lesson in this section plays, walk over to it and watch.
    const home = stage.closest('section');
    if (home) home.addEventListener('play', e => { const v = e.target.getBoundingClientRect(), s = stage.getBoundingClientRect(); a.to = inside(a, (v.left + v.width / 2 - s.left) / s.width); a.watch = e.target; a.wait = 0; hush(a); }, true);
  });
  function show(a, f) { if (a.frame === f) return; a.frame = f; a.skin.style.backgroundPositionX = (f * 100 / (a.c.n - 1)) + '%'; }
  function edge(a) { return Math.min(.5, (a.skin.offsetWidth / 2 + 6) / (a.stage.clientWidth || 1)); }
  function inside(a, x) { const e = edge(a); return Math.min(1 - e, Math.max(e, x)); }
  function place(a, walking) {
    a.x = inside(a, a.x);
    const px = a.x * a.stage.clientWidth, lion = a.who === 'lion', s = Math.sin(a.step);
    a.actor.style.transform = `translateX(${px.toFixed(1)}px)`;
    a.skin.style.transform = lion ? `scaleX(${a.dir})` : walking ? `translateY(${(-Math.abs(s) * 5).toFixed(1)}px) rotate(${(s * 1.6 + a.dir * 1.2).toFixed(2)}deg)` : '';
    if (a.say.textContent) { const w = a.say.offsetWidth / 2 + 6, W = a.stage.clientWidth; a.say.style.transform = `translateX(${Math.min(W - w, Math.max(w, px)).toFixed(1)}px) translateX(-50%)`; }
  }
  function hush(a) { a.say.classList.remove('on'); }
  function talk(a) {
    const t = a.c.say[a.line++ % a.c.say.length]; if (!t) return;
    a.say.textContent = t; a.say.classList.add('on');
  }
  function arrive(a) {
    a.wait = 3.6 + Math.random() * 2.2;
    if (a.watch && !a.watch.paused) { show(a, a.who === 'jaxxx' ? 3 : 0); return; }
    a.watch = null;
    if (a.who === 'lion') { a.rest = 8 + (a.line % 2); show(a, a.rest); talk(a); return; }
    if (a.mess) { a.mess = false; a.stage.classList.add('flash'); setTimeout(() => a.stage.classList.remove('flash'), 700); }
    a.pose = a.line % 2 ? 3 : 2; show(a, a.pose); talk(a);
  }
  function go(a) {   // pick a new spot, always inside this section
    const spots = [.12, .34, .56, .78, .92].map(x => inside(a, x)).filter(x => Math.abs(x - a.x) > .12);
    a.to = spots.length ? spots[Math.floor(Math.random() * spots.length)] : a.x; hush(a);
  }
  if (!crew.length) return;
  let paused = still, last = 0;
  try { paused = paused || localStorage.getItem('crew') === 'still'; } catch (e) {}
  const button = document.querySelector('[data-crew]');
  const label = () => { if (button) button.textContent = paused ? 'Let the crew move' : 'Hold the crew still'; };
  if (button) { button.hidden = false; label(); button.addEventListener('click', () => { paused = !paused; try { localStorage.setItem('crew', paused ? 'still' : 'move'); } catch (e) {} label(); if (paused) crew.forEach(a => { hush(a); show(a, a.who === 'lion' ? 8 : 0); place(a, 0); }); else start(); }); }
  if (paused) crew.forEach(a => { a.mess = false; show(a, a.who === 'lion' ? 8 : 0); });
  const eye = new IntersectionObserver(list => { list.forEach(e => { const a = crew.find(b => b.stage === e.target); if (a) a.on = e.isIntersecting; }); start(); }, { rootMargin: '60px' });
  crew.forEach(a => eye.observe(a.stage));
  addEventListener('resize', () => crew.forEach(a => { a.to = inside(a, a.to); place(a, 0); }));
  let running = false;
  function start() { if (!running && !paused && crew.some(a => a.on)) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    crew.forEach(a => {
      if (!a.on) return;
      const W = a.stage.clientWidth, gap = (a.to - a.x) * W, move = a.c.speed * dt;
      if (Math.abs(gap) > move) {
        a.dir = Math.sign(gap); a.x += a.dir * move / W; a.step += dt * 9; a.gone = true;
        show(a, a.who === 'lion' ? Math.floor(now / 85) % 8 : a.mess ? 4 : 0); place(a, 1);
        return;
      }
      if (a.gone) { a.gone = false; a.x = a.to; place(a, 0); arrive(a); place(a, 0); return; }
      a.wait -= dt; a.blink -= dt;
      if (a.who !== 'lion' && !a.mess) {
        if (a.blink < 0) { show(a, 1); if (a.blink < -.13) { a.blink = 2.4 + Math.random() * 3; show(a, a.wait > 1.6 && a.pose ? a.pose : 0); } }
        else if (a.wait < 1.6 && a.frame === a.pose) show(a, 0);
      }
      if (a.wait < .5) hush(a);
      if (a.wait < 0) { if (a.watch && !a.watch.paused) { a.wait = 1; return; } go(a); if (a.to === a.x) a.wait = 2; }
    });
    if (!paused && crew.some(a => a.on)) requestAnimationFrame(tick); else running = false;
  }
})();
