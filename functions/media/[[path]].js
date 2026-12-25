// Two things Pages leaves out that Postiz needs to upload a video to YouTube:
// 1. HEAD: the real file size.  2. GET with a Range header: just the piece asked for.
// A normal GET (no Range) goes straight to the file, untouched.
const load = (request, env) => env.ASSETS.fetch(new Request(request.url, { headers: { 'accept-encoding': 'identity' } }));

async function sized(file) {
  const said = file.headers.get('content-length');
  if (said && !file.headers.get('content-encoding')) return { size: Number(said), data: null };
  const data = await file.arrayBuffer();
  return { size: data.byteLength, data };
}

export async function onRequestHead({ request, env }) {
  const file = await load(request, env);
  const headers = new Headers(file.headers);
  if (file.ok) {
    const { size, data } = await sized(file);
    if (!data) await file.body?.cancel();
    headers.delete('content-encoding');
    headers.set('content-length', String(size));
    headers.set('accept-ranges', 'bytes');
  }
  return new Response(null, { status: file.status, headers });
}

export async function onRequestGet({ request, env, next }) {
  const m = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get('range') || '').trim());
  if (!m || (!m[1] && !m[2])) return next();
  const file = await load(request, env);
  if (file.status !== 200) return file;
  let { size, data } = await sized(file);
  let start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  let end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  const headers = new Headers(file.headers);
  headers.delete('content-encoding');
  headers.set('accept-ranges', 'bytes');
  if (start >= size || start > end) {
    if (!data) await file.body?.cancel();
    headers.delete('content-length');
    headers.set('content-range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('content-range', `bytes ${start}-${end}/${size}`);
  headers.set('content-length', String(end - start + 1));
  if (!data && start === 0 && end === size - 1) return new Response(file.body, { status: 206, headers });
  data = data || await file.arrayBuffer();
  return new Response(new Uint8Array(data, start, end - start + 1), { status: 206, headers });
}
