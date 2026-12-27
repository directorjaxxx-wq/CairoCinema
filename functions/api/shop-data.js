// The crew shirts, in one place for the checkout and for the orders.
export const PRICE = 3500; // cents, US shipping included
export const PRINTIFY_SHOP = '30254217';
export const SIZES = { S: 18100, M: 18101, L: 18102, XL: 18103, '2XL': 18104, '3XL': 18105 };
export const SHIRTS = {
  'director': ['Director', '6b308e82be8c0cf8b305f969', 'director'],
  'assistant-director': ['Assistant Director', '6b308ecaf35f50dcc306e1b0', 'assistant-director'],
  'producer': ['Producer', '6b308ecc6596d7ad8e026378', 'producer'],
  'gaffer': ['Gaffer', '6b308ecd6596d7ad8e02637c', 'gaffer'],
  'sound': ['Sound', '6b308ed206ec58cfdf0bb236', 'sound'],
  'editor': ['Editor', '6b308ed4e66d0fcc170dcb78', 'editor'],
  'actress': ['Actress', '6b308ed606ec58cfdf0bb23b', 'actor'],
  'production-assistant': ['Production Assistant', '6b308ed8f35f50dcc306e1c0', 'pa'],
  'best-boy': ['Best Boy', '6b308edcee35cd5ba4004f6e', 'best-boy'],
  'grip': ['Grip', '6b308ee2f35f50dcc306e1cb', 'grip'],
  'script-supervisor': ['Script Supervisor', '6b308ee3757acc914705ca54', 'script-supervisor'],
  'makeup-artist': ['Makeup Artist', '6b308ee5f35f50dcc306e1d0', 'makeup-artist'],
  'craft-services': ['Craft Services', '6b308ee7f35f50dcc306e1d3', 'craft-services'],
};

// The three private codes, found by how they start, so one saved under the wrong name still works.
// The expected name wins if it holds the right kind of code.
const KIND = { STRIPE_KEY: /^(rk|sk)_live_\S{20,}$/, STRIPE_HOOK_SECRET: /^whsec_\S{16,}$/, PRINTIFY_TOKEN: /^eyJ\S{100,}$/ };
const find = (env, name) => [env[name], ...Object.values(env)]
  .filter(x => typeof x === 'string').map(x => x.trim()).find(x => KIND[name].test(x)) || '';
export const codes = env => ({ stripe: find(env, 'STRIPE_KEY'), hook: find(env, 'STRIPE_HOOK_SECRET'), printify: find(env, 'PRINTIFY_TOKEN') });

// Which codes are in place. Yes or no only, never the codes themselves.
export const ready = env => {
  const c = codes(env);
  return { stripe: !!c.stripe, hook: !!c.hook, printify: !!c.printify, list: !!env.DB };
};

// The shop opens only when SHOP_OPEN is "yes" AND everything an order needs is in place,
// so nobody can ever pay for a shirt that we have no way to send.
export const isOpen = env => env.SHOP_OPEN === 'yes' && Object.values(ready(env)).every(Boolean);

// A cart is saved as "gaffer:L:2,grip:XL:1". Returns null if anything in it isn't a real shirt.
export function readCart(text) {
  const lines = String(text || '').split(',').map(x => x.split(':'));
  if (!text || lines.length > 15) return null;
  const cart = [];
  for (const [shirt, size, n] of lines) {
    if (!Object.hasOwn(SHIRTS, shirt || '') || !Object.hasOwn(SIZES, size || '') || !/^([1-9]|10)$/.test(n || '')) return null;
    cart.push({ shirt, size, n: +n });
  }
  return cart;
}

export async function stripe(env, path, form) {
  const r = await fetch((env.STRIPE_API || 'https://api.stripe.com') + '/v1/' + path, {
    method: form ? 'POST' : 'GET', body: form,
    headers: { authorization: 'Bearer ' + codes(env).stripe, 'stripe-version': '2026-12-16.endive', ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Stripe ' + r.status + ' ' + ((body.error && (body.error.code || body.error.type)) || ''));
  return body;
}
export const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
