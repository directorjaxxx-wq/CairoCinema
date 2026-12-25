// Gives the totals to the private /stats page. The key is the STATS_KEY secret in the Cloudflare project settings.
import { TABLE } from './count.js';
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

export async function onRequestGet({ request, env }) {
  if (!env.DB || !env.STATS_KEY) return reply({ error: 'setup' }, 503);
  const [a, b] = await Promise.all([hash(request.headers.get('x-stats-key') || ''), hash(env.STATS_KEY)]);
  if (a.reduce((d, v, i) => d | (v ^ b[i]), 0)) return reply({ error: 'key' }, 401);
  await env.DB.prepare(TABLE).run();
  const days = Math.min(Math.max(parseInt(new URL(request.url).searchParams.get('days')) || 30, 1), 400);
  const from = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(Date.now() - (days - 1) * 864e5));
  const { results } = await env.DB.prepare('SELECT * FROM counts WHERE day >= ? ORDER BY day').bind(from).all();
  return reply({ from, rows: results });
}
