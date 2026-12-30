// Stripe calls this when someone has paid. It sends the shirts to Printify, once per order.
// If anything goes wrong it answers with an error, and Stripe tries again by itself.
import { GOODS, SIZES, cartFrom, codes, isGood, productFor, ready, reply, sendOrder, stripe } from './shop-data.js';
import { change, start } from './suite.js';
const TABLE = 'CREATE TABLE IF NOT EXISTS shop_orders (session TEXT PRIMARY KEY, state TEXT, printify TEXT, note TEXT, updated TEXT)';
const EVENTS = new Set(['checkout.session.completed', 'checkout.session.async_payment_succeeded']);

async function signed(secret, header, body) {
  const parts = String(header || '').split(',').map(x => x.trim().split('='));
  const t = (parts.find(p => p[0] === 't') || [])[1], given = parts.filter(p => p[0] === 'v1').map(p => p[1]);
  if (!t || !given.length || Math.abs(Date.now() / 1000 - +t) > 300) return false;
  const e = new TextEncoder(), key = await crypto.subtle.importKey('raw', e.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const hex of given) {
    if (!/^[0-9a-f]{64}$/.test(hex)) continue;
    if (await crypto.subtle.verify('HMAC', key, Uint8Array.from(hex.match(/../g), h => parseInt(h, 16)), e.encode(t + '.' + body))) return true;
  }
  return false;
}

export async function onRequestPost({ request, env }) {
  const code = codes(env);
  if (!Object.values(ready(env)).every(Boolean)) return reply({ error: 'setup' }, 503);
  const body = await request.text();
  if (!await signed(code.hook, request.headers.get('stripe-signature'), body)) return reply({ error: 'signature' }, 400);
  const event = JSON.parse(body), id = event.data?.object?.id;
  try { // the Lighting Suite, $5 a month
    if (/^customer\.subscription\.(created|updated|deleted)$/.test(event.type)) return reply({ suite: await change(env, event) });
    if (EVENTS.has(event.type) && event.data.object.metadata?.app === 'suite') return reply({ suite: !!await start(env, event.data.object) });
  } catch (e) { console.error('suite hook', e.message); return reply({ error: 'retry' }, 500); }
  if (!EVENTS.has(event.type) || event.data.object.metadata?.shop !== 'crew') return reply({ skipped: true });

  await env.DB.prepare(TABLE).run();
  const save = (state, printify, note) => env.DB.prepare('INSERT INTO shop_orders VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(session) DO UPDATE SET state = ?2, printify = ?3, note = ?4, updated = ?5')
    .bind(id, state, printify || '', note || '', new Date().toISOString()).run();
  const old = await env.DB.prepare('SELECT state FROM shop_orders WHERE session = ?').bind(id).first();
  if (old && old.state !== 'failed') return reply({ already: old.state });
  try {
    const s = await stripe(env, 'checkout/sessions/' + encodeURIComponent(id));
    if (s.payment_status !== 'paid') return reply({ waiting: true }); // a slow bank payment. Stripe calls again when it clears
    const cart = cartFrom(s.metadata), n = (cart || []).reduce((a, c) => a + c.n, 0);
    const due = s.metadata?.total ? +s.metadata.total : 3500 * n; // checkout writes the total down. Pages opened before the new prices were $35 a shirt
    if (!cart || s.currency !== 'usd' || s.amount_total !== due) { await save('check', '', 'cart and amount do not match'); return reply({ check: true }); }
    if (!s.livemode) { await save('test', '', 'test payment, no shirt ordered'); return reply({ test: true }); }
    const ship = s.collected_information?.shipping_details || s.shipping_details, a = ship.address, who = s.customer_details || {};
    const name = String(ship.name || who.name || '').trim().split(/\s+/), last = name.length > 1 ? name.pop() : '-';
    // Printify turns an order away when the phone is blank. Checkout asks for one now. For an order from before that, we can add the number to its notes in Stripe.
    const items = [];
    for (const c of cart) items.push(isGood(c) ? { product_id: GOODS[c.shirt][1], variant_id: GOODS[c.shirt][2], quantity: c.n } : { product_id: await productFor(env, c.shirt, c.look), variant_id: SIZES[c.size], quantity: c.n });
    const { ok, status, out } = await sendOrder(env, {
        external_id: id, label: 'Crew-' + id.slice(-8), shipping_method: 1, send_shipping_notification: true,
        line_items: items,
        address_to: { first_name: name.join(' '), last_name: last, email: who.email || '', phone: who.phone || s.metadata?.phone || '000-000-0000', country: a.country, region: a.state || '', address1: a.line1 || '', address2: a.line2 || '', city: a.city || '', zip: a.postal_code || '' },
    });
    if (!ok && status !== 409) throw new Error('Printify ' + status); // 409 means this order is already there
    await save('sent', out.id || '', '');
    return reply({ sent: true });
  } catch (e) {
    console.error('order', id, e.message);
    await save('failed', '', e.message.slice(0, 200)); // no names or addresses are saved here
    return reply({ error: 'retry' }, 500);
  }
}
