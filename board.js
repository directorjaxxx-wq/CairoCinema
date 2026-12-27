{
  // The guild board and the food review invite share this form code. Cards are drawn as plain text, never as code.
  const $ = id => document.getElementById(id), NAMES = { crew: 'Crew wanted', help: 'Project needs help', work: 'Looking for work' };
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const cards = $('cards');
  // Orlando is in Florida, so picking Florida shows Orlando cards too.
  let kind = '', place = '';
  const sift = () => {
    let n = 0;
    cards.querySelectorAll('.card').forEach(c => { const at = c.dataset.city || ''; c.hidden = (!!kind && !c.classList.contains(kind)) || (!!place && !at.includes(place) && !(place === 'Florida' && at.includes('Orlando'))); n += !c.hidden; });
    document.querySelectorAll('.sift button').forEach(b => b.setAttribute('aria-pressed', 'place' in b.dataset ? b.dataset.place === place : b.dataset.kind === kind));
    $('boardsay').textContent = n ? '' : 'Nothing pinned here yet. Yours could be the first.';
  };
  const show = list => list.forEach(c => {
    const li = make('li', 'card ' + (NAMES[c.kind] ? c.kind : 'help')), facts = make('p', 'facts', c.city), link = make('a', 'reach', 'Contact');
    li.dataset.city = c.city;
    facts.append(make('br'), make('b', '', c.pay));
    link.href = c.contact.includes('@') && !c.contact.includes('/') ? 'mailto:' + c.contact + '?subject=' + encodeURIComponent('Guild board: ' + c.title) : /^https?:\/\//.test(c.contact) ? c.contact : '#';
    if (link.href.startsWith('http')) { link.target = '_blank'; link.rel = 'noopener nofollow ugc'; }
    link.setAttribute('aria-label', 'Contact ' + c.name + ' about ' + c.title);
    li.append(make('p', 'tape', NAMES[c.kind]), make('h3', '', c.title), facts, make('p', 'body', c.body), make('p', 'from', c.name), link);
    cards.append(li);
  });
  if (cards) {
    document.querySelectorAll('.sift button').forEach(b => { b.onclick = () => { if ('place' in b.dataset) place = b.dataset.place; else kind = b.dataset.kind; sift(); }; });
    fetch('/api/board').then(r => r.ok ? r.json() : Promise.reject()).then(d => { show(d.cards); if (kind || place) sift(); }).catch(() => { $('boardsay').textContent = "The newest cards didn't load. Refresh the page to try again."; });
  }
  const form = $('pin'), say = $('status'), food = form.elements.kind.value === 'food';
  const WHY = {
    empty: 'Something is still blank. Fill it in and send it again.', email: "That email address doesn't look right. Check it and send it again.", adult: 'You need to be 18 or older to send this.',
    place: 'Choose Orlando, Detroit or Florida, then send it again.', pay: 'Choose what it pays, then send it again.', contact: 'Add an email address or a web link for people to use.', phone: 'Take the phone number out of the card, then send it again.', busy: "That's all the cards we can take today. Please try again tomorrow.", long: 'That card is too long. Shorten it and send it again.',
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const f = new FormData(form), b = Object.fromEntries(f), button = form.querySelector('[type=submit]');
    b.adult = f.has('adult'); b.shout = f.has('shout');
    try { b.from = sessionStorage.getItem('from') || ''; } catch (x) {}
    button.disabled = true; say.textContent = 'Sending...';
    try {
      const r = await fetch('/api/board', { method: 'POST', body: JSON.stringify(b) }), d = await r.json();
      if (!d.ok) { say.textContent = WHY[d.error] || "That didn't send. Please try again."; return; }
      form.reset();
      say.textContent = food ? "Got it, thank you. We'll email you if we can make it." : "Got it. We'll read your card and pin it if it's a fit.";
      if (b.shout) { const a = make('a', '', 'Send the $10 for your shout-out'); a.href = 'https://cash.app/$NaviosHL/10'; a.dataset.pay = 'cashapp'; a.target = '_blank'; a.rel = 'noopener'; say.append(' ', a); }
    } catch (x) { say.textContent = "That didn't send. Check your connection and try again."; }
    finally { button.disabled = false; }
  });
}
