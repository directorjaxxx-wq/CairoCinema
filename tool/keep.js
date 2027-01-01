// A guest's free hour. It starts the first time they open their link on a device. The review button is there the whole time.
// When the hour ends, the link stops opening everything. A review and an email get them a link for life, which we send ourselves.
window.keep = (() => {
  const $ = i => document.getElementById(i), HOUR = 3600e3;
  const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
  let slug = '', began = 0, on = false, tick = 0;
  const sent = () => get('kept:' + slug);
  const thanks = () => { $('keepform').hidden = true; $('keephead').textContent = 'Thank you'; $('keepsay').textContent = `We have your review. Your link for life is on its way to ${sent()}.`; };
  const box = () => { if (sent()) thanks(); $('keepbox').showModal(); if (window.countIt) window.countIt('press', 'keep-open'); };
  const draw = () => {
    const left = Math.ceil((began + HOUR - Date.now()) / 60000), up = left <= 0;
    const bar = $('hourbar'); if (bar.parentNode !== document.body) document.body.append(bar);
    bar.hidden = false; document.body.classList.add('hour');
    $('hourtext').textContent = sent() ? 'Thank you. Your link for life is on its way.' : up ? 'Your free hour is up' : `Free hour: ${left} min left`;
    $('keepgo').hidden = !!sent();
    if (!up || !on) return;
    on = false; clearInterval(tick); put('klass', ''); window.suite.over(); dispatchEvent(new Event('hourup'));
    if (!sent() && !document.querySelector('dialog[open]')) { $('keephead').textContent = 'Your free hour is up'; box(); }
  };
  const start = s => {
    slug = s; began = +get('hour:' + s) || Date.now(); put('hour:' + s, String(began)); on = true;
    $('keepgo').onclick = box; $('keepx').onclick = () => $('keepbox').close();
    $('keepform').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'), words = f.words.value.trim(), email = f.email.value.trim(), say = t => { $('keepsay').textContent = t; };
      if (words.length < 2) { say('Write a few words first. Good or bad, we want to hear it.'); return f.words.focus(); }
      if (!/^\S+@\S+\.\S+$/.test(email)) { say('Check your email address, so your link gets to you.'); return f.email.focus(); }
      b.disabled = true; say('Sending...');
      try {
        const r = await fetch('/api/suite', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ act: 'keep', slug, words, email, share: f.share.checked, website: f.website.value }) }), j = await r.json();
        if (!j.ok) throw j; put('kept:' + slug, email); thanks(); draw();
      } catch (x) { say(x && x.why === 'email' ? 'Check your email address, so your link gets to you.' : "That didn't send. Your words are still here, so try again in a minute."); }
      b.disabled = false;
    };
    clearInterval(tick); tick = setInterval(draw, 15000); draw();
  };
  return { start, get on() { return on; } };
})();
