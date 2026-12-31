// A project somebody sent to their crew. The link opens the storyboard and shot list, with a download button.
// POST /api/project  { title, by, paid, shots: [...] }  keeps it and returns a private id
// GET  /api/project?id=...                               gives it back
// It holds the scene and the words, never pictures, emails, phone numbers or the call sheet. It's kept for a year after the last time somebody opens it.
const TABLE = 'CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, body TEXT, day TEXT, seen TEXT)';
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
const day = (back = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(Date.now() - back * 864e5));
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789', MOST = 1500; // most new links in one day, so a robot can't fill it
const fresh = () => { let s = ''; while (s.length < 14) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && s.length < 14) s += ABC[b % 31]; return s; };
const words = (v, n) => String(v || '').slice(0, n);

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return reply({ ok: false }, 503);
    const origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== new URL(request.url).host) return reply({ ok: false }, 403);
    const text = await request.text();
    if (text.length > 400000) return reply({ ok: false, error: 'size' }, 413);
    const b = JSON.parse(text);
    if (!Array.isArray(b.shots) || !b.shots.length || b.shots.length > 40 || !b.shots.every(s => s && s.S && Array.isArray(s.S.o) && Array.isArray(s.S.l) && s.S.c)) return reply({ ok: false }, 400);
    const body = JSON.stringify({ title: words(b.title, 60), by: words(b.by, 60), paid: !!b.paid, shots: b.shots.map(s => ({ t: words(s.t, 300), d: { light: words(s.d?.light, 300), set: words(s.d?.set, 300), block: words(s.d?.block, 300) }, S: s.S })) });
    await env.DB.prepare(TABLE).run();
    const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM projects WHERE day = ?').bind(day()).first();
    if (n >= MOST) return reply({ ok: false }, 429);
    const id = fresh();
    await env.DB.prepare('INSERT INTO projects VALUES (?1, ?2, ?3, ?3)').bind(id, body, day()).run();
    await env.DB.prepare('DELETE FROM projects WHERE seen < ?').bind(day(365)).run();
    return reply({ ok: true, id });
  } catch (e) { console.error('project', e.message); return reply({ ok: false }, 500); }
}
export async function onRequestGet({ request, env }) {
  try {
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!env.DB || !/^[a-z0-9]{14}$/.test(id)) return reply({ ok: false }, 404);
    await env.DB.prepare(TABLE).run();
    const r = await env.DB.prepare('SELECT body, seen FROM projects WHERE id = ?').bind(id).first();
    if (!r) return reply({ ok: false }, 404);
    if (r.seen !== day()) await env.DB.prepare('UPDATE projects SET seen = ?1 WHERE id = ?2').bind(day(), id).run();
    return reply({ ok: true, project: JSON.parse(r.body) });
  } catch (e) { console.error('project', e.message); return reply({ ok: false }, 500); }
}
