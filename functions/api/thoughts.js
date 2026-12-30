// What teachers think of the lighting set. The college page sends their words and how we may use them.
// Anonymous is the default. We never save who sent it, their class or their address, only what they chose to share.
const TABLE = 'CREATE TABLE IF NOT EXISTS thoughts (id INTEGER PRIMARY KEY, day TEXT, words TEXT, share TEXT, state TEXT, name TEXT)';
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const plain = (v, n) => String(v || '').replace(/[\p{Cc}\p{Cf}]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const LIMIT = 200; // most in one day, so a robot can't fill it

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return reply({ ok: false }, 503);
    const origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== new URL(request.url).host) return reply({ ok: false }, 403);
    const text = await request.text();
    if (text.length > 4000) return reply({ ok: false }, 400);
    const b = JSON.parse(text);
    if (b.website) return reply({ ok: true }); // a hidden box that only robots fill in
    const words = plain(b.words, 600), share = ['state', 'name'].includes(b.share) ? b.share : 'anonymous';
    if (words.length < 2) return reply({ ok: false }, 400);
    const state = share === 'anonymous' ? '' : plain(b.state, 30), name = share === 'name' ? plain(b.name, 80) : '';
    if ((share === 'state' && !state) || (share === 'name' && !name)) return reply({ ok: false }, 400);
    await env.DB.prepare(TABLE).run();
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
    const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM thoughts WHERE day = ?').bind(day).first();
    if (n >= LIMIT) return reply({ ok: false }, 429);
    await env.DB.prepare('INSERT INTO thoughts (day, words, share, state, name) VALUES (?, ?, ?, ?, ?)').bind(day, words, share, state, name).run();
    return reply({ ok: true });
  } catch (e) { return reply({ ok: false }, 500); }
}

// The private /stats page reads them with the same key as the stats.
export async function onRequestGet({ request, env }) {
  if (!env.DB || !env.STATS_KEY) return reply({ error: 'setup' }, 503);
  const [a, b] = await Promise.all([hash(request.headers.get('x-stats-key') || ''), hash(env.STATS_KEY)]);
  if (a.reduce((d, v, i) => d | (v ^ b[i]), 0)) return reply({ error: 'key' }, 401);
  await env.DB.prepare(TABLE).run();
  const { results } = await env.DB.prepare('SELECT day, words, share, state, name FROM thoughts ORDER BY id DESC LIMIT 500').all();
  return reply({ thoughts: results });
}
