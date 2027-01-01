// What's free: Free play, two Match it looks and three storyboard shots. The $5 plan opens the rest: more shots, your own logo and every look. A class gets it all free.
window.suite = (() => {
  const FREE = 3, PORTAL = 'https://billing.stripe.com/p/login/8x2cN64GaczF9U4cWhd7q00', $ = i => document.getElementById(i);
  const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
  const ask = async b => { const r = await fetch('/api/suite', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); const j = await r.json(); if (!r.ok) throw j; return j; };
  let code = get('suite'), on = false, info = {}, klass = '', used = +get('shots') || 0, then = null, wait = Promise.resolve();
  const TRY = /^phone-game\./.test(location.hostname); // the test address: no email, no pay wall
  let seeing = false; // a project from somebody on the plan has no watermark while you look at it
  const open = () => on || !!klass || seeing || TRY, left = () => Math.max(0, FREE - used);
  const say = (t, el = 'psay') => { $(el).textContent = t; };
  let was = null;
  const draw = () => {
    if (was !== open()) { was = open(); dispatchEvent(new Event('suite')); } // the watermark comes and goes with the plan
    const l = $('planline'); if (!l) return;
    const t = l.querySelector('span'), go = $('planbtn'), m = $('planman');
    t.textContent = klass ? window.keep && window.keep.on ? 'Everything is open during your free hour.' : 'Your class has this free. Make as many plans as you want.' : on ? info.test ? 'Test code is on. Everything is open.' : info.ending ? 'Your plan ends ' + new Date(info.until * 1000).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) + '. It works until then.' : 'The Lighting Suite is on. Make as many plans as you want.' : left() ? `Your first design plan is free, with room for three shots. ${left()} left.` : 'Your free design plan is full. Keep going for $5 a month.';
    const top = $('plantop'); top.textContent = on && !info.test ? 'My plan' : open() ? 'Everything is open' : 'Enter code or sign up'; top.disabled = open() && !(on && !info.test);
    go.hidden = open(); m.hidden = !on || info.test; $('planout').hidden = !on;
  };
  const show = ok => { then = ok || null; say(''); $('phead').textContent = left() ? 'The Lighting Suite, $5 a month' : 'Keep designing for $5 a month'; $('suitebox').showModal(); if (window.countIt) window.countIt('press', 'suite-open'); };
  const pass = (c, r) => { on = true; info = r || {}; code = c; put('suite', c); draw(); };
  const enter = async (c, again) => { const r = await ask({ act: 'in', code: c, again }); if (r.ok) pass(c, r); else { on = false; info = r; if (again) { if (r.why !== 'card') put('suite', ''); } draw(); } return r; };
  const WHY = { code: "That code didn't work. Check it and try again.", old: 'That test code has ended.', card: 'Your last payment didn\'t go through. Tap "Lost your code, or want to cancel?" below to update your card.', ended: 'That plan has ended. Subscribe again to keep going.' };
  const boot = () => {
    $('planbtn').onclick = () => show(); $('plantop').onclick = () => on ? window.open(PORTAL, '_blank', 'noopener') : show(); $('planx').onclick = () => $('suitebox').close(); $('planman').href = $('planlost').href = PORTAL;
    $('planout').onclick = () => { on = false; info = {}; code = ''; put('suite', ''); draw(); };
    const buy = plan => async e => { const b = e.target, was = b.textContent; b.disabled = true; b.textContent = 'Opening the pay page...'; try { const r = await ask({ act: 'buy', plan }); if (window.countIt) window.countIt('press', plan === 'year' ? 'suite-buy-year' : 'suite-buy'); location.href = r.url; } catch { say("The pay page didn't open. Try again in a minute."); b.disabled = false; b.textContent = was; } };
    $('subgo').onclick = buy('month'); $('subyear').onclick = buy('year');
    $('signin').onsubmit = async e => { e.preventDefault(); const c = $('pcode').value.trim(); if (!c) return $('pcode').focus(); if (/^film$/i.test(c)) return say('FILM is a discount code. Tap Subscribe, then type it on the pay page. Your first month will be $2.'); say('One second...'); try { const r = await enter(c); if (!r.ok) return say(WHY[r.why] || WHY.code); $('suitebox').close(); const f = then; then = null; f && f(); } catch { say("We couldn't check that. Try again in a minute."); } };
    const q = new URLSearchParams(location.search), id = q.get('suite');
    if (id) {
      history.replaceState(null, '', location.pathname + '#set');
      const d = $('welcome'); wait = (async () => {
        for (let i = 0; i < 4; i++) { try { const r = await ask({ act: 'paid', id }); if (r.ok) { pass(r.code, { ok: true }); $('mycode').textContent = r.code; d.showModal(); return; } } catch {} await new Promise(r => setTimeout(r, 1500)); }
        show(); say('Your payment is still going through. Refresh this page in a minute, or email hello@filmschoolinaflash.com and we will fix it.');
      })();
      $('copycode').onclick = async e => { try { await navigator.clipboard.writeText($('mycode').textContent); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Write it down'; } }; $('welgo').onclick = () => d.close();
    } else if (code) { on = true; draw(); wait = enter(code, 1).then(r => { if (!r.ok && r.why == 'card') { show(); say(WHY.card); } }).catch(() => {}); } // if our side is down, members stay in
    draw();
  };
  return { boot, draw, show, view: v => { seeing = !!v; draw(); }, get on() { return on; }, get open() { return open(); },
    seat: async slug => { klass = slug; draw(); try { const r = await ask({ act: 'seat', slug }); if (!r.ok) { klass = ''; draw(); return false; } if (r.hour && window.keep) { window.keep.start(slug); draw(); } } catch {} return true; },
    over: () => { klass = ''; draw(); },
    gate: async ok => { await wait; open() ? ok() : show(ok); },
    shot: async ok => { await wait; if (open() || left()) return ok(); show(ok); },
    made: () => { if (!open()) { used++; put('shots', String(used)); draw(); } }, had: n => { if (n > used) { used = Math.min(FREE, n); put('shots', String(used)); draw(); } } };
})();
