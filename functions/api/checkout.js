// GET  /api/checkout             says if the shop is open
// GET  /api/checkout?paid=cs_... says if that checkout was paid, so the thank-you scene only shows for real orders
// POST /api/checkout             { cart: "gaffer:L:2,grip:XL:1", code: "FILMPRO", vet: false } makes a Stripe checkout page and returns its address
import { CODES, GOODS, SHIRTS, bill, canMake, cartNotes, codes, hasLook, isGood, isOpen, nameOf, readCart, ready, reply, stripe } from './shop-data.js';

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get('paid');
  if (!id) return reply({ open: isOpen(env), ready: ready(env), people: canMake(env) ? Object.keys(SHIRTS).filter(s => hasLook(s, 'jda')) : [] });
  if (!codes(env).stripe || !/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(id)) return reply({ paid: false });
  try {
    const s = await stripe(env, 'checkout/sessions/' + id);
    return reply({ paid: s.metadata?.shop === 'crew' && s.payment_status === 'paid', waiting: s.status === 'complete' && s.payment_status === 'unpaid' });
  } catch (e) { return reply({ paid: false }); }
}

export async function onRequestPost({ request, env }) {
  if (!isOpen(env)) return reply({ closed: true }, 503);
  const here = new URL(request.url), origin = request.headers.get('origin');
  if (!origin || new URL(origin).host !== here.host) return reply({ error: 'origin' }, 403);
  let cart = null, code = '', vet = false;
  try { const t = await request.text(); if (t.length < 800) { const b = JSON.parse(t); cart = readCart(b.cart); code = CODES.find(c => c === String(b.code || '').trim().toUpperCase()) || ''; vet = b.vet === true; } } catch (e) { /* cart stays empty */ }
  if (!cart || (cart.some(c => c.look) && !canMake(env))) return reply({ error: 'cart' }, 400);
  const notes = cartNotes(cart), pay = bill(cart, !!code, vet);
  const f = new URLSearchParams({
    mode: 'payment', submit_type: 'pay', integration_identifier: 'crew_shop_qzvtkmra',
    success_url: here.origin + '/shop?paid={CHECKOUT_SESSION_ID}', cancel_url: here.origin + '/shop?back=1',
    'metadata[shop]': 'crew', 'metadata[cart]': notes.cart, ...(notes.cart2 ? { 'metadata[cart2]': notes.cart2 } : {}),
    'metadata[total]': pay.total, ...(code ? { 'metadata[code]': code } : {}), // the total is what stripe-hook.js checks. Who served isn't written down
    'payment_intent_data[description]': 'Film School in a Flash crew shop',
    'shipping_address_collection[allowed_countries][0]': 'US',
    'phone_number_collection[enabled]': 'true', // Printify won't take an order without a phone number
    'shipping_options[0][shipping_rate_data][type]': 'fixed_amount',
    'shipping_options[0][shipping_rate_data][display_name]': 'US shipping, included',
    'shipping_options[0][shipping_rate_data][fixed_amount][amount]': '0',
    'shipping_options[0][shipping_rate_data][fixed_amount][currency]': 'usd',
    // The price already includes sales tax. Stripe works out how much of it is tax in the states added under Tax > Registrations.
    'automatic_tax[enabled]': 'true',
  });
  // The veteran $5 on a crew order comes off one shirt, so that shirt gets its own line.
  const first = cart.find(c => !isGood(c));
  const lines = cart.flatMap(c => isGood(c) ? [{ ...c, cents: GOODS[c.shirt][3] }] : c !== first || !pay.off ? [{ ...c, cents: pay.each }] : [{ ...c, n: 1, cents: pay.each - pay.off }, ...(c.n > 1 ? [{ ...c, n: c.n - 1, cents: pay.each }] : [])]);
  lines.forEach((c, i) => {
    const g = isGood(c) && GOODS[c.shirt], name = g ? '' : nameOf(c.shirt, c.look), pic = g ? '' : name === 'Actor' ? 'actor-m' : SHIRTS[c.shirt][2], k = `line_items[${i}]`;
    f.set(k + '[quantity]', c.n);
    f.set(k + '[price_data][currency]', 'usd');
    f.set(k + '[price_data][unit_amount]', c.cents);
    f.set(k + '[price_data][tax_behavior]', 'inclusive');
    f.set(k + '[price_data][product_data][name]', g ? g[0] : name + ' Crew Shirt');
    f.set(k + '[price_data][product_data][description]', g ? 'One size' : 'Black, size ' + c.size);
    f.set(k + '[price_data][product_data][tax_code]', g ? g[4] : 'txcd_30011000'); // clothing, the default on this Stripe account
    f.set(k + '[price_data][product_data][images][0]', g ? g[5] : `https://filmschoolinaflash.com/images/crew-shop/pay/${pic}.jpg`);
  });
  try { return reply({ url: (await stripe(env, 'checkout/sessions', f)).url }); }
  catch (e) { console.error('checkout', e.message); return reply({ error: 'stripe' }, 502); }
}
