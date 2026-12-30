// The site's home is filmschoolinaflash.com. Anyone who opens a page at the old address is sent to the same page there,
// with the ?from= part kept so the counters still know which post or ad sent them.
// The old address keeps serving /media, because Postiz and the ads load their videos from it, and /api for pages already open.
const OLD = 'cairocinema.pages.dev', HOME = 'https://filmschoolinaflash.com';
const MOVED = new Set([OLD, 'www.filmschoolinaflash.com', 'business.filmschoolinaflash.com']);

// Short links to say out loud or put on screen, like filmschoolinaflash.com/effy. Each shows up as "Short link: effy" on /stats.
const SHORT = {
  effy: '/#effy', nikki: '/#nikki', india: '/#india', chilli: '/#chilli', isaiah: '/#sound', jaxxx: '/director-jaxxx',
  free: '/', freedom: '/', tip: '/#tip', cause: '/lights-camera-literature', shoot: '/book', crew: '/join', shirts: '/shop', guild: '/board', food: '/reviews', college: '/teachers',
};
const SOCIAL = {
  youtube: 'https://www.youtube.com/channel/UCix2G6NuE_vRSb7c-N9HTqw', tiktok: 'https://www.tiktok.com/@filmschoolinaflash',
  instagram: 'https://www.instagram.com/filmschoolinaflash/', facebook: 'https://www.facebook.com/filmschoolinaflash',
};
const go = (to, status, age) => new Response(null, { status, headers: { location: to, 'cache-control': 'public, max-age=' + age } });

export function shortLink(url) {
  const word = url.pathname.slice(1).replace(/\/$/, '').toLowerCase();
  if (Object.hasOwn(SOCIAL, word)) return SOCIAL[word];
  if (!Object.hasOwn(SHORT, word)) return null;
  const [path, spot] = SHORT[word].split('#');
  const query = new URLSearchParams(url.search);
  if (!query.get('from')) query.set('from', 'link-' + word);
  return HOME + path + '?' + query + (spot ? '#' + spot : '');
}

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  if (/^\/(media|api)\//.test(url.pathname)) return next();
  // The business plans came off the site on Dec 27, 2026. Old links, ads and bookmarks land on the guild board.
  if (/^\/business(\.html)?\/?$/.test(url.pathname)) return go(HOME + '/board' + url.search, 302, 300);
  const short = shortLink(url);
  if (short) return go(short, 302, 300);
  if (!MOVED.has(url.host)) return next();
  if (url.host.startsWith('business.') && url.pathname === '/') return go(HOME + '/board' + (url.search || '?from=link-business'), 302, 300);
  const path = /^\/tutorials(\.html)?\/?$/.test(url.pathname) ? '/' : url.pathname;
  return go(HOME + path + url.search, 301, 3600);
}
