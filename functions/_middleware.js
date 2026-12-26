// The site's home is filmschoolinaflash.com. Anyone who opens a page at the old address is sent to the same page there,
// with the ?from= part kept so the counters still know which post or ad sent them.
// The old address keeps serving /media, because Postiz and the ads load their videos from it, and /api for pages already open.
const OLD = 'cairocinema.pages.dev', HOME = 'https://filmschoolinaflash.com';

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.host !== OLD && url.host !== 'www.filmschoolinaflash.com') return next();
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  if (/^\/(media|api)\//.test(url.pathname)) return next();
  const path = /^\/tutorials(\.html)?\/?$/.test(url.pathname) ? '/' : url.pathname;
  return new Response(null, { status: 301, headers: { location: HOME + path + url.search, 'cache-control': 'public, max-age=3600' } });
}
