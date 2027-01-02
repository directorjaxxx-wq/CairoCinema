// The row at the end of a page that gives people somewhere to go next: the show, a subscribe, a dollar, and a shirt once the Crew Shop opens.
(() => {
  const main = document.querySelector('main'); if (!main) return;
  const page = location.pathname.replace(/\.html$/, ''), lesson = page.startsWith('/lessons/');
  const crumb = document.querySelector('.crumb a[href*="#"]'), SUBJECT = { Lighting: 'chilli', Editing: 'effy', 'On set and after': 'ad' };
  const who = lesson ? (crumb ? crumb.getAttribute('href').split('#')[1] : page.endsWith('room-tone') ? 'sound' : SUBJECT[document.querySelector('.crumb')?.textContent.split('/').pop().trim()] || 'lessons') : 'lessons';
  // Which shirt goes with which teacher. The address is the one the shop already uses.
  const SHIRT = { lessons: ['director', 'Director'], chilli: ['gaffer', 'Gaffer'], effy: ['editor', 'Editor'], sound: ['sound', 'Sound'], ad: ['assistant-director', 'Assistant Director'], nikki: ['actress', 'Actress', 'actor'], india: ['producer', 'Producer'] };
  const cards = [
    { h: 'Watch the show', p: 'Season 1.5 is here. Start with How to Make a Short Film: stakes, pacing, blocking, coverage and your shot list.', a: 'Watch Season 1.5', u: 'https://www.youtube.com/watch?v=tQ5aGQ28dy0' },
    { h: 'Subscribe for free', p: 'New lessons go up on our YouTube channel, Film School in a Flash.', a: 'Subscribe on YouTube', u: 'https://www.youtube.com/channel/UCix2G6NuE_vRSb7c-N9HTqw?sub_confirmation=1' },
    { h: 'Did this help?', p: 'A dollar keeps the lights on and the lessons free. It\u2019s a tip to Navi O\u2019s LLC, not a charitable donation.', a: 'Tip $1 on Cash App', u: 'https://cash.app/$NaviosHL/1', pay: 1 }
  ];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const box = el('section', 'band loop'), wrap = el('div', 'wrap'), list = el('ul', 'loops');
  box.setAttribute('aria-labelledby', 'looph');
  const h = el('h2', '', 'Keep it rolling'); h.id = 'looph';
  const card = c => {
    const li = el('li'), a = el('a', 'button', c.a); a.href = c.u;
    if (/^https:/.test(c.u)) { a.target = '_blank'; a.rel = 'noopener'; }
    if (c.pay) a.dataset.pay = 'cashapp';
    if (c.img) { const i = el('img'); i.src = c.img; i.alt = c.alt; i.width = 560; i.height = 600; i.loading = 'lazy'; li.append(i); }
    li.append(el('h3', '', c.h), el('p', '', c.p), a); return li;
  };
  cards.forEach(c => list.append(card(c)));
  wrap.append(h, list); box.append(wrap);
  const spot = document.getElementById('loopspot');
  if (spot) spot.replaceWith(box); else main.append(box);
  // The shirt shows only while the shop is really open, so nobody is sent to a closed register.
  const shirt = () => { const [slug, name, pic] = SHIRT[who] || SHIRT.lessons; list.prepend(card({ h: 'Wear your position', p: `The ${name} shirt. $35, or $32 for film people and students. US shipping and tax included.`, a: 'See the shirt', u: '/shop?for=' + slug, img: `/images/crew-shop/img/${pic || slug}-front.webp`, alt: `${name} crew shirt` })); };
  // On since Deandre's test order reached Printify (Dec 27, 3 PM). Change to false to hide the shirt cards.
  const SHIRTS_READY = true; if (!SHIRTS_READY) return;
  let was = null; try { was = sessionStorage.getItem('shop'); } catch (e) {}
  if (was) { if (was === 'open') shirt(); return; }
  fetch('/api/checkout').then(r => r.json()).then(d => { try { sessionStorage.setItem('shop', d.open === true ? 'open' : 'shut'); } catch (e) {} if (d.open === true) shirt(); }).catch(() => {});
})();
