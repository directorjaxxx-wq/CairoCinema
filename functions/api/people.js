// Gives the email list to the private /stats page. Same key as the stats.
import { PEOPLE } from './list.js';
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

export async function onRequestGet({ request, env }) {
  if (!env.DB || !env.STATS_KEY) return reply({ error: 'setup' }, 503);
  const [a, b] = await Promise.all([hash(request.headers.get('x-stats-key') || ''), hash(env.STATS_KEY)]);
  if (a.reduce((d, v, i) => d | (v ^ b[i]), 0)) return reply({ error: 'key' }, 401);
  await env.DB.prepare(PEOPLE).run();
  const { results } = await env.DB.prepare('SELECT * FROM people ORDER BY joined DESC, email').all();
  return reply({ people: results });
}
