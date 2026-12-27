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

// The shop opens only when SHOP_OPEN is "yes" AND everything an order needs is in place,
// so nobody can ever pay for a shirt that we have no way to send.
export const isOpen = env => env.SHOP_OPEN === 'yes' && !!(env.STRIPE_KEY && env.STRIPE_HOOK_SECRET && env.PRINTIFY_TOKEN && env.DB);

// Which codes are in place and look like the right kind. Yes or no only, never the codes themselves.
const KEY = /^(rk|sk)_live_\S{20,}$/;
// Why the Stripe code isn't working, in one word. Never the code, and never the names people typed.
const why = env => {
  const v = String(env.STRIPE_KEY || '').trim();
  const all = Object.entries(env).filter(([, x]) => typeof x === 'string');
  if (KEY.test(v)) return 'ok';
  if (all.some(([n]) => /_live_/i.test(n))) return 'code typed as the name';
  if (all.some(([, x]) => KEY.test(x.trim()))) return 'saved under another name';
  if (!v) return 'missing';
  if (/\.\.\.|\u2026|\u2022|\*/.test(v)) return 'shortened';
  if (/^pk_/.test(v)) return 'publishable';
  if (/_test_/.test(v)) return 'test';
  if (/^whsec_/.test(v)) return 'signing secret';
  if (/(rk|sk)_live_/.test(v)) return 'extra text around it';
  return 'something else';
};
export const ready = env => ({
  why: why(env),
  stripe: /^(rk|sk)_live_\S{20,}$/.test(String(env.STRIPE_KEY || '').trim()),
  hook: /^whsec_\S{16,}$/.test(String(env.STRIPE_HOOK_SECRET || '').trim()),
  printify: /^\S{40,}$/.test(String(env.PRINTIFY_TOKEN || '').trim()),
  list: !!env.DB,
});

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
    headers: { authorization: 'Bearer ' + env.STRIPE_KEY.trim(), 'stripe-version': '2026-12-16.endive', ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Stripe ' + r.status + ' ' + ((body.error && (body.error.code || body.error.type)) || ''));
  return body;
}
export const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
