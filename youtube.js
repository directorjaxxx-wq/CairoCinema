// Lessons that are out on YouTube play from YouTube, open to everyone, so the views count there.
// Lessons that aren't out yet play on our own player, open to everyone too. They switch over by themselves (see functions/api/youtube.js).
(() => {
  const saved = 'yt1';
  const loaded = new Promise(r => document.readyState === 'loading' || document.readyState === 'interactive' ? addEventListener('DOMContentLoaded', r, { once: true }) : r());
  let old = {}; try { old = JSON.parse(localStorage.getItem(saved)) || {}; } catch (e) {}
  const fresh = fetch('/api/youtube').then(r => r.json()).then(d => { try { localStorage.setItem(saved, JSON.stringify(d.lessons)); } catch (e) {} return d.lessons; }).catch(() => old);
  const slow = new Promise(r => setTimeout(() => r(old), 3500));
  const key = v => { const s = v.querySelector('source'); return s ? s.getAttribute('src').split('/').pop().replace(/\.mp4.*$/, '') : ''; };
  const lessonVideos = () => document.querySelectorAll('.shorts video, .lesson video');

  const swap = lessons => lessonVideos().forEach(v => {
    const k = key(v), hit = Object.hasOwn(lessons, k) && lessons[k]; if (!hit || !v.paused) return;
    v.closest('.shorts') ? card(v) : player(v, k, hit[0], !!hit[1]);
  });
  window.onYouTube = Promise.race([fresh, slow]).then(async l => { await loaded; swap(l); });
  fresh.then(async l => { await window.onYouTube; swap(l); });

  // Front page: the picture opens the lesson, where the YouTube player is.
  function card(v) {
    const link = v.closest('li').querySelector('h3 a'); if (!link) return;
    const a = document.createElement('a'), img = document.createElement('img'), tag = document.createElement('span');
    a.className = 'ytcard'; a.href = link.href; a.setAttribute('aria-label', 'Watch ' + link.textContent);
    img.loading = 'lazy'; img.alt = ''; img.width = 540; img.height = 960; img.src = v.getAttribute('poster') || v.dataset.poster; tag.textContent = 'Watch';
    a.append(img, tag); v.pause(); v.replaceWith(a);
  }

  // Lesson page: YouTube's own player. It never starts by itself, because YouTube counts a view when the visitor presses play.
  function player(v, k, id, wide) {
    const spot = v, up = document.querySelector('.lesson .upnext');
    const quiet = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
    const box = document.createElement('div'); box.className = 'yt' + (wide ? ' ytwide' : '');
    const f = document.createElement('iframe'); f.id = 'ytplayer'; f.title = v.getAttribute('aria-label') || document.title;
    f.src = `https://www.youtube${quiet ? '-nocookie' : ''}.com/embed/${id}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}`;
    f.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    const p = document.createElement('p'); p.className = 'ytlinks';
    p.innerHTML = `<a class="button" target="_blank" rel="noopener" href="https://www.youtube.com/${wide ? 'watch?v=' : 'shorts/'}${id}">Watch on YouTube</a><a target="_blank" rel="noopener" href="https://www.youtube.com/channel/UCix2G6NuE_vRSb7c-N9HTqw?sub_confirmation=1">Subscribe</a>`;
    box.append(f, p); if (up) box.append(up);
    v.pause(); spot.replaceWith(box);
    if (wide) box.closest('.lesson')?.classList.add('haswide');

    // Our own counts (plays, how far, finished) and "Up next" keep working.
    const sent = new Set(), once = e => { if (!sent.has(e)) { sent.add(e); if (window.countIt) window.countIt(e, k); } };
    let timer;
    const state = ({ data, target }) => {
      clearInterval(timer);
      if (data === 1) {
        once('play'); document.dispatchEvent(new Event('ytplay'));
        timer = setInterval(() => { const d = target.getDuration(), t = target.getCurrentTime(); if (!d) return; [['p25', .25], ['p50', .5], ['p75', .75]].forEach(([e, at]) => { if (t / d >= at) once(e); }); }, 500);
      }
      if (data === 0) { once('p25'); once('p50'); once('p75'); once('done'); document.dispatchEvent(new Event('ytended')); }
    };
    // If the video was taken down on YouTube, our own copy comes back.
    const gone = ({ data }) => { if (![100, 101, 150].includes(data)) return; clearInterval(timer); box.replaceWith(spot); if (up) spot.after(up); box.remove(); };
    const make = () => new YT.Player(f, { events: { onStateChange: state, onError: gone } });
    if (window.YT && YT.Player) make();
    else { window.onYouTubeIframeAPIReady = make; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s); }
  }

  // The series frame at the top of the front page. The welcome video stays quiet while the show is playing, and our own counts work.
  const show = document.getElementById('seriesplayer'), hi = document.getElementById('hello');
  if (show) {
    let on = false, now = 's15-how-to-make-a-short-film', yt = null; const sent = new Set(), once = e => { if (!sent.has(e + now)) { sent.add(e + now); if (window.countIt) window.countIt(e, now); } };
    // Season 1.5: a tap on an episode's picture puts it in the frame, where the visitor presses play. Until the player is ready, the link opens YouTube.
    const eps = document.querySelectorAll('.eps a');
    eps.forEach(a => a.addEventListener('click', e => {
      if (!yt || !yt.cueVideoById || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); e.stopPropagation(); now = a.dataset.name; on = false; yt.cueVideoById(a.dataset.ep);
      eps.forEach(x => x === a ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'));
      const t = a.textContent.trim(); document.getElementById('showtitle').textContent = t; show.title = 'Film School in a Flash, Season 1.5: ' + t;
      show.scrollIntoView({ block: 'nearest' });
    }));
    if (hi) hi.addEventListener('play', () => { if (on) hi.pause(); });
    const make = () => new YT.Player(show, { events: { onReady: ({ target }) => { yt = target; }, onStateChange: ({ data }) => {
      on = data === 1 || data === 3; if (on && hi) hi.pause();
      if (data === 1) once('play'); if (data === 0) once('done');
    } } });
    if (window.YT && YT.Player) make();
    else { const before = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (before) before(); make(); }; const t = document.createElement('script'); t.src = 'https://www.youtube.com/iframe_api'; document.head.append(t); }
  }
})();
