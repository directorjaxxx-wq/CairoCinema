// The email sign-up under the welcome video. This device remembers the member, so they see "Welcome back" next time.
(() => {
  const card = document.getElementById('club'); if (!card) return;
  const form = card.querySelector('form'), say = card.querySelector('[role=status]'), hi = document.getElementById('clubhi'), text = document.getElementById('clubtext'), out = document.getElementById('clubout');
  const read = () => { try { return JSON.parse(localStorage.getItem('member')); } catch (e) { return null; } };
  const keep = m => { try { m ? localStorage.setItem('member', JSON.stringify(m)) : localStorage.removeItem('member'); } catch (e) {} };
  const post = body => fetch('/api/list', { method: 'POST', body: JSON.stringify(body) });
  const first = [hi.textContent, text.textContent];
  const show = (m, fresh) => {
    form.hidden = !!m; out.hidden = !m;
    hi.textContent = m ? (fresh ? 'You\u2019re in' : 'Welcome back') + (m.name ? ', ' + m.name : '') + '!' : first[0];
    text.textContent = m ? (fresh ? 'We\u2019ll email you when new lessons and shows come out.' : 'Good to see you again. If the lessons help, a dollar keeps them free.') : first[1];
  };
  const me = read(); let today = new Date().toDateString();
  if (me && me.email) {
    show(me);
    if (me.day !== today && navigator.globalPrivacyControl !== true) { post({ act: 'back', email: me.email }).then(r => { if (r.ok) { me.day = today; keep(me); } }).catch(() => {}); }
  }
  form.addEventListener('input', () => { say.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const b = form.querySelector('button'), email = form.email.value.trim(), name = form.name2.value.trim();
    if (!form.email.checkValidity() || !email) { say.textContent = 'Check your email address and try again.'; form.email.focus(); return; }
    let from = ''; try { from = sessionStorage.getItem('from') || ''; } catch (e) {}
    from = new URLSearchParams(location.search).get('from') || from;
    b.disabled = true; say.textContent = 'Signing you up...';
    try {
      const r = await post({ act: 'join', email, name, from, website: form.website.value });
      if (r.status === 400) { say.textContent = 'Check your email address and try again.'; form.email.focus(); }
      else if (!r.ok) throw 0;
      else { const m = { email, name, day: today }; keep(m); say.textContent = ''; show(m, true); hi.focus(); if (window.countIt) window.countIt('signup', '/'); }
    } catch (err) { say.textContent = 'That didn\u2019t go through. Try again in a minute.'; }
    b.disabled = false;
  });
  document.getElementById('clubnot').addEventListener('click', () => { keep(null); form.reset(); show(null); form.email.focus(); });
})();
