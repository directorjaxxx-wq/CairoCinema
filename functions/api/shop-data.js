// The crew shirts, in one place for the checkout and for the orders.
export const PRICE = 3500; // cents, US shipping and sales tax included
// $35 for everybody, $32 for film people and students with a code, $30 for veterans who check the box at checkout.
// Crews pay $32 each from three shirts, $31 from ten and $30 for all 13. Veterans pay $30 however many. (Deandre, Dec 27, 4:22 PM)
// shop.html has the same math in "deal". Change both together.
export const CODES = ['FILMPRO', 'STUDENT'];
export function deal(n, code, vet) {
  const each = vet || n >= 13 ? 3000 : n >= 10 ? 3100 : n >= 3 || code ? 3200 : PRICE;
  return { each, total: each * n };
}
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

// The prop table: things that aren't shirts. Same price for everybody, US shipping and tax included.
// [name, Printify product, variant, cents, Stripe tax code, picture, size if it has one]. shop.html lists the same names and prices in GOODS.
const PIC = 'https://images-api.printify.com/mockup/', CLOTHES = 'txcd_30011000', OTHER = 'txcd_99999999';
const good = (name, id, variant, cents, tax, camera, label = 'front') => [name, id, variant, cents, tax, `${PIC}${id}/${variant}/${camera}/item.jpg?camera_label=${label}&v=2`];
const jobName = j => j.replace(/-/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase());
// One Printify product for each job.
const BEANIES = { 'director': '6b317768e37fb489c5081141', 'assistant-director': '6b317df2bc4398eb8b0b6c2f', 'producer': '6b317dbd78a16247300295a3', 'gaffer': '6b31776aea96acd39e06212a', 'sound': '6b317772cd7e506eb001e478', 'editor': '6b317dbe826cd3cbb50f2c78', 'actor': '6b317dbfcd7e506eb001e8a2', 'production-assistant': '6b317dcae4f46741d20a5458', 'best-boy': '6b317dcbcd7e506eb001e8af', 'grip': '6b31776be37fb489c508114d', 'script-supervisor': '6b317dcc4cf25bba590c5db6', 'makeup-artist': '6b317dcd65de9239b8086a2c', 'craft-services': '6b317dcf65de9239b8086a2f' };
const TOTES = { 'director': '6b317d6dbc4398eb8b0b6bdd', 'assistant-director': '6b317d6ef8ce4989690f8633', 'producer': '6b317d6ff342b0dbd009bce8', 'gaffer': '6b317d70f8ce4989690f8636', 'sound': '6b317dbacd7e506eb001e897', 'editor': '6b317d73e4f46741d20a5406', 'actor': '6b317d7478a1624730029524', 'production-assistant': '6b317d7578a1624730029527', 'best-boy': '6b317d7678a162473002952a', 'grip': '6b317d7778a1624730029532', 'script-supervisor': '6b317dbbe4f46741d20a5448', 'makeup-artist': '6b317d7a78a162473002953f', 'craft-services': '6b317d7bf342b0dbd009bd01' };
const TAGS = { 'gaffer': '6b317dd03b38c2db5e06807d', 'grip': '6b317dd14cf25bba590c5dbe', 'sound': '6b317dd2cd7e506eb001e8bc', 'makeup-artist': '6b317dd5cd7e506eb001e8c2' };
const each = (kind, ids, make) => Object.fromEntries(Object.entries(ids).map(([j, id]) => [`${kind}-${j}`, make(jobName(j), id)]));
// The hoodie is one Printify product. Each size is its own line here. $50 in every size. (Deandre, Dec 31)
const HOODIE = { s: 32918, m: 32919, l: 32920, xl: 32921, '2xl': 32922, '3xl': 32923 };
export const GOODS = {
  ...Object.fromEntries(Object.entries(HOODIE).map(([z, v]) => [`hoodie-${z}`, [...good('Reaction Shot Hoodie', '6b37161821b3b7ee130f652a', v, 5000, CLOTHES, 98425, 'back'), z.toUpperCase()]])),
  'desk-mat': good('We See You, Editor Desk Mat', '6b317762fb1bf67baa03c654', 65241, 3200, OTHER, 6569),
  'stickers': good('Film Crew Sticker Sheet', '6b3177674cf25bba590c5977', 72841, 2200, OTHER, 16668),
  ...each('beanie', BEANIES, (j, id) => good(j + ' Beanie', id, 116417, 3200, CLOTHES, 109382)),
  ...each('tote', TOTES, (j, id) => good('We See You, ' + j + ' Tote', id, 101409, 2800, OTHER, 93895)),
  ...each('tag', TAGS, (j, id) => good(j + ' Case Tag', id, 99003, 2800, OTHER, 89070, 'front-vertical')),
  // Off the page since the job totes and tags came in. Kept so an order already on the way still gets made.
  'tote': good('This Is Not A Sandbag Tote', '6b3177643b38c2db5e067b7a', 101409, 2800, OTHER, 93895),
  'case-tag': good('Lenses Case Tag', '6b3177654cf25bba590c5972', 99003, 2800, OTHER, 89070, 'front-vertical'),
};
// Shirts get the crew math above. Everything on the prop table is its own price.
export const isGood = c => Object.hasOwn(GOODS, c.shirt);
export function bill(cart, code, vet) {
  const n = cart.filter(c => !isGood(c)).reduce((a, c) => a + c.n, 0), d = n ? deal(n, code, vet) : { each: 0, total: 0 };
  return { ...d, total: d.total + cart.filter(isGood).reduce((a, c) => a + c.n * GOODS[c.shirt][3], 0) };
}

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

