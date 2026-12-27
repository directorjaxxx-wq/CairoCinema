// Adds one to a daily count. It saves totals only: no names, no IP addresses, no cookies.
// Needs a D1 database bound to this Pages project as DB. Without it, nothing is counted and the site works as usual.
const EVENTS = new Set(['view', 'play', 'p25', 'p50', 'p75', 'done', 'replay', 'tip', 'gear', 'join', 'book', 'booked', 'follow', 'app', 'signup', 'shirt', 'rack', 'checkout', 'bought']);
const SOURCES = [['tiktok', 'TikTok'], ['instagram', 'Instagram'], ['youtu', 'YouTube'], ['facebook', 'Facebook'], ['fb.', 'Facebook'], ['google', 'Google'], ['bing', 'Bing'], ['duckduckgo', 'DuckDuckGo'], ['t.co', 'X']];
export const TABLE = 'CREATE TABLE IF NOT EXISTS counts (day TEXT, event TEXT, item TEXT, source TEXT, country TEXT, device TEXT, n INTEGER, PRIMARY KEY (day, event, item, source, country, device))';
let ready = false;

export function sourceName(from) {
  const s = String(from || '').toLowerCase();
  if (!s) return 'Direct';
  if (s === 'app') return 'The app';
  // Ad links carry their own code: ?from=ad-meta-keylight-fb is saved as "Ad: meta keylight fb".
  if (s.startsWith('ad-')) return /^ad-(meta|youtube|tiktok|google)-[a-z0-9-]{1,40}$/.test(s) ? 'Ad: ' + s.slice(3).replace(/-+/g, ' ').trim() : 'Ad: unknown';
  // Short links like filmschoolinaflash.com/effy arrive as ?from=link-effy.
  if (s.startsWith('link-')) return /^link-[a-z]{1,20}$/.test(s) ? 'Short link: ' + s.slice(5) : 'Other';
  const hit = SOURCES.find(([part]) => s.includes(part));
  return hit ? hit[1] : 'Other';
}

export async function onRequestPost({ request, env }) {
  const done = () => new Response(null, { status: 204 });
  try {
    if (!env.DB) return done();
    const here = new URL(request.url).host;
    const origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== here) return done();
    const agent = request.headers.get('user-agent') || '';
    if (/bot|crawl|spider|headless|preview|lighthouse/i.test(agent)) return done();
    const text = await request.text();
    if (text.length > 400) return done();
    const { event, item, from } = JSON.parse(text);
    if (!EVENTS.has(event) || !/^[a-z0-9\/ -]{1,60}$/i.test(item || '')) return done();
    if (!ready) { await env.DB.prepare(TABLE).run(); ready = true; }
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
    const device = /ipad|tablet/i.test(agent) ? 'Tablet' : /mobi|android|iphone/i.test(agent) ? 'Phone' : 'Computer';
    await env.DB.prepare('INSERT INTO counts VALUES (?, ?, ?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1')
      .bind(day, event, item, sourceName(from), (request.cf && request.cf.country) || '??', device).run();
  } catch (e) { /* counting must never break the page */ }
  return done();
}
