// 1. No save options on our videos and pictures.  2. "Get the app": puts the site on a phone or computer like an app.
(() => {
  const ours = 'video, img, .stage, .helloscreen';
  const lock = v => { v.setAttribute('controlslist', 'nodownload'); };
  document.querySelectorAll('video').forEach(lock);
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest(ours)) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('video, img')) e.preventDefault(); });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

  const b = document.getElementById('getapp'); if (!b) return;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return; // already in the app
  b.hidden = false;
  const count = what => { if (window.countIt) window.countIt('app', what); };
  let ask = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  addEventListener('appinstalled', () => { b.hidden = true; count('installed'); });

  const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /android/i.test(ua);
  const inside = /Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance/i.test(ua);   // the small browsers inside social apps can't install
  const steps = inside ? ['Tap the menu (three dots) at the top of this screen.', `Choose to open the page in ${ios ? 'Safari' : 'Chrome'} or your browser.`, 'Tap "Get the app" again there.']
    : ios ? ['Tap the Share button (a square with an arrow pointing up).', 'Scroll down and tap "Add to Home Screen".', 'Tap "Add".']
    : android ? ['Open your browser menu (three dots).', 'Tap "Install app" or "Add to Home screen".', 'Tap "Install".']
    : /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua) ? ['Open the File menu at the top of your screen.', 'Click "Add to Dock".', 'Click "Add".']
    : ['Open this site in Chrome or Edge.', 'Click the install icon at the right end of the address bar.', 'Click "Install".'];
  const box = document.createElement('dialog'); box.className = 'appbox'; box.setAttribute('aria-labelledby', 'apphow');
  box.innerHTML = '<img src="/images/app/icon-192.png" width="96" height="96" alt=""><h2 id="apphow">Get the app</h2><ol></ol><form method="dialog"><button class="button">Got it</button></form>';
  steps.forEach(s => { const li = document.createElement('li'); li.textContent = s; box.querySelector('ol').append(li); });
  document.body.append(box);
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  b.addEventListener('click', async () => {
    count('button');
    if (!ask) return box.showModal();
    const p = ask; ask = null; p.prompt(); await p.userChoice.catch(() => {});
  });
})();
