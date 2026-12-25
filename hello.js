// The welcome video under the title. It starts by itself, with sound where the browser allows it.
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
  if (still) ask('Play with sound'); else addEventListener('load', () => { v.muted = false; v.play().then(heard).catch(silent); });
  b.addEventListener('click', restart);
  v.addEventListener('click', () => { if (!loud || v.ended) restart(); else if (v.paused) v.play(); else v.pause(); });
  v.addEventListener('ended', () => { if (loud && window.countIt) window.countIt('done', 'welcome'); ask(loud ? 'Play again' : 'Play with sound'); });
  // Pause when it scrolls off screen, and when a lesson starts.
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && !v.paused) { away = true; v.pause(); } else if (e.isIntersecting && away) { away = false; v.play().catch(() => {}); }
  }).observe(v);
  document.addEventListener('play', e => { if (e.target !== v) { away = false; v.pause(); } }, true);
})();
