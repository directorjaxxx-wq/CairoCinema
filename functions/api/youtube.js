// Tells the site which lessons are out on YouTube, so those play from YouTube and stay open to everyone.
// It reads the channel's public feed at most every 10 minutes and remembers what it finds, so new videos switch over by themselves.
import { LESSONS, WIDE } from '../youtube-titles.js';
const FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCix2G6NuE_vRSb7c-N9HTqw';
const FIRST = { '01-key-light': 'CvqhUaKkK2Y', '02-fill-light': 'mNm8BC00GcY', '03-backlight': '0o18A7K_Noc', 'chilli-01-hard-or-soft-light': 'ogeL2Fbrxcs', '09-high-or-low-angle': 'uPg2RR0ivKM', 'chilli-04-butterfly-light': 'IlRZqdj9tnM', '19-dolly-zoom': 'ZZG-1H87rYo', '36-proxies': 'QsG0W66vats', '37-one-cut-four-apps': 'fDO4sN7VYDk' };
const plain = s => s.replace(/&#39;|&apos;|['\u2019]/g, '').replace(/&quot;/g, ' ').replace(/&amp;/g, ' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function readFeed(xml) {
  const found = {};
  for (const [, e] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = (/<yt:videoId>([\w-]{11})<\/yt:videoId>/.exec(e) || [])[1];
    const title = plain((/<title>([\s\S]*?)<\/title>/.exec(e) || [])[1] || '');
    const about = plain(((/<media:description>([\s\S]*?)<\/media:description>/.exec(e) || [])[1] || '').trim().split('\n')[0]).slice(0, 70);
    const lesson = LESSONS[title] || LESSONS[about];
    if (id && lesson) found[lesson] = id; // newest first in the feed, so the oldest upload of a lesson wins
  }
  return found;
}

let ready = false;
export async function onRequestGet({ env }) {
  let ids = { ...FIRST }, checked = 'never';
  try {
    if (env.DB) {
      if (!ready) { await env.DB.prepare('CREATE TABLE IF NOT EXISTS youtube (lesson TEXT PRIMARY KEY, id TEXT, at INTEGER)').run(); ready = true; }
      const rows = (await env.DB.prepare('SELECT lesson, id, at FROM youtube').all()).results;
      const last = rows.find(r => r.lesson === '_checked');
      rows.forEach(r => { if (r.lesson[0] !== '_' && !ids[r.lesson]) ids[r.lesson] = r.id; });
      checked = last ? last.id : 'never';
      if (!last || Date.now() - last.at > 6e5) {
        // Mark it first, so many visitors at once don't all ask YouTube.
        const mark = said => env.DB.prepare('INSERT INTO youtube VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET id = excluded.id, at = excluded.at').bind('_checked', said, Date.now()).run();
        await mark('checking');
        const r = await fetch(FEED, { signal: AbortSignal.timeout(5000) });
        checked = r.ok ? 'ok' : 'error ' + r.status;
        if (r.ok) for (const [lesson, id] of Object.entries(readFeed(await r.text()))) {
          if (ids[lesson]) continue;
          ids[lesson] = id;
          await env.DB.prepare('INSERT OR IGNORE INTO youtube VALUES (?, ?, ?)').bind(lesson, id, Date.now()).run();
        }
        await mark(checked);
      }
    }
  } catch (e) { checked = 'failed'; }
  const lessons = {};
  for (const [lesson, id] of Object.entries(ids)) lessons[lesson] = WIDE.has(lesson) ? [id, 1] : [id];
  return Response.json({ lessons, checked }, { headers: { 'cache-control': 'public, max-age=120' } });
}
