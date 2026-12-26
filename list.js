// The email sign-up under the welcome video. This device remembers the member, so they see "Welcome back" next time.
(() => {
  const card = document.getElementById('club'); if (!card) return;
  const form = card.querySelector('form'), say = card.querySelector('[role=status]'), hi = document.getElementById('clubhi'), text = document.getElementById('clubtext'), out = document.getElementById('clubout');
  const { read, keep, join } = window.member, tip = card.querySelector('.clubtip'), go = document.getElementById('clubgo');
  const post = body => fetch('/api/list', { method: 'POST', body: JSON.stringify(body) });
  const first = [hi.textContent, text.textContent];
  const show = (m, fresh) => {
    form.hidden = !!m; out.hidden = !m; tip.hidden = !m; if (go) go.hidden = !!m; // email first, then Cash App
    hi.textContent = m ? (fresh ? 'You\u2019re in' : 'Welcome back') + (m.name ? ', ' + m.name : '') + '!' : first[0];
    text.textContent = m ? (fresh ? 'Every lesson is open for a month. We\u2019ll email you when new ones come out.' : 'Good to see you again. If the lessons help, a dollar keeps them free.') : first[1];
  };
  const me = read(); let today = new Date().toDateString();
  document.addEventListener('member', () => { const m = read(); if (m && window.member.open() && out.hidden) show(m, true); });
  if (me && me.email && window.member.open()) {
    show(me);
    if (me.day !== today && navigator.globalPrivacyControl !== true) { post({ act: 'back', email: me.email }).then(r => { if (r.ok) { me.day = today; keep(me); } }).catch(() => {}); }
  }
  // The big button under the title goes straight to the email box.
  if (go) go.addEventListener('click', e => { e.preventDefault(); form.email.focus({ preventScroll: true }); card.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  form.addEventListener('input', () => { say.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const b = form.querySelector('button'), email = form.email.value.trim(), name = form.name2.value.trim();
    if (!form.email.checkValidity() || !email) { say.textContent = 'Check your email address and try again.'; form.email.focus(); return; }
    b.disabled = true; say.textContent = 'Signing you up...';
    if (await join({ email, name, website: form.website.value })) { say.textContent = ''; show(read(), true); hi.focus(); }
    else { say.textContent = 'Check your email address and try again.'; form.email.focus(); }
    b.disabled = false;
  });
  document.getElementById('clubnot').addEventListener('click', () => { keep(null); form.reset(); show(null); form.email.focus(); });
})();
