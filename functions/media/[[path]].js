// Answers "how big is this file?" (a HEAD request) with the real size.
// Postiz needs that size before it can upload a video to YouTube, and Pages leaves it out.
// Normal viewing and downloading (GET) is untouched.
export async function onRequestHead({ request, env }) {
  const file = await env.ASSETS.fetch(new Request(request.url, { headers: { 'accept-encoding': 'identity' } }));
  const headers = new Headers(file.headers);
  if (file.ok) {
    let size = file.headers.get('content-length');
    if (size && !file.headers.get('content-encoding')) await file.body?.cancel();
    else size = String((await file.arrayBuffer()).byteLength);
    headers.delete('content-encoding');
    headers.set('content-length', size);
  }
  return new Response(null, { status: file.status, headers });
}
