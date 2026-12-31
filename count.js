// Counts visits, plays, how far each video gets, and button presses. No cookies, no names, no IP addresses.
(() => {
  let off = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  try { off = off || localStorage.getItem('nocount') === '1'; } catch (e) {}
  if (off) return;
  // Links in our posts end with ?from=tiktok and so on. Other visits use the address of the site they came from.
  let from = new URLSearchParams(location.search).get('from') || '';
  if (!from && document.referrer) { const h = new URL(document.referrer).host; if (h !== location.host) from = h; }
  try { from = from || sessionStorage.getItem('from') || ''; if (from) sessionStorage.setItem('from', from); } catch (e) {}
  const page = location.pathname.replace(/\.html$/, '').replace(/^\/index$/, '/') || '/';
  const send = (event, item) => {
    const body = JSON.stringify({ event, item: String(item).slice(0, 60), from: from.slice(0, 80) });
    if (!(navigator.sendBeacon && navigator.sendBeacon('/api/count', body))) fetch('/api/count', { method: 'POST', body, keepalive: true }).catch(() => {});
  };
  window.countIt = send;
  send('view', page);

  document.querySelectorAll('video').forEach(v => {
    const name = () => ((v.currentSrc || '').split('/').pop() || 'video').replace(/\.\w+$/, '').replace(/[^a-z0-9 -]/gi, '-');
    if (v.autoplay && v.muted) return; // background video, nobody pressed play
    if (v.id === 'hello') return; // starts by itself, so hello.js counts only the plays with sound
    let sent = new Set(), ends = 0;
    const once = (e) => { if (!sent.has(e)) { sent.add(e); send(e, name()); } };
    v.addEventListener('play', () => { if (ends && v.currentTime < 1) { if (ends === 1) send('replay', name()); ends++; } else once('play'); });
    v.addEventListener('timeupdate', () => {
      if (v.seeking || !v.duration) return;
      const p = v.currentTime / v.duration;
      if (p >= 0.25) once('p25');
      if (p >= 0.5) once('p50');
      if (p >= 0.75) once('p75');
    });
    v.addEventListener('ended', () => { ['p25', 'p50', 'p75', 'done'].forEach(once); // a finish always counts as halfway too
      ends = ends || 1; });
  });

  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || !a.href) return;
    if (a.dataset.pay) return send('tip', a.dataset.pay);
    if (a.dataset.suite) return send('press', 'try-' + a.dataset.suite.slice(0, 50));
    if (a.closest('.gear')) { const v = a.closest('li').querySelector('video source'); return send('gear', v ? v.getAttribute('src').split('/').pop().replace('.mp4', '') : page); }
    const u = new URL(a.href, location.href);
    if (u.host === location.host && u.pathname.replace('.html', '') === '/book' && page !== '/book') return send('book', page);
    if (u.host === location.host && u.pathname.replace('.html', '') === '/join' && page !== '/join') return send('join', page);
    if (/tiktok|instagram|youtube|facebook/.test(u.host)) send('follow', u.host.replace('www.', '').split('.')[0]);
  }, true);
})();