// Who else can be on the front. Each person is one see-through picture that sits on top of the job's quote,
// so any person works on any job. [person, whole front for the Director, 1 if a woman]
// These are picture numbers inside our own Printify library, not links and not secrets.
export const PEOPLE = {
  'jda': ['6b313c8ae2ae91b0b9a5c870', '6b313a6048b57e1183d3f546', 0],
  'natural': ['6b313c8d819289f90371c109', '6b313a63fb24ba729656ad05', 1],
  'turban': ['6b313c97819289f90371c10b', '6b313a71fb24ba729656ad1d', 0],
  'waves': ['6b313c973c7c005950637cf3', '6b313a78567d5b04f46cf598', 1],
  'crop': ['6b313c8660cbc2d8271b7f6f', '6b313a59f53623491c6c3f14', 0],
  'hijab': ['6b313c8d59bdeaba4779c988', '6b313a5d1aa5cfce30bbda9d', 1],
  'redbeard': ['6b313c8f02a523880da93d7c', '6b313a6b567d5b04f46cf594', 0],
  'silverbob': ['6b313c923c7c005950637cf0', '6b313a6802a523880da93d0c', 1],
  'straight': ['6b313c91fc6b8fb3b5cfb2f8', '6b313a6c39a89373e70ebda5', 0],
  'graywise': ['6b313c8853edb65d2c9d9436', '6b313a5a78ff96ae3867ae20', 0],
  'braid': ['6b313c86819289f90371c108', '6b313a59bfdc7294674ab3d8', 1],
  'vitiligo': ['6b313c971b07ba786e989c3a', '6b313a783c7c005950637b60', 1],
  'swept': ['6b313c9479a9dd92d51bdea1', '6b313a7204c17cfb2772b459', 0],
  'topknot': ['6b313c94e51e1ce7c6a55a26', '6b313a7299d4f6b16769f31e', 0],
  'undercut': ['6b313c96ce1a6768a35447f0', '6b313a738a5867eedc20f5d1', 0],
  'lob': ['6b313c8b79a9dd92d51bde9f', '6b313a63567d5b04f46cf592', 1],
  'fade': ['6b313c8699d4f6b16769f3ec', '6b313a5bec5f3f5bf263c555', 0],
  'pony': ['6b313c9078ff96ae3867afd6', '6b313a6839a89373e70ebda4', 1],
};
// The picture with the job's quote, and the job's back.
const ART = {
  'director': ['', '6b309a852f9e62b0744c68b8'],
  'assistant-director': ['6b313c9af51d69663da44f95', '6b309a81b44254b45b505447'],
  'producer': ['6b313cac3c7c005950637cf7', '6b309a8b8ac85a327ebaf435'],
  'gaffer': ['6b313ca5567d5b04f46cf5dd', '6b309a898a803cb448979b6d'],
  'sound': ['6b313cb0f53623491c6c4017', '6b309a8e31b2d0cfaa6480fe'],
  'editor': ['6b313ca17d6a493dabfc6cef', '6b309a86b44254b45b505449'],
  'actress': ['6b313c9e60cbc2d8271b7f72', '6b309a82a654a5d3a7f25b25'],
  'production-assistant': ['6b31403f65f4adceadc78467', '6b309a8c348e4a03ecb8fba8'],
  'best-boy': ['6b313c9ece9325e554c4590c', '6b309a82dac15c2e2dff8405'],
  'grip': ['6b313ca4ce1a6768a35447f3', '6b309a869711d6259b1bb429'],
  'script-supervisor': ['6b313cac740ea35c02d3be35', '6b309a8dedee65233546fe33'],
  'makeup-artist': ['6b313ca67d6a493dabfc6cf0', '6b309a8ab31c8cb388569bd8'],
  'craft-services': ['6b313ca160cbc2d8271b7f73', '6b309a81b44254b45b505448'],
};
const ACTOR_BACK = '6b313c8748b57e1183d3f690';
export const nameOf = (shirt, look) => shirt === 'actress' && look && !PEOPLE[look][2] ? 'Actor' : SHIRTS[shirt][0];

