// The Lighting Suite, $5 a month or $40 a year. The first three shots are free, a college class is free, and everyone after that has a sign-in code.
// POST /api/suite  { act: 'buy' }          makes a Stripe pay page and returns its address
//                  { act: 'buy', plan: 'year' }  the same, for a whole year
//                  { act: 'paid', id }     after paying: turns the plan on and hands back the sign-in code
//                  { act: 'in', code }     signs in on this or any other device, and checks the plan is still paid
//                  { act: 'class', slug }  a teacher made a class code
//                  { act: 'seat', slug }   is this a real class code? An hour link answers { ok, hour }
//                  { act: 'keep', slug, email, words, share }  a guest's hour is up: their review, and where to send their link for life
// GET /api/suite shows those reviews to the private /stats page, with the same key as the stats.
// Stripe also calls /api/stripe-hook when a plan renews, fails or ends, and that keeps the table right.
import { codes, reply, stripe } from './shop-data.js';
const PRICE = 'price_1UsREEKxXc6nz0rz341NJ1l5';
const YEAR = { product: 'prod_VuFj6LrJsi3i41', cents: '4000' }; // the same product in Stripe, paid once a year
const TABLE = 'CREATE TABLE IF NOT EXISTS suite (sub TEXT PRIMARY KEY, code TEXT UNIQUE, state TEXT, until INTEGER, ending INTEGER, seen INTEGER)';
const CLASSES = 'CREATE TABLE IF NOT EXISTS classes (slug TEXT PRIMARY KEY, day TEXT)';
// Codes already sent to colleges before we kept a list
const SENT = ['wcccd', 'film-lighting', 'media-production', 'digital-video', 'digital-video-fundamentals', 'video-production', 'media-communication-arts', 'digital-media-production', 'film-production-technology', 'film-101'];
// Guest links that open everything for one hour on each device. After a review, we email the guest a link for life.
const HOUR = ['devan-renae'];
const KEEP = 'CREATE TABLE IF NOT EXISTS keepers (email TEXT, slug TEXT, day TEXT, words TEXT, share INTEGER, PRIMARY KEY (email, slug))';
// The owner's test code. It stops by itself.
const TEST = { code: '111', ends: Date.parse('2027-01-07T05:00:00Z'), most: 40 };
const GOOD = new Set(['active', 'trialing']), ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('suite:' + s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const tidy = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
const slugOf = v => { const s = String(v || '').toLowerCase(); return /^[a-z0-9][a-z0-9-]{1,39}$/.test(s) ? s : ''; };
const now = () => Math.floor(Date.now() / 1000);
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
const fresh = () => { let s = ''; while (s.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && s.length < 12) s += ABC[b % 31]; return s; };
const show = s => s.match(/.{4}/g).join('-');

// A plan started. Runs from the thank-you page and from Stripe's call, whichever comes first.
export async function start(env, s) {
  if (s.metadata?.app !== 'suite' || s.mode !== 'subscription' || s.status !== 'complete' || !['paid', 'no_payment_required'].includes(s.payment_status)) return null;
  const sub = typeof s.subscription === 'string' ? s.subscription : s.subscription?.id, code = tidy(s.metadata.code);
  if (!sub || code.length !== 12) return null;
  await env.DB.prepare(TABLE).run();
  await env.DB.prepare("INSERT INTO suite VALUES (?1, ?2, 'active', ?3, 0, 0) ON CONFLICT(sub) DO UPDATE SET code = ?2").bind(sub, await hash(code), now() + (s.metadata.plan === 'year' ? 367 : 32) * 86400).run();
  return show(code);
}
// Stripe says a plan changed. Calls can come out of order, so an older one never undoes a newer one.
export async function change(env, event) {
  const s = event.data.object, code = tidy(s.metadata?.code);
  if (s.metadata?.app !== 'suite' || code.length !== 12) return false;
  const until = s.items?.data?.[0]?.current_period_end || s.current_period_end || 0, state = event.type === 'customer.subscription.deleted' ? 'canceled' : s.status;
  await env.DB.prepare(TABLE).run();
  await env.DB.prepare('INSERT INTO suite VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(sub) DO UPDATE SET code = ?2, state = ?3, until = ?4, ending = ?5, seen = ?6 WHERE seen <= ?6')
    .bind(s.id, await hash(code), state, until, s.cancel_at_period_end || s.cancel_at ? 1 : 0, event.created).run();
  return true;
}

export async function onRequestPost({ request, env }) {
  try {
    const here = new URL(request.url), origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== here.host) return reply({ error: 'origin' }, 403);
    const text = await request.text();
    if (text.length > 3000) return reply({ error: 'size' }, 400);
    const b = JSON.parse(text);
    if (!env.DB) return reply({ error: 'setup' }, 503);

    if (b.act === 'buy') {
      if (!codes(env).stripe) return reply({ error: 'setup' }, 503);
      const code = fresh(), year = b.plan === 'year';
      const item = year ? { 'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][product]': YEAR.product, 'line_items[0][price_data][unit_amount]': YEAR.cents, 'line_items[0][price_data][recurring][interval]': 'year', 'line_items[0][price_data][tax_behavior]': 'inclusive' } : { 'line_items[0][price]': PRICE };
      const s = await stripe(env, 'checkout/sessions', new URLSearchParams({
        mode: 'subscription', integration_identifier: 'lighting_suite_hvqkznwd',
        ...item, 'line_items[0][quantity]': '1',
        success_url: here.origin + '/light?suite={CHECKOUT_SESSION_ID}#set', cancel_url: here.origin + '/light#set',
        'metadata[app]': 'suite', 'metadata[code]': code, 'metadata[plan]': year ? 'year' : 'month',
        'subscription_data[metadata][app]': 'suite', 'subscription_data[metadata][code]': code,
        'subscription_data[description]': 'The Lighting Suite. Your sign-in code is ' + show(code),
        ...(year ? {} : { allow_promotion_codes: 'true' }), payment_method_collection: 'if_required', 'automatic_tax[enabled]': 'true',
        'custom_text[submit][message]': (year ? 'You pay $40 today and $40 every year after that until you cancel. Cancel any time at filmschoolinaflash.com/light and you keep it until the year you paid for ends.' : 'You pay the total shown here today and $5 every month after that until you cancel. Cancel any time at filmschoolinaflash.com/light and you keep it until the month you paid for ends.') + ' By subscribing you say you are old enough to sign for it, 18 in most places, and you agree to filmschoolinaflash.com/terms.',
      }));
      return reply({ url: s.url });
    }
    if (b.act === 'paid') {
      if (!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(b.id || '')) return reply({ ok: false });
      const code = await start(env, await stripe(env, 'checkout/sessions/' + b.id));
      return reply(code ? { ok: true, code } : { ok: false });
    }
    if (b.act === 'in') {
      const code = tidy(b.code);
      if (code === TEST.code) {
        if (Date.now() > TEST.ends) return reply({ ok: false, why: 'old' });
        if (!b.again) {
          await env.DB.prepare(CLASSES).run(); // the count sits in the same small table
          const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM classes WHERE slug LIKE '!test%'").first();
          if (n >= TEST.most) return reply({ ok: false, why: 'old' });
          await env.DB.prepare('INSERT INTO classes VALUES (?1, ?2)').bind('!test' + crypto.randomUUID(), today()).run();
        }
        return reply({ ok: true, test: true });
      }
      if (code.length !== 12) return reply({ ok: false, why: 'code' });
      await env.DB.prepare(TABLE).run();
      const r = await env.DB.prepare('SELECT state, until, ending FROM suite WHERE code = ?').bind(await hash(code)).first();
      if (!r) return reply({ ok: false, why: 'code' });
      const ok = GOOD.has(r.state) && r.until + 3 * 86400 > now(); // three days, in case Stripe's renewal call is slow
      return reply({ ok, why: ok ? '' : r.state === 'past_due' || r.state === 'unpaid' ? 'card' : 'ended', until: r.until, ending: !!r.ending });
    }
    if (b.act === 'class' || b.act === 'seat') {
      const slug = slugOf(b.slug);
      if (!slug) return reply({ ok: false });
      if (HOUR.includes(slug)) return reply(b.act === 'seat' ? { ok: true, hour: true } : { ok: false });
      if (SENT.includes(slug)) return reply({ ok: true });
      await env.DB.prepare(CLASSES).run();
      if (b.act === 'seat') return reply({ ok: !!await env.DB.prepare('SELECT 1 FROM classes WHERE slug = ?').bind(slug).first() });
      const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM classes WHERE day = ?').bind(today()).first();
      if (n >= 300) return reply({ ok: false }, 429);
      await env.DB.prepare('INSERT INTO classes VALUES (?1, ?2) ON CONFLICT(slug) DO NOTHING').bind(slug, today()).run();
      return reply({ ok: true });
    }
    if (b.act === 'keep') {
      if (b.website) return reply({ ok: true }); // a hidden box that only robots fill in
      const slug = slugOf(b.slug), email = String(b.email || '').trim().toLowerCase();
      const words = String(b.words || '').replace(/[\p{Cc}\p{Cf}]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
      if (!HOUR.includes(slug)) return reply({ ok: false }, 400);
      if (words.length < 2) return reply({ ok: false, why: 'words' }, 400);
      if (email.length > 120 || !/^[a-z0-9][a-z0-9._%+'-]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/.test(email)) return reply({ ok: false, why: 'email' }, 400);
      await env.DB.prepare(KEEP).run();
      const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM keepers WHERE day = ?').bind(today()).first();
      if (n >= 100) return reply({ ok: false }, 429);
      await env.DB.prepare('INSERT INTO keepers VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(email, slug) DO UPDATE SET day = ?3, words = ?4, share = ?5').bind(email, slug, today(), words, b.share ? 1 : 0).run();
      return reply({ ok: true });
    }
    return reply({ error: 'act' }, 400);
  } catch (e) { console.error('suite', e.message); return reply({ error: 'down' }, 502); }
}

export async function onRequestGet({ request, env }) {
  if (!env.DB || !env.STATS_KEY) return reply({ error: 'setup' }, 503);
  const dig = async v => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  const [a, b] = await Promise.all([dig(request.headers.get('x-stats-key') || ''), dig(env.STATS_KEY)]);
  if (a.reduce((d, v, i) => d | (v ^ b[i]), 0)) return reply({ error: 'key' }, 401);
  await env.DB.prepare(KEEP).run();
  const { results } = await env.DB.prepare('SELECT * FROM keepers ORDER BY day DESC LIMIT 200').all();
  return reply({ keepers: results });
}
