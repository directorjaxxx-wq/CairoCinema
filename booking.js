{
  // The booking script in the Director Jaxxx Google account. It lists open times and adds bookings to the calendar.
  const API = 'https://script.google.com/macros/s/AKfycbwgys2FM_DbyqIoqsz56PAQhSViRWgbA3fKEsLylFnTgY8wHbcWYP-Anw6DU1Y5QOc3ug/exec';
  const ZONE = 'America/New_York';
  const $ = (id) => document.getElementById(id);
  const fmt = (o) => new Intl.DateTimeFormat('en-US', { timeZone: ZONE, ...o });
  const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
  const longDay = fmt({ weekday: 'long', month: 'long', day: 'numeric' });
  const clock = fmt({ hour: 'numeric', minute: '2-digit' });
  const form = $('book');
  const MAIL = 'hello@filmschoolinaflash.com';

  let days = new Map(), months = [], at = 0, day = '', start = '';

  const wanted = new URLSearchParams(location.search).get('for');
  if ([...form.service.options].some((o) => o.value === wanted)) form.service.value = wanted;
  // People who come from the social media package emails see that offer's price, not the one-off shoot price.
  if (wanted === 'Film my business and manage social media') {
    document.querySelector('#call .title').textContent = 'Book your free walkthrough';
    document.querySelector('#call .from').textContent = '$300 a month, flat.' + (new URLSearchParams(location.search).get('from') === 'email' ? ' Travel is free.' : '');
    [...document.querySelectorAll('#call p')].find((p) => p.textContent.includes("We'll give you a price")).textContent = "We talk for up to an hour. We'll show you what your first month could look like.";
  }
  // The big buttons fill in the Service box. Each one covers a few services.
  const KIND = { 'Social media management': 'Film my business', 'Film my business and manage social media': 'Film my business', 'Model photo and video shoot': 'Model photo shoot', 'Event photography': 'Event video', 'Live stream': 'Event video' };
  const kind = () => { for (const b of $('kinds').children) b.setAttribute('aria-pressed', b.dataset.v === (KIND[form.service.value] || form.service.value)); };
  $('kinds').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; form.service.value = b.dataset.v; form.service.classList.remove('bad'); kind(); };
  form.service.onchange = kind;
  kind();

  async function load() {
    const res = await fetch(API);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error);
    days = new Map();
    for (const iso of data.slots) {
      const k = dayKey.format(new Date(iso));
      days.set(k, [...(days.get(k) || []), iso]);
    }
    months = [...new Set([...days.keys()].map((k) => k.slice(0, 7)))];
    at = Math.max(0, Math.min(at, months.length - 1));
    if (!days.has(day)) { day = [...days.keys()][0] || ''; } // open on the first free day, so the times show right away
    if (!(days.get(day) || []).includes(start)) start = '';
    draw();
  }

  function draw() {
    $('load').textContent = months.length ? 'Choose a highlighted day to see its open times.' : `No times are open right now. Email ${MAIL} and the team will arrange a call.`;
    $('load').hidden = !!day;
    $('prev').disabled = at === 0;
    $('next').disabled = at >= months.length - 1;
    $('days').replaceChildren();
    if (months.length) {
      const [y, m] = months[at].split('-').map(Number);
      $('month').textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, 1));
      const lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
      let row;
      for (let i = 0; i < Math.ceil((lead + total) / 7) * 7; i++) {
        if (i % 7 === 0) row = $('days').insertRow();
        const cell = row.insertCell(), n = i - lead + 1;
        if (n < 1 || n > total) continue;
        const k = `${months[at]}-${String(n).padStart(2, '0')}`;
        if (!days.has(k)) { cell.textContent = n; continue; }
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = n; b.dataset.day = k;
        b.setAttribute('aria-label', `${longDay.format(new Date(days.get(k)[0]))}, ${days.get(k).length} open`);
        b.setAttribute('aria-pressed', k === day);
        b.onclick = () => { day = k; start = ''; $('status').textContent = ''; draw(); $('dayname').focus({ preventScroll: true }); $('pick').scrollIntoView({ block: 'nearest' }); };
        cell.append(b);
      }
    }
    // weeks that are already gone only push the open days down
    while ($('days').rows.length > 1 && !$('days').rows[0].querySelector('button')) $('days').deleteRow(0);
    $('pick').hidden = !day;
    form.hidden = !start;
    if (!day) return;
    $('dayname').textContent = longDay.format(new Date(days.get(day)[0]));
    $('times').replaceChildren(...days.get(day).map((iso) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = clock.format(new Date(iso));
      b.setAttribute('aria-pressed', iso === start);
      b.onclick = () => { start = iso; $('status').textContent = ''; draw(); $('times').querySelector('[aria-pressed="true"]').focus(); };
      return b;
    }));
  }

  $('prev').onclick = () => { at--; draw(); };
  $('next').onclick = () => { at++; draw(); };

  form.oninput = (e) => { e.target.classList.remove('bad'); e.target.removeAttribute('aria-invalid'); };

  form.onsubmit = async (e) => {
    e.preventDefault();
    const say = (t) => { $('status').textContent = t; };
    const bad = [...form.elements].filter((el) => {
      const wrong = el.willValidate && (!el.checkValidity() || (el.required && !el.value.trim()) || (el === form.phone && el.value.replace(/\D/g, '').length < 7));
      el.classList.toggle('bad', wrong);
      if (wrong) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      return wrong;
    });
    if (bad.length) { say('Fill in the outlined boxes, then book again.'); bad[0].focus(); return; }
    const booking = { ...Object.fromEntries(new FormData(form)), start }, asked = booking.service;
    // The Google script has no place box, so the place goes at the top of the notes.
    booking.notes = ['Place: ' + booking.city + '.', booking.notes].filter(Boolean).join(' ').slice(0, 1000);
    delete booking.city;
    $('send').disabled = true;
    say('Booking the call.');
    try {
      // Plain text keeps this a simple request, which Google's script service needs.
      const post = async (b) => (await fetch(API, { method: 'POST', body: JSON.stringify(b) })).json();
      let out = await post(booking);
      // If the calendar script doesn't know a newer service yet, book it as "Something else" and put the service in the notes.
      if (out.error === 'invalid' && /business|social media/i.test(booking.service)) out = await post({ ...booking, service: 'Something else', notes: `${booking.service}. ${booking.notes || ''}`.trim().slice(0, 1000) });
      if (out.ok) {
        const when = new Date(out.start);
        if (window.countIt) window.countIt('booked', '/book');
        $('summary').textContent = `The Film School in a Flash team will call ${booking.phone.trim()} on ${longDay.format(when)} at ${clock.format(when)} Eastern Time about: ${asked}. A calendar invitation is on its way to ${booking.email.trim()}.`;
        $('pick').hidden = true; form.hidden = true; $('done').hidden = false;
        document.querySelectorAll('.month button, #days button').forEach((b) => { b.disabled = true; });
        $('done').querySelector('h2').focus();
        $('done').scrollIntoView({ block: 'center' });
      } else if (out.error === 'taken') {
        await load();
        $('load').hidden = false;
        $('load').textContent = 'That time was just taken. Choose another one. The details already entered are kept.';
        $('load').scrollIntoView({ block: 'center' });
      } else if (out.error === 'limit') {
        say(`This booking could not be added online. Email ${MAIL} and the team will arrange the call.`);
      } else if (out.error === 'invalid') {
        say('Check the name, phone and email, then book again.');
      } else throw new Error(out.error);
    } catch (err) {
      say(`The calendar did not answer, so the booking may not have gone through. Check for an email invitation. If none arrives, email ${MAIL}.`);
    }
    $('send').disabled = false;
  };

  load().catch(() => { $('load').textContent = `The calendar could not load. Refresh the page, or email ${MAIL} to arrange a call.`; });
}