// Printify's code says inside it what it's allowed to do. Making a new shirt needs "products.write".
export const canMake = env => {
  try { return JSON.parse(atob(codes(env).printify.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).scopes.includes('products.write'); } catch (e) { return false; }
};
// A person can be sold on a job only when all the pictures for it are in the library.
export const hasLook = (shirt, look) => Object.hasOwn(PEOPLE, look) && !!(shirt === 'director' ? PEOPLE[look][1] : PEOPLE[look][0] && ART[shirt][0]);

const printify = async (env, path, body) => {
  const r = await fetch((env.PRINTIFY_API || 'https://api.printify.com') + `/v1/shops/${PRINTIFY_SHOP}/${path}`, {
    method: 'POST', headers: { authorization: 'Bearer ' + codes(env).printify, 'content-type': 'application/json', 'user-agent': 'FilmSchoolInAFlash' }, body: JSON.stringify(body),
  });
  return { ok: r.ok, status: r.status, out: await r.json().catch(() => ({})) };
};
export const sendOrder = (env, order) => printify(env, 'orders.json', order);

// The Printify shirt for a job and a person. The first time somebody buys one, it gets made as a draft and remembered.
export async function productFor(env, shirt, look) {
  if (!look) return SHIRTS[shirt][1];
  const key = shirt + ':' + look;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS shop_products (key TEXT PRIMARY KEY, printify TEXT, made TEXT)').run();
  const old = await env.DB.prepare('SELECT printify FROM shop_products WHERE key = ?').bind(key).first();
  if (old) return old.printify;
  const at = id => ({ id, x: 0.5, y: 0.5, scale: 0.92, angle: 0 }), ids = Object.values(SIZES), name = nameOf(shirt, look);
  const front = shirt === 'director' ? [at(PEOPLE[look][1])] : [at(ART[shirt][0]), at(PEOPLE[look][0])];
  const r = await printify(env, 'products.json', {
    title: name + ' Crew Shirt - Film School in a Flash',
    description: 'Soft, breathable black cotton tee. A quote on the front in marker on gaffer tape. On the back, your position and what you really do all day.',
    blueprint_id: 12, print_provider_id: 29, is_economy_shipping_enabled: true,
    variants: ids.map(id => ({ id, price: PRICE, is_enabled: true })),
    print_areas: [{ variant_ids: ids, placeholders: [
      { position: 'front', decoration_method: 'dtg', images: front },
      { position: 'back', decoration_method: 'dtg', images: [at(name === 'Actor' ? ACTOR_BACK : ART[shirt][1])] },
    ] }],
  });
  if (!r.ok || !r.out.id) throw new Error('Printify shirt ' + r.status);
  await env.DB.prepare('INSERT INTO shop_products VALUES (?1, ?2, ?3) ON CONFLICT(key) DO NOTHING').bind(key, r.out.id, new Date().toISOString()).run();
  return r.out.id;
}

// The shop opens only when SHOP_OPEN is "yes" AND everything an order needs is in place,
// so nobody can ever pay for a shirt that we have no way to send.
export const isOpen = env => env.SHOP_OPEN === 'yes' && Object.values(ready(env)).every(Boolean);

// A cart is saved as "gaffer:L:2,grip:XL:1:jda,tote:one:1". The last part is who's on the front, left out for our cast member.
// Returns null if anything in it isn't a real shirt.
export function readCart(text) {
  const lines = String(text || '').split(',').map(x => x.split(':'));
  if (!text || lines.length > 15) return null;
  const cart = [];
  for (const [shirt, size, n, look = '', more] of lines) {
    if (Object.hasOwn(GOODS, shirt || '')) {
      if (size !== 'one' || !/^([1-9]|10)$/.test(n || '') || look || more !== undefined) return null;
      cart.push({ shirt, size, n: +n, look: '' }); continue;
    }
    if (!Object.hasOwn(SHIRTS, shirt || '') || !Object.hasOwn(SIZES, size || '') || !/^([1-9]|10)$/.test(n || '') || more !== undefined || (look && !hasLook(shirt, look))) return null;
    cart.push({ shirt, size, n: +n, look });
  }
  return cart;
}
// Stripe keeps 500 letters per note, so a long cart is kept in two.
export const cartNotes = cart => {
  const t = cart.map(c => [c.shirt, c.size, c.n, c.look].filter(Boolean).join(':'));
  return { cart: t.slice(0, 8).join(','), ...(t.length > 8 ? { cart2: t.slice(8).join(',') } : {}) };
};
export const cartFrom = m => readCart([m?.cart, m?.cart2].filter(Boolean).join(','));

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
