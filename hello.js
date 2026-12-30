// The welcome video on the front page. It starts by itself when it's on screen, with sound where the browser allows it.
// Most browsers don't, so there it starts silent (the words are on screen) and a button turns the sound on.
(() => {
  const v = document.getElementById('hello'), b = document.getElementById('hellosound'); if (!v || !b) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loud = false, away = false, counted = false;
  v.src = matchMedia('(max-width: 699px)').matches ? 'media/welcome-small.mp4' : 'media/welcome.mp4';
  const ask = (t) => { b.textContent = t; b.hidden = false; };
  const heard = () => { loud = true; b.hidden = true; if (!counted && window.countIt) { counted = true; window.countIt('play', 'welcome'); } };
  const restart = () => { v.muted = false; v.currentTime = 0; v.play().then(heard).catch(() => ask('Play with sound')); };
  const silent = () => { v.muted = true; v.play().then(() => ask('Tap for sound')).catch(() => ask('Play with sound')); };
  // It sits lower on the page now, so it waits until it's on screen.
  let begun = still; if (still) ask('Play with sound');
  const begin = () => { begun = true; v.muted = false; v.play().then(heard).catch(silent); };
  b.addEventListener('click', restart);
  // Where the browser held the sound back, the first tap or key press anywhere on the page turns it on.
  // Links, buttons and lessons keep doing their own job.
  let moved = false;
  const first = (e) => {
    if (loud || moved || v.paused || (e.target.closest && e.target.closest('a, button, video, summary, input'))) return;
    if (e.type === 'keydown' && /^(Tab|Escape|Shift|Control|Alt|Meta)$/.test(e.key)) return;
    v.muted = false; v.play().then(() => { v.currentTime = 0; heard(); }).catch(() => { v.muted = true; v.play().catch(() => {}); });
  };
  addEventListener('touchstart', () => { moved = false; }, { passive: true });
  addEventListener('touchmove', () => { moved = true; }, { passive: true });
  ['touchend', 'click', 'keydown'].forEach(t => addEventListener(t, first));
  v.addEventListener('click', () => { if (!loud || v.ended) restart(); else if (v.paused) v.play(); else v.pause(); });
  // How far people got, only with the sound on, the same as plays. A finish always counts as halfway too.
  const sent = new Set(), far = (p) => { if (loud && window.countIt) [['p25', 0.25], ['p50', 0.5], ['p75', 0.75], ['done', 1]].forEach(([e, at]) => { if (p >= at && !sent.has(e)) { sent.add(e); window.countIt(e, 'welcome'); } }); };
  v.addEventListener('timeupdate', () => { if (!v.seeking && v.duration) far(Math.min(v.currentTime / v.duration, 0.99)); });
  v.addEventListener('ended', () => { far(1); ask(loud ? 'Play again' : 'Play with sound'); });
  // Pause when it scrolls off screen, and when a lesson starts.
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !begun) { begin(); return; }
    if (!e.isIntersecting && !v.paused) { away = true; v.pause(); } else if (e.isIntersecting && away) { away = false; v.play().catch(() => {}); }
  }, { threshold: 0.3 }).observe(v);
  document.addEventListener('play', e => { if (e.target !== v) { away = false; v.pause(); } }, true);
})();
