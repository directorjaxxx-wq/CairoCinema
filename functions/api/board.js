// The guild board. People send a job card, someone on the team approves it at /board-desk, and only then does it show.
// There are no comments or replies on purpose. Emails given for our own use never leave this file except to the desk page.
import { sourceName } from './count.js';
const TABLE = 'CREATE TABLE IF NOT EXISTS board (id INTEGER PRIMARY KEY, kind TEXT, title TEXT, city TEXT, pay TEXT, body TEXT, contact TEXT, name TEXT, email TEXT, shout INTEGER, state TEXT, sent TEXT, shown TEXT, source TEXT)';
const reply = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const KINDS = new Set(['crew', 'help', 'work', 'food']);
const PAY = new Set(['Paid', 'Unpaid, with credit', 'Trade', 'Volunteer']);
const PLACES = new Set(['Orlando', 'Detroit', 'Florida']); // where the board is open for now
const DAYS = 30, A_DAY = 60, EACH = 3;
const EMAIL = /^[a-z0-9][a-z0-9._%+'-]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/i;
const PHONE = /(?:\d[\s().-]*){10,}/;
let ready = false;
const setup = async db => { if (!ready) { await db.prepare(TABLE).run(); ready = true; } };
const today = (back = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(Date.now() - back * 864e5));
const line = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const allowed = async (request, env) => {
  if (!env.STATS_KEY) return false;
  const [a, b] = await Promise.all([hash(request.headers.get('x-stats-key') || ''), hash(env.STATS_KEY)]);
  return !a.reduce((d, v, i) => d | (v ^ b[i]), 0);
};
// A public contact is an email address or a web address. Anything else is turned down.
export const contactOf = v => {
  const s = line(v, 200);
  if (EMAIL.test(s)) return s.toLowerCase();
  try { const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); if (/^https?:$/.test(u.protocol) && /\.[a-z]{2,24}$/i.test(u.hostname) && !u.username) return u.href; } catch (e) {}
  return '';
};

export async function onRequestGet({ request, env }) {
  try {
    if (!env.DB) return reply({ ok: false }, 503);
    await setup(env.DB);
    if (new URL(request.url).searchParams.has('desk')) {
      if (!await allowed(request, env)) return reply({ ok: false, error: 'key' }, 401);
      const { results } = await env.DB.prepare("SELECT * FROM board ORDER BY state = 'new' DESC, id DESC LIMIT 300").all();
      return reply({ ok: true, cards: results });
    }
    const { results } = await env.DB.prepare("SELECT id, kind, title, city, pay, body, contact, name, shown FROM board WHERE state = 'up' AND kind <> 'food' AND shown > ? ORDER BY shown DESC, id DESC LIMIT 200").bind(today(DAYS)).all();
    return reply({ ok: true, cards: results });
  } catch (e) { return reply({ ok: false }, 500); }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return reply({ ok: false }, 503);
    const origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== new URL(request.url).host) return reply({ ok: false }, 403);
    const text = await request.text();
    if (text.length > 4000) return reply({ ok: false, error: 'long' }, 400);
    const b = JSON.parse(text);
    await setup(env.DB);
    if (b.act) {
      if (!await allowed(request, env)) return reply({ ok: false, error: 'key' }, 401);
      const id = Number(b.id);
      if (b.act === 'up') await env.DB.prepare("UPDATE board SET state = 'up', shown = ? WHERE id = ?").bind(today(), id).run();
      else if (b.act === 'down') await env.DB.prepare("UPDATE board SET state = 'down' WHERE id = ?").bind(id).run();
      else if (b.act === 'erase') await env.DB.prepare('DELETE FROM board WHERE id = ?').bind(id).run();
      else return reply({ ok: false }, 400);
      return reply({ ok: true });
    }
    if (b.website) return reply({ ok: true }); // a hidden box that only robots fill in
    const kind = String(b.kind), food = kind === 'food';
    const c = { title: line(b.title, 80), city: line(b.city, 60), pay: String(b.pay || ''), body: String(b.body ?? '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 700), name: line(b.name, 60), email: line(b.email, 120).toLowerCase(), contact: contactOf(b.contact) };
    if (!KINDS.has(kind) || !c.title || !c.city || !c.body || !c.name) return reply({ ok: false, error: 'empty' }, 400);
    if (!PLACES.has(c.city)) return reply({ ok: false, error: 'place' }, 400);
    if (!EMAIL.test(c.email)) return reply({ ok: false, error: 'email' }, 400);
    if (b.adult !== true) return reply({ ok: false, error: 'adult' }, 400);
    if (food) c.pay = ''; else {
      if (!PAY.has(c.pay)) return reply({ ok: false, error: 'pay' }, 400);
      if (!c.contact) return reply({ ok: false, error: 'contact' }, 400);
      if (PHONE.test(c.title + ' ' + c.body)) return reply({ ok: false, error: 'phone' }, 400);
    }
    const day = today();
    const { n, mine } = await env.DB.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(email = ?2), 0) AS mine FROM board WHERE sent = ?1').bind(day, c.email).first();
    if (n >= A_DAY || mine >= EACH) return reply({ ok: false, error: 'busy' }, 429);
    await env.DB.prepare("INSERT INTO board (kind, title, city, pay, body, contact, name, email, shout, state, sent, shown, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, '', ?)")
      .bind(kind, c.title, c.city, c.pay, c.body, c.contact, c.name, c.email, b.shout === true ? 1 : 0, day, sourceName(b.from)).run();
    return reply({ ok: true });
  } catch (e) { return reply({ ok: false }, 500); }
}
