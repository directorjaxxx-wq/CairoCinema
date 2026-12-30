// Front page: a tap on a lesson opens its page full screen, right here, and plays it with sound.
// The address changes to the lesson's own page, so sharing and refreshing work, and the phone's back button closes it.
// Playing here uses our own copy, because YouTube's player needs a second tap. "Watch on YouTube" sits under each lesson that's out there.
(() => {
  const cards = [...document.querySelectorAll('.pic[data-v]')]; if (!cards.length) return;
  const L = document.createElement('div'); L.id = 'lp'; L.hidden = true;
  L.setAttribute('role', 'dialog'); L.setAttribute('aria-modal', 'true'); L.setAttribute('aria-labelledby', 'lph');
  L.innerHTML = '<div class="lb"><button type="button" class="bk">Back to lessons</button><button type="button" class="nx">Next lesson</button></div><div class="lv"></div><div class="lt"><h2 id="lph"></h2><p class="ld"></p><button type="button" class="nx"></button><p class="ytl" hidden><a class="yt1" target="_blank" rel="noopener">Watch on YouTube</a><a target="_blank" rel="noopener" href="https://www.youtube.com/channel/UCix2G6NuE_vRSb7c-N9HTqw?sub_confirmation=1">Subscribe</a></p></div>';
  document.body.append(L);
  const q = s => L.querySelector(s), title = i => cards[i].closest('li').querySelector('h3').textContent.trim();
  const V = document.createElement('video'); V.playsInline = true; V.controls = true; V.setAttribute('controlslist', 'nodownload'); // joins the page on the first tap, so count.js doesn't count it a second time
  let at = -1, from = null, y = 0; const name = document.title;

  // Our own counts: a play, how far it got, a finish and a replay, once each per lesson.
  const sent = {}, tell = e => { const k = cards[at].dataset.v, s = sent[k] = sent[k] || new Set(); if (!s.has(e)) { s.add(e); if (window.countIt) window.countIt(e, k); } };
  let ended = false;
  V.addEventListener('play', () => { if (ended && V.currentTime < 1) { ended = false; tell('replay'); } else tell('play'); });
  V.addEventListener('timeupdate', () => { if (V.seeking || !V.duration) return; const p = V.currentTime / V.duration; [['p25', .25], ['p50', .5], ['p75', .75]].forEach(([e, n]) => { if (p >= n) tell(e); }); });
  V.addEventListener('ended', () => { ['p25', 'p50', 'p75', 'done'].forEach(tell); ended = true; });

  const open = i => {
    at = (i + cards.length) % cards.length; ended = false;
    const c = cards[at], k = c.dataset.v, d = c.closest('li').querySelector('h3 + p');
    q('#lph').textContent = title(at); q('.ld').textContent = d ? d.textContent : ''; q('.lt .nx').textContent = 'Next: ' + title((at + 1) % cards.length);
    let yt = null; try { const all = JSON.parse(localStorage.getItem('yt1')) || {}; yt = Object.hasOwn(all, k) ? all[k] : null; } catch (e) {}
    q('.ytl').hidden = !yt; if (yt) q('.yt1').href = 'https://www.youtube.com/' + (yt[1] ? 'watch?v=' : 'shorts/') + encodeURIComponent(yt[0]);
    V.setAttribute('aria-label', title(at)); V.poster = c.querySelector('img').src; V.src = '/media/film-school/' + k + '.mp4'; V.muted = false;
    if (!V.isConnected) q('.lv').append(V);
    L.hidden = false; L.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; document.title = title(at) + ' | Film School in a Flash';
    V.play().catch(e => { if (e.name === 'NotAllowedError') { V.muted = true; V.play().catch(() => {}); } });
  };
  const shut = () => { if (L.hidden) return; V.pause(); V.removeAttribute('src'); V.load(); L.hidden = true; document.documentElement.style.overflow = ''; document.title = name; if (from) from.focus({ preventScroll: true }); };
  const back = () => { if (history.state && history.state.lesson !== undefined) history.back(); else shut(); };
  cards.forEach((c, i) => {
    const go = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // opening in a new tab still works
      e.preventDefault(); from = c; open(i); history.pushState({ lesson: i }, '', c.href); q('.bk').focus({ preventScroll: true });
    };
    c.addEventListener('click', go); const a = c.closest('li').querySelector('h3 a'); if (a) a.addEventListener('click', go);
  });
  q('.bk').addEventListener('click', back);
  L.querySelectorAll('.nx').forEach(b => b.addEventListener('click', () => { open(at + 1); history.replaceState({ lesson: at }, '', cards[at].href); }));
  addEventListener('popstate', e => { if (e.state && e.state.lesson !== undefined) open(e.state.lesson); else shut(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !L.hidden && !document.fullscreenElement) back(); });
})();
