// Lessons that aren't on YouTube yet open with an email (youtube.js takes the others out from behind this). An email opens every lesson for a month, then we ask again.
// The $1 on Cash App is offered after the email. Cash App doesn't tell this site who paid, so the email is what opens the lessons.
(() => {
  const DAYS = 30, DAY = 864e5;
  let kept = null; // in case the browser won't save anything
  const read = () => { try { return JSON.parse(localStorage.getItem('member')) || kept; } catch (e) { return kept; } };
  const keep = m => { kept = m; try { m ? localStorage.setItem('member', JSON.stringify(m)) : localStorage.removeItem('member'); } catch (e) {} document.dispatchEvent(new Event('member')); };
  const open = () => { const m = read(); return !!(m && m.until > Date.now()); };
  const join = async ({ email, name, website, spot }) => {
    let from = ''; try { from = sessionStorage.getItem('from') || ''; } catch (e) {}
    from = new URLSearchParams(location.search).get('from') || from;
    let r = null; try { r = await fetch('/api/list', { method: 'POST', body: JSON.stringify({ act: 'join', email, name, from, website }) }); } catch (e) {}
    if (r && r.status === 400) return false;
    // If the list is down, let them watch today and ask again tomorrow.
    const ok = r && r.ok;
    keep({ email, name, day: ok ? new Date().toDateString() : '', until: Date.now() + (ok ? DAYS : 1) * DAY });
    if (ok && window.countIt) window.countIt('signup', spot || '/');
    return true;
  };
  window.member = { read, keep, open, join };
  // People who signed up before the lessons were locked get their month from today.
  const old = read(); if (old && old.email && !old.until) keep({ ...old, until: Date.now() + DAYS * DAY });

  const lessons = [...document.querySelectorAll('.shorts video, .lesson video')];
  const box = document.createElement('dialog'); box.className = 'gate'; box.setAttribute('aria-labelledby', 'gatehi');
  box.innerHTML = `
    <button type="button" class="gatex" aria-label="Close">&times;</button>
    <div class="gate1">
      <h2 id="gatehi">Watch free with your email</h2>
      <p class="gatetext">It lets us count how many people we help, and we'll tell you when a new lesson is out. It's free, and we don't sell your email.</p>
      <form novalidate>
        <label for="gatename">First name (optional)</label><input id="gatename" name="name2" autocomplete="given-name" maxlength="40">
        <label for="gateemail">Email</label><input id="gateemail" name="email" type="email" autocomplete="email" maxlength="120" required>
        <div class="trap" aria-hidden="true"><label for="gateweb">Leave this empty</label><input id="gateweb" name="website" tabindex="-1" autocomplete="off"></div>
        <p role="status" class="gatesay"></p>
        <button class="button">Start watching</button>
      </form>
      <p class="small">By signing up, you agree to get emails from Film School in a Flash. You can <a href="/leave">stop them</a> any time. Ages 13 and up. <a href="/privacy">Privacy</a></p>
    </div>
    <div class="gate2" hidden>
      <h2 tabindex="-1">You're in for the month</h2>
      <p>Want to chip in $1 this month? We want young people to learn film even if they can't pay for film school, and a dollar helps.</p>
      <a class="button pay" data-pay="cashapp" target="_blank" rel="noopener" href="https://cash.app/$NaviOsHL/1">Cash App $1</a>
      <button type="button" class="button go">Start watching</button>
      <p class="small">Only if you want to. Tips go to CairoCinema and aren't charitable donations. We also give our time to <a href="/lights-camera-literature">Lights Camera Literature</a>, a Maryland nonprofit.</p>
    </div>`;
  document.body.append(box);
  const [one, two] = [box.querySelector('.gate1'), box.querySelector('.gate2')], form = box.querySelector('form'), say = box.querySelector('.gatesay');
  let wanted = null;
  // For /stats: how often the email window opens. Everyone who opens it and doesn't sign up is counted as leaving. "asked" is the lesson they wanted.
  let asked = '';
  const lessonName = v => { const s = v && v.querySelector('source'); return s ? s.getAttribute('src').split('/').pop().replace(/\.\w+$/, '').replace(/[^a-z0-9 -]/gi, '-') : 'no lesson picked'; };
  const tell = (event, item) => { if (window.countIt) window.countIt(event, item); };
  const ask = (video) => {
    wanted = video || null; say.textContent = '';
    const m = read(), again = m && m.email;
    box.querySelector('#gatehi').textContent = again ? 'Welcome back' : 'Watch free with your email';
    box.querySelector('.gatetext').textContent = again ? 'It\u2019s been a month. Check your email below to open the lessons for another one. It\u2019s still free.' : video ? 'This lesson isn\u2019t on YouTube yet, so you get it early. Your email lets us count how many people we help, and we\u2019ll tell you when a new lesson is out. It\u2019s free, and we don\u2019t sell your email.' : 'It lets us count how many people we help, and we\u2019ll tell you when a new lesson is out. It\u2019s free, and we don\u2019t sell your email.';
    if (again) { form.email.value = m.email; form.name2.value = m.name || ''; }
    one.hidden = false; two.hidden = true;
    if (!box.open) { box.showModal(); asked = lessonName(video); tell('wall', asked); }
    form.email.focus();
  };
  const done = () => { box.close(); if (wanted) { const v = wanted; wanted = null; v.scrollIntoView({ block: 'nearest' }); v.play().catch(() => {}); } };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = form.email.value.trim(), b = form.querySelector('button');
    const bad = () => { say.textContent = 'Check your email address and try again.'; form.email.focus(); };
    if (!email || !form.email.checkValidity()) return bad();
    b.disabled = true; say.textContent = 'Opening...';
    const ok = await join({ email, name: form.name2.value.trim(), website: form.website.value, spot: asked });
    if (ok) asked = '';
    b.disabled = false; if (!ok) return bad();
    one.hidden = true; two.hidden = false; two.querySelector('h2').focus();
  });
  box.querySelector('.go').addEventListener('click', done);
  box.querySelector('.gatex').addEventListener('click', () => { if (open()) done(); else { wanted = null; box.close(); } });
  box.addEventListener('click', e => { if (e.target === box) { wanted = null; box.close(); } });

  // On a lesson's own page, count the people who found it closed, so we can see who left without even tapping it.
  if (location.pathname.startsWith('/lessons/')) (window.onYouTube || Promise.resolve()).then(() => setTimeout(() => {
    const v = lessons.find(x => x.isConnected && x.closest('.lesson'));
    if (v && !open()) tell('closed', lessonName(v));
  }, 300));

  // Locked lessons show the picture and a label. Tapping one asks for the email.
  const paint = () => {
    const ok = open();
    lessons.forEach(v => {
      if (!v.lock) {
        const b = v.lock = document.createElement('button'); b.type = 'button'; b.className = 'lock';
        b.setAttribute('aria-label', 'Free with your email: ' + (v.getAttribute('aria-label') || 'this lesson'));
        b.innerHTML = '<span>Free with email</span>';
        b.addEventListener('click', () => ask(v));
        const w = document.createElement('div'); w.className = 'locked'; v.before(w); w.append(v, b);
      }
      v.controls = ok; v.lock.hidden = ok; v.tabIndex = ok ? 0 : -1;
      if (!ok && !v.paused) v.pause();
    });
  };
  document.addEventListener('play', e => { if (lessons.includes(e.target) && !open()) { e.target.pause(); ask(e.target); } }, true);
  // Email first, then Cash App.
  document.addEventListener('click', e => { const a = e.target.closest('a[data-pay]'); if (a && !read()?.email) { e.preventDefault(); e.stopImmediatePropagation(); ask(); } }, true);
  document.addEventListener('member', paint);
  paint();
})();
