// The email list. The front page sends: join (sign up or sign in), back (a member came back today), leave (stop the emails).
// It always answers the same way, so nobody can use it to find out who is on the list.
export const PEOPLE = 'CREATE TABLE IF NOT EXISTS people (email TEXT PRIMARY KEY, name TEXT, joined TEXT, source TEXT, last TEXT, visits INTEGER, active INTEGER)';
import { sourceName } from './count.js';
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const LIMIT = 1000; // most new people in one day, so a robot can't fill the list
let ready = false;

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return reply({ ok: false }, 503);
    const origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== new URL(request.url).host) return reply({ ok: false }, 403);
    const text = await request.text();
    if (text.length > 600) return reply({ ok: false }, 400);
    const b = JSON.parse(text);
    if (b.website) return reply({ ok: true }); // a hidden box that only robots fill in
    const email = String(b.email || '').trim().toLowerCase();
    if (email.length > 120 || !/^[a-z0-9][a-z0-9._%+'-]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/.test(email)) return reply({ ok: false, error: 'email' }, 400);
    const name = String(b.name || '').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '').replace(/^[^\p{L}\p{N}]+/u, '').trim().slice(0, 40);
    if (!ready) { await env.DB.prepare(PEOPLE).run(); ready = true; }
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
    if (b.act === 'leave') {
      await env.DB.prepare('UPDATE people SET active = 0 WHERE email = ?').bind(email).run();
    } else if (b.act === 'back') {
      await env.DB.prepare('UPDATE people SET last = ?1, visits = visits + 1 WHERE email = ?2 AND last <> ?1').bind(day, email).run();
    } else if (b.act === 'join') {
      const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM people WHERE joined = ?').bind(day).first();
      if (n >= LIMIT) return reply({ ok: false }, 429);
      await env.DB.prepare("INSERT INTO people VALUES (?1, ?2, ?3, ?4, ?3, 1, 1) ON CONFLICT(email) DO UPDATE SET active = 1, name = CASE WHEN ?2 = '' THEN name ELSE ?2 END, visits = visits + (last <> ?3), last = ?3")
        .bind(email, name, day, sourceName(b.from)).run();
    } else return reply({ ok: false }, 400);
    return reply({ ok: true });
  } catch (e) { return reply({ ok: false }, 500); }
}
