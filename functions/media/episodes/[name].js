// Full episodes are bigger than the 25 MB a single file on Pages can be, so each one is stored in pieces at
// /media/episode-parts/<name>/00 and up, with a list.json of their sizes. This puts the pieces back together as one mp4
// for Postiz, Facebook and Instagram. It answers HEAD (real size) and Range (just the piece asked for), like ../[[path]].js.
async function list(request, env, name) {
  if (!/^[a-z0-9-]+\.mp4$/.test(name)) return null;
  const base = new URL('/media/episode-parts/' + name.slice(0, -4) + '/', request.url);
  const r = await env.ASSETS.fetch(new Request(new URL('list.json', base)));
  if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return null;
  const sizes = (await r.json()).sizes;
  return { base, sizes, total: sizes.reduce((a, b) => a + b, 0) };
}

// Whole pieces are piped straight through, so the Worker never touches the bytes and stays inside its small CPU limit.
// Only the first and last piece of a Range are cut in memory. Pieces are 4 MB, which keeps one video under 50 fetches.
async function pump(env, ep, start, end, writable) {
  let at = 0;
  for (let i = 0; i < ep.sizes.length && at <= end; at += ep.sizes[i++]) {
    const from = Math.max(0, start - at), to = Math.min(ep.sizes[i], end - at + 1);
    if (from >= ep.sizes[i]) continue;
    const r = await env.ASSETS.fetch(new Request(new URL(String(i).padStart(2, '0') + '.bin', ep.base), { headers: { 'accept-encoding': 'identity' } }));
    if (!r.ok) throw new Error('piece ' + i + ' is missing');
    if (from === 0 && to === ep.sizes[i]) { await r.body.pipeTo(writable, { preventClose: true }); continue; }
    const cut = new Uint8Array(await r.arrayBuffer(), from, to - from);
    const writer = writable.getWriter();
    await writer.write(cut);
    writer.releaseLock();
  }
  await writable.close();
}

export async function onRequest({ request, env, params, waitUntil }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
  const ep = await list(request, env, String(params.name));
  if (!ep) return new Response('Not found', { status: 404 });
  const headers = new Headers({ 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=3600', 'x-robots-tag': 'noindex' });
  let start = 0, end = ep.total - 1, status = 200;
  const m = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get('range') || '').trim());
  if (m && (m[1] || m[2])) {
    start = m[1] ? Number(m[1]) : Math.max(0, ep.total - Number(m[2]));
    end = m[1] && m[2] ? Math.min(Number(m[2]), ep.total - 1) : ep.total - 1;
    if (start >= ep.total || start > end) { headers.set('content-range', `bytes */${ep.total}`); return new Response(null, { status: 416, headers }); }
    headers.set('content-range', `bytes ${start}-${end}/${ep.total}`);
    status = 206;
  }
  const length = end - start + 1;
  headers.set('content-length', String(length));
  if (request.method === 'HEAD') return new Response(null, { status, headers });
  const { readable, writable } = new FixedLengthStream(length);
  waitUntil(pump(env, ep, start, end, writable).catch((e) => writable.abort(e).catch(() => {})));
  return new Response(readable, { status, headers });
}
