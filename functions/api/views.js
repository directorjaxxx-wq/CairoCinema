// The number at the top of the front page: every page view the site has counted. A total only, nothing about anybody.
export async function onRequestGet({ env }) {
  try {
    const row = await env.DB.prepare("SELECT SUM(n) AS n, MIN(day) AS since FROM counts WHERE event = 'view'").first();
    return Response.json({ views: row.n || 0, since: row.since }, { headers: { 'cache-control': 'public, max-age=60' } });
  } catch (e) { return Response.json({ views: 0 }, { status: 503, headers: { 'cache-control': 'no-store' } }); }
}
