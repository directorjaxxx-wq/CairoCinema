// Set dressing. Film gear runs down both sides of every page like lapels, with jokes on gaffer tape for people who know.
// Things from the shop are mixed in and link to the shop. On a phone there's no room at the sides, so a pair sits between sections.
// It's all drawn here and never covers any words. SCENES says which props go first on which page.
(() => {
  const I = '#120e10', T = { w: '#f7efdc', y: '#f6b93b', g: '#2cd596', r: '#b5304a', k: '#2b2d35' };
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // a torn piece of gaffer tape with marker on it. l is one line or a list of lines
  let cap = null;
  const tape = (x, y, w, l, c = 'w', r = 0, z = 19) => {
    if (Array.isArray(l)) { cap = { l, c, r }; return ''; }
    l = [l]; z = Math.min(z, (w - 16) / (Math.max(...l.map(t => t.length)) * .69)); const h = l.length * z * 1.06 + 12; let a = '', b = '';
    for (let i = 0; i <= 6; i++) { a += `L${(w / 2 + (i % 2 ? 4 : 0) + rnd() * 3).toFixed(1)} ${(-h / 2 + h * i / 6).toFixed(1)}`; b += `L${(-w / 2 - (i % 2 ? 4 : 0) - rnd() * 3).toFixed(1)} ${(h / 2 - h * i / 6).toFixed(1)}`; }
    return `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M${a.slice(1)}${b}Z" fill="${T[c]}"/><path d="M${-w / 2} ${-h / 6}H${w / 2}M${-w / 2} ${h / 6}H${w / 2}" stroke="#0001" stroke-width="1.5"/>${l.map((t, i) => `<text y="${((i - (l.length - 1) / 2) * z * 1.06 + z * .36).toFixed(1)}" font-size="${z}" fill="${c === 'k' || c === 'r' ? '#fff' : '#17130f'}">${t}</text>`).join('')}</g>`;
  };
  const P = (w, body) => { const p = { w, body, cap }; cap = null; return p; }, st = `stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const line = (d, w = 7, c = '#aeb6c2') => `<path d="${d}" fill="none" stroke="${I}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const knob = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#5b6270" ${st}/><path d="M${x - 14} ${y}h28" ${st}/>`;
  const bag = (x, y, t = '') => `<path d="M${x - 44} ${y}q-7-34 12-36h22q10 5 20 0h22q19 2 12 36z" fill="#c4622d" ${st}/><path d="M${x - 14} ${y - 36}q14-20 28 0" fill="none" ${st}/><path d="M${x} ${y - 34}v32" stroke="${I}" stroke-width="3"/>${t && tape(x, y - 17, 72, t, 'w', -2, 15)}`;
  // the C-stand: turtle base, riser, grip head and arm
  const stand = (x, top, arm = '') => line(`M${x} 196L${x - 42} 213M${x} 192L${x + 46} 211M${x} 188L${x + 10} 213`, 7, '#8b93a1') + line(`M${x} 194V${top}`) + arm + knob(x, 128) + knob(x, top);
  const panel = (x, y, on = '#fff3c4') => `<g class="lit"><path d="M${x - 50} ${y + 30}l-46 120h192l-46-120z" fill="${on}" opacity=".16"/><rect x="${x - 58}" y="${y - 36}" width="116" height="72" rx="8" fill="#22242d" ${st}/><rect x="${x - 47}" y="${y - 26}" width="94" height="52" rx="3" fill="${on}"/><path d="M${x - 47} ${y - 9}h94M${x - 47} ${y + 9}h94M${x - 23} ${y - 26}v52M${x} ${y - 26}v52M${x + 23} ${y - 26}v52" stroke="#e0b85c" stroke-width="1.5"/></g><path d="M${x - 64} ${y - 22}v44M${x + 64} ${y - 22}v44" ${st}/>`;
  const box = (x, y, w, h, t, z = 17) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#c98f4e" ${st}/><rect x="${x + w / 2 - 17}" y="${y + h / 2 - 5}" width="34" height="10" rx="5" fill="${I}" opacity="${t ? 0 : 1}"/>${t ? `<text x="${x + w / 2}" y="${y + h / 2 + z * .36}" font-size="${z}" fill="${I}">${t}</text>` : ''}`;
  const mug = (x, y, t) => `<path d="M${x - 24} ${y - 58}h48l-6 58h-36z" fill="#f7efdc" ${st}/><rect x="${x - 28}" y="${y - 68}" width="56" height="12" rx="4" fill="#3a2a20" ${st}/>${tape(x, y - 27, 62, t, 'y', -5, 14)}`;

  const PROPS = {
    // lighting
    light: P(190, stand(95, 66) + panel(95, 42) + tape(95, 160, 164, ["DON'T UNPLUG.", 'WE MEAN IT.'], 'y', -4)),
    cstand: P(210, stand(76, 34, line('M40 34H176')) + `<rect x="150" y="26" width="52" height="74" fill="#17181e" ${st}/>` + bag(76, 214) + tape(122, 146, 158, ['NOT A', 'COAT RACK'], 'w', 4)),
    lefty: P(180, stand(90, 40, line('M54 40H150')) + tape(92, 92, 160, ['RIGHTY TIGHTY.', 'EVERY TIME.'], 'g', -3, 18) + bag(90, 214)),
    sandbag: P(170, bag(60, 214) + bag(112, 214) + bag(86, 178) + tape(86, 116, 160, ['NOT A PILLOW', '(AFTER HOUR 12, YES)'], 'w', -4, 14)),
    c47: P(230, line('M10 44Q115 66 220 44', 3, '#e8d9b0') + [48, 92, 140, 184].map((x, i) => `<g transform="translate(${x} ${[50, 55, 55, 50][i]}) rotate(${[-6, 4, -3, 8][i]})"><path d="M-9-10h8l-1 58h-9zM9-10h-8l1 58h9z" fill="#d9a866" ${st}/><path d="M-9 12h18" stroke="#8b93a1" stroke-width="5"/></g>`).join('') + tape(115, 146, 206, ["IT'S A C-47.", 'NOT A CLOTHESPIN.'], 'y', -2, 20)),
    // camera and set
    boxes: P(190, box(20, 164, 150, 50, 'FULL APPLE') + box(28, 134, 134, 30, 'HALF') + box(38, 116, 118, 18, 'QUARTER', 14) + box(44, 106, 104, 10, '') .replace(/<rect[^>]*opacity="1"\/>/, '') + tape(98, 66, 172, ["THAT'S A PANCAKE.", 'STILL NOT LUNCH.'], 'w', -3, 16)),
    slate: P(210, `<g transform="rotate(-3 105 130)"><rect x="18" y="86" width="174" height="122" rx="6" fill="#22242d" ${st}/><path d="M18 126h174M18 164h174M76 164v44M134 164v44" stroke="#f7efdc" stroke-width="2.5"/><g class="arm"><rect x="18" y="58" width="174" height="26" rx="3" fill="#f7efdc" ${st}/><path d="M34 84l16-26h22l-16 26zM78 84l16-26h22l-16 26zM122 84l16-26h22l-16 26zM166 84l16-26h8v12l-8 14z" fill="${I}"/></g><g fill="#fff"><text x="105" y="114" font-size="19">"ONE MORE"</text><text x="105" y="151" font-size="15">DIRECTOR: SORRY</text><text x="47" y="195" font-size="19">12</text><text x="105" y="195" font-size="19">C</text></g></g>` + tape(163, 186, 66, '47', 'y', -7, 24)),
    camera: P(220, line('M112 122L62 212M112 122L166 212M112 122V210', 8, '#5b6270') + `<rect x="66" y="52" width="96" height="62" rx="8" fill="#22242d" ${st}/><rect x="28" y="64" width="40" height="38" rx="4" fill="#3b3e4a" ${st}/><path d="M28 60L8 50v66l20-10z" fill="#17181e" ${st}/><path d="M84 52V36h56v16" fill="none" ${st}/><rect x="160" y="60" width="30" height="24" rx="3" fill="#3b3e4a" ${st}/><circle class="rec" cx="78" cy="64" r="5" fill="#ff4a4a"/>` + tape(118, 86, 100, ['LENS CAP?'], 'y', -3, 17) + tape(112, 168, 170, ['ARE WE ROLLING?', '...ARE WE?'], 'w', 3, 17)),
    mark: P(210, `<path d="M56 178h98v18H56zM96 196h18v18H96z" fill="#b5304a"/><path d="M56 184h98M56 190h98" stroke="#0002" stroke-width="1.5"/><g transform="translate(150 132)"><path d="M-20 34q-6-20 2-30l24 2q0 14 16 20 6 4 4 10z" fill="#2cd596" ${st}/><path d="M-22 36h50" stroke="#f7efdc" stroke-width="6"/></g>` + tape(100, 74, 190, ['YOUR MARK.', "DON'T LOOK DOWN.", 'YOU LOOKED DOWN.'], 'w', -3, 17)),
    chair: P(200, line('M50 210L142 130M142 210L50 130', 8, '#8a5a2c') + line('M46 130V44M146 130V44', 8, '#8a5a2c') + `<rect x="38" y="118" width="116" height="16" rx="4" fill="#7b1f33" ${st}/><rect x="38" y="42" width="116" height="46" rx="4" fill="#7b1f33" ${st}/><text x="96" y="62" font-size="16" fill="#fdeacb">NEVER</text><text x="96" y="80" font-size="16" fill="#fdeacb">SITS HERE</text>` + tape(98, 172, 150, ['HE PACES.'], 'y', -4)),
    monitor: P(210, stand(105, 104) + `<rect x="22" y="22" width="166" height="98" rx="8" fill="#22242d" ${st}/><rect x="34" y="33" width="142" height="76" fill="#0c332f"/><path d="M81 33v76M129 33v76M34 58h142M34 84h142" stroke="#2cd59666" stroke-width="1.5"/><circle class="rec" cx="48" cy="46" r="5" fill="#ff4a4a"/><text x="105" y="78" font-size="16" fill="#fff">BOOM IN SHOT</text>` + tape(105, 156, 188, ['"WE\'LL FIX IT IN POST"', '- NOBODY IN POST'], 'w', -3, 15)),
    hotset: P(230, line('M22 212V108M208 212V108', 9, '#8b93a1') + `<path d="M22 118Q115 150 208 118v26Q115 176 22 144z" fill="#f6b93b" ${st}/><text x="66" y="150" font-size="17" fill="${I}" transform="rotate(8 66 150)">HOT SET</text><text x="164" y="150" font-size="17" fill="${I}" transform="rotate(-8 164 150)">HOT SET</text>` + tape(115, 76, 206, ["DON'T TOUCH.", "DON'T SIT. DON'T BREATHE."], 'r', -2, 15)),
    closed: P(210, line('M105 212V120', 9, '#8b93a1') + `<path d="M64 212h82" stroke="${I}" stroke-width="12" stroke-linecap="round"/><rect x="14" y="34" width="182" height="92" rx="8" fill="#b5304a" ${st}/><rect x="24" y="44" width="162" height="72" rx="4" fill="none" stroke="#fdeacb" stroke-width="3"/><text x="105" y="77" font-size="22" fill="#fff">CLOSED SET</text><text x="105" y="104" font-size="18" fill="#fff">YES, EVEN YOU</text>` + tape(105, 164, 130, 'WHAT SIGN?', 'y', -4)),
    // sound
    fridge: P(190, `<rect x="36" y="16" width="118" height="196" rx="10" fill="#dfe6ea" ${st}/><path d="M36 82h118" ${st}/><path d="M52 40v26M52 98v44" stroke="${I}" stroke-width="7" stroke-linecap="round"/>` + tape(98, 48, 116, 'UNPLUGGED', 'r', -4, 17) + tape(102, 146, 160, ['SOUND GUY LEFT', 'HIS CAR KEYS IN', "HERE. IT'S A TRICK."], 'y', 3, 15)),
    recorder: P(210, `<path d="M46 96Q46 26 105 26T164 96" fill="none" stroke="${I}" stroke-width="16"/><path d="M46 96Q46 26 105 26T164 96" fill="none" stroke="#5b6270" stroke-width="8"/><rect x="28" y="88" width="34" height="58" rx="14" fill="#22242d" ${st}/><rect x="148" y="88" width="34" height="58" rx="14" fill="#22242d" ${st}/>` + tape(105, 184, 200, ['HOLD FOR PLANE.', 'HOLD FOR SECOND PLANE.'], 'w', -2, 15)),
    // editing
    drives: P(210, [0, 1, 2].map(i => `<rect x="${30 + i * 5}" y="${170 - i * 44}" width="${150 - i * 10}" height="42" rx="6" fill="${['#3b3e4a', '#22242d', '#3b3e4a'][i]}" ${st}/><circle cx="${48 + i * 5}" cy="${191 - i * 44}" r="4" fill="#2cd596"/>`).join('') + tape(114, 191, 112, 'FINAL', 'w', -2, 17) + tape(114, 147, 112, 'FINAL_2', 'w', 2, 17) + tape(112, 103, 116, 'FINAL_REAL', 'w', -3, 17) + tape(105, 44, 180, ['USE THIS ONE', '(NOT THIS ONE)'], 'y', -3, 17)),
    keys: P(210, `<g transform="translate(0 6)">${['J', 'K', 'L'].map((k, i) => `<g transform="translate(${12 + i * 64} 140)"><path d="M0 6q0-6 6-6h46q6 0 6 6v50q0 6-6 6H6q-6 0-6-6z" fill="#f7efdc" ${st}/><path d="M8 52h42" stroke="#0002" stroke-width="4"/><text x="29" y="40" font-size="29" fill="${I}">${k}</text></g>`).join('')}</g>` + tape(105, 78, 194, ["THE L KEY'S WORN OUT.", 'YOU KNOW WHY.'], 'w', -3, 16)),
    // food
    naan: P(210, stand(105, 74) + `<g class="lit"><path d="M58 70l-44 140h182L152 70z" fill="#ffe9a8" opacity=".16"/><path d="M24 50Q22 22 58 16 78 2 108 12 140 8 160 26 184 32 194 46 182 62 158 66 136 84 104 78 70 84 46 72 26 68 24 50Z" fill="#edc27a" ${st}/><path d="M40 50Q42 32 64 28M150 34q18 4 26 11" fill="none" stroke="#fbe3b3" stroke-width="6" stroke-linecap="round"/><g fill="#9c5c26"><ellipse cx="66" cy="46" rx="9" ry="6"/><ellipse cx="96" cy="28" rx="10" ry="6"/><ellipse cx="132" cy="36" rx="9" ry="6"/><ellipse cx="108" cy="58" rx="11" ry="7"/><ellipse cx="150" cy="52" rx="7" ry="5"/><ellipse cx="74" cy="66" rx="7" ry="4"/><path fill="#3f8f3a" d="M82 42l8-4 2 6zM120 50l7 3-6 4zM52 58l7 1-4 5zM116 20l7 1-4 5zM142 60l6-3 1 6z"/></g></g>` + tape(105, 146, 164, ['NAAN LIGHT', '5600K. GARLIC.'], 'y', -3, 20)),
    crafty: P(220, `<path d="M8 152h204v10H8z" fill="#c98f4e" ${st}/><path d="M24 162v50M196 162v50" ${st}/><rect x="104" y="124" width="94" height="28" rx="3" fill="#f7efdc" ${st}/><text x="151" y="144" font-size="15" fill="${I}">2ND MEAL</text>` + mug(56, 152, 'DECAF?').replace('</text>', '</text>') + tape(112, 60, 200, ['HERO DONUT.', "DON'T EAT.", '(WHO ATE IT?)'], 'w', -3, 17)),
    coffee: P(170, mug(50, 214, 'PROP') + mug(118, 214, 'REAL') + tape(85, 104, 158, ['DO NOT MIX', 'THESE UP.', '(AGAIN.)'], 'w', -4, 18)),
    // the office
    cash: P(210, `<path d="M26 120h158v92H26z" fill="#d8b77a" ${st}/><path d="M26 120l79 52 79-52" fill="#c9a563" ${st}/><g fill="#fff" ${st}><path d="M120 122V72h34v50" transform="rotate(8 137 100)"/><path d="M66 122V84h28v38" transform="rotate(-10 80 100)"/></g>` + tape(105, 192, 150, 'PETTY CASH', 'w', -2, 18) + tape(105, 40, 190, ['RECEIPTS?', 'HELLO? RECEIPTS?'], 'y', -3, 17)),
    callsheet: P(200, `<g transform="rotate(-3 100 130)"><rect x="34" y="60" width="132" height="152" fill="#fff" ${st}/><g fill="${I}"><text x="100" y="96" font-size="19">CALL: 5 AM</text><text x="100" y="122" font-size="15">LUNCH: LATER</text><text x="100" y="146" font-size="15">WRAP: HA</text><text x="100" y="180" font-size="14">WEATHER: YES</text></g></g>` + tape(100, 58, 110, 'READ ME', 'g', -5, 18)),
    walkie: P(180, `<path d="M108 86V20" stroke="${I}" stroke-width="12" stroke-linecap="round"/><rect x="54" y="80" width="72" height="132" rx="10" fill="#22242d" ${st}/><path d="M68 100h44M68 110h44M68 120h44" stroke="#8b93a1" stroke-width="4"/><circle cx="72" cy="72" r="8" fill="#f6b93b" ${st}/>` + tape(90, 168, 164, ["WHAT'S YOUR 20?", 'STILL CRAFTY.'], 'w', -4, 17)),
    books: P(200, [['#7b1f33', 'SAVE THE COMMA'], ['#0b5d49', 'FADE IN. FADE OUT.'], ['#1d4f8a', 'ACT 2 IS HARD']].map(([c, t], i) => `<rect x="${[18, 26, 14][i]}" y="${176 - i * 38}" width="168" height="36" rx="4" fill="${c}" ${st}/><text x="${[102, 110, 98][i]}" y="${200 - i * 38}" font-size="15" fill="#fdeacb">${t}</text>`).join('') + tape(100, 56, 184, ['ALSO WORKS AS', 'A HALF APPLE.'], 'y', -3, 18)),
    martini: P(180, `<path d="M42 70h96l-48 62z" fill="#d8f3ee" opacity=".9" ${st}/><path d="M56 86h68" stroke="#2cd596" stroke-width="4"/><path d="M90 132v62M62 212q28-26 56 0z" fill="#d8f3ee" ${st}/><circle cx="104" cy="80" r="9" fill="#7c9a3a" ${st}/><path d="M80 58l48 44" ${st}/>` + tape(90, 164, 166, ['LAST SHOT.', "(IT'S NEVER THE LAST.)"], 'w', -3, 14)),
    tapes: P(190, [['#2b2d35', 60, 176], ['#f6b93b', 128, 176], ['#2cd596', 94, 118]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="36" fill="${c}" ${st}/><circle cx="${x}" cy="${y}" r="18" fill="#c98f4e" ${st}/><circle cx="${x}" cy="${y}" r="12" fill="#04262b"/>`).join('') + tape(95, 42, 184, ["IT'S GAFF, NOT DUCT.", 'WE CAN TELL.'], 'w', -3, 16)),
    stinger: P(200, `<g fill="none" stroke-linecap="round"><path d="M100 206c-60 0-78-22-78-44s30-42 78-42 78 20 78 42-22 40-70 40c-40 0-60-14-60-34s20-28 54-28 52 12 52 28" stroke="${I}" stroke-width="16"/><path d="M100 206c-60 0-78-22-78-44s30-42 78-42 78 20 78 42-22 40-70 40c-40 0-60-14-60-34s20-28 54-28 52 12 52 28" stroke="#f0762f" stroke-width="9"/></g>` + tape(100, 78, 190, ["IT'S A STINGER.", '"EXTENSION CORD" = $1'], 'y', -3, 16)),
  };

  // two strips a page: one near the top, one before the end. The first ones listed show on a phone.
  const SCENES = {
    '': [['light', 'slate', 'c47', 'boxes', 'cstand'], ['drives', 'sandbag', 'fridge', 'tapes', 'martini']],
    about: [['chair', 'monitor', 'slate', 'light', 'coffee'], ['camera', 'cstand', 'martini', 'boxes', 'tapes']],
    join: [['mark', 'walkie', 'cstand', 'callsheet', 'coffee'], ['stinger', 'c47', 'sandbag', 'tapes', 'martini']],
    board: [['c47', 'callsheet', 'walkie', 'tapes', 'light'], ['cash', 'sandbag', 'stinger', 'lefty', 'martini']],
    reviews: [['naan', 'crafty', 'coffee', 'hotset', 'cstand'], ['sandbag', 'callsheet', 'naan', 'tapes', 'martini']],
    work: [['camera', 'light', 'hotset', 'boxes', 'lefty'], ['monitor', 'stinger', 'slate', 'sandbag', 'martini']],
    book: [['callsheet', 'walkie', 'camera', 'coffee', 'cstand'], ['hotset', 'light', 'tapes', 'sandbag', 'martini']],
    'director-jaxxx': [['chair', 'slate', 'monitor', 'camera', 'light'], ['boxes', 'cstand', 'coffee', 'mark', 'martini']],
    'lights-camera-literature': [['books', 'light', 'camera', 'boxes', 'slate'], ['c47', 'walkie', 'sandbag', 'tapes', 'martini']],
    start: [['slate', 'light', 'boxes', 'c47', 'cstand'], ['sandbag', 'drives', 'fridge', 'camera', 'martini']],
    privacy: [['closed', 'hotset', 'walkie', 'cstand', 'tapes'], ['sandbag', 'coffee', 'lefty', 'c47', 'martini']],
    shop: [['cstand', 'tapes', 'c47', 'light', 'sandbag'], ['stinger', 'boxes', 'walkie', 'coffee', 'martini']],
    Lighting: [['light', 'c47', 'cstand', 'stinger', 'lefty'], ['sandbag', 'tapes', 'boxes', 'hotset', 'martini']],
    Editing: [['drives', 'keys', 'monitor', 'coffee', 'slate'], ['keys', 'coffee', 'fridge', 'cstand', 'martini']],
    Sound: [['fridge', 'recorder', 'walkie', 'hotset', 'cstand'], ['recorder', 'slate', 'sandbag', 'tapes', 'martini']],
    Acting: [['mark', 'coffee', 'slate', 'light', 'chair'], ['hotset', 'callsheet', 'cstand', 'crafty', 'martini']],
    Budget: [['cash', 'callsheet', 'stinger', 'coffee', 'walkie'], ['boxes', 'cash', 'sandbag', 'tapes', 'martini']],
    Set: [['walkie', 'callsheet', 'hotset', 'cstand', 'mark'], ['crafty', 'sandbag', 'lefty', 'tapes', 'martini']],
    Directing: [['slate', 'camera', 'chair', 'monitor', 'boxes'], ['hotset', 'mark', 'light', 'cstand', 'martini']],
  };

  // things from the shop, drawn to match. [job on the shop page, words]
  const JOBS = { director: 'DIRECTOR', 'assistant-director': 'AD', producer: 'PRODUCER', gaffer: 'GAFFER', sound: 'SOUND', editor: 'EDITOR', actress: 'ACTOR', 'production-assistant': 'PA', 'best-boy': 'BEST BOY', grip: 'GRIP', 'script-supervisor': 'SCRIPTY', 'makeup-artist': 'MAKEUP', 'craft-services': 'CRAFTY' };
  const PIC = { actress: 'actor', 'production-assistant': 'pa' }, fit = (t, w, z) => Math.min(z, w / (t.length * .43)).toFixed(1);
  const lg = (x, y, z, c, t) => `<text class="lg" x="${x}" y="${y}" font-size="${z}" fill="${c}">${t}</text>`;
  const SHOP = {
    tote: j => ({ to: 'props', price: 28, name: 'tote', svg: `<path d="M62 92Q62 14 100 14t38 78" fill="none" stroke="${I}" stroke-width="17"/><path d="M62 92Q62 14 100 14t38 78" fill="none" stroke="#e0d3b4" stroke-width="9"/><path d="M26 86h148l-6 128H32z" fill="#efe5cb" ${st}/>${lg(100, 112, 15, I, 'WE SEE YOU,')}${lg(100, 152, fit(JOBS[j], 122, 44), '#7b1f33', JOBS[j])}<path d="M48 162h104" stroke="${I}" stroke-width="3"/>${lg(100, 184, 13, I, 'FILM SCHOOL')}${lg(100, 199, 13, I, 'IN A FLASH')}` }),
    beanie: j => ({ to: 'props', price: 32, name: 'beanie', svg: `<path d="M34 150Q30 30 100 22q70 8 66 128z" fill="#17181e" ${st}/><path d="M70 40q-14 40-14 100M100 24v116M130 40q14 40 14 100" stroke="#2b2d35" stroke-width="3" fill="none"/><rect x="24" y="142" width="152" height="60" rx="10" fill="#22242d" stroke="#4a4e5b" stroke-width="3"/>${lg(100, 178, fit(JOBS[j], 130, 36), '#fff', JOBS[j])}${lg(100, 194, 11, '#fff', 'FILM SCHOOL IN A FLASH')}` }),
    tag: j => ({ to: 'props', price: 28, name: 'case tag', svg: `<path d="M88 52q-20-40 12-44t18 44" fill="none" stroke="${I}" stroke-width="13"/><path d="M88 52q-20-40 12-44t18 44" fill="none" stroke="#5a3a26" stroke-width="6"/><rect x="42" y="44" width="116" height="170" rx="12" fill="#7b1f33" ${st}/><circle cx="102" cy="58" r="6" fill="${I}"/>${lg(100, 92, 13, '#f6b93b', 'THIS CASE BELONGS')}${lg(100, 107, 13, '#f6b93b', 'TO THE')}${lg(100, 150, fit(JOBS[j], 96, 42), '#fdeacb', JOBS[j])}<path d="M62 162h76" stroke="#f6b93b" stroke-width="3"/>${lg(100, 190, 12, '#f6b93b', 'FILM SCHOOL IN A FLASH')}` }),
    stickers: () => ({ to: 'props', price: 22, name: 'stickers', svg: [['#7b1f33', '#fdeacb', 'FIRST IN.', 'LAST OUT.', -7, 62, 60], ['#f6b93b', I, 'HOUR', 'FOURTEEN.', 6, 138, 92], ['#0b5d49', '#fdeacb', 'STAY FOR', 'THE CREDITS.', -4, 66, 146], ['#04262b', '#f6b93b', "YOU DIDN'T", 'NOTICE.', 5, 136, 182]].map(([b, c, t, u, a, x, y]) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-54" y="-30" width="108" height="60" rx="9" fill="${b}" stroke="#fff" stroke-width="5"/>${lg(0, -3, 21, c, t)}${lg(0, 19, 21, c, u)}</g>`).join('') }),
    shirt: j => ({ to: '', name: 'shirt', img: `/images/crew-shop/tee/${PIC[j] || j}.webp` }),
  };
  const css = document.createElement('style');
  css.textContent = `.it{display:flex;flex-direction:column;align-items:center;text-decoration:none;line-height:1;pointer-events:none}.it svg,.it img{width:100%;height:auto;max-height:250px;overflow:visible;display:block}
.it text{font-family:"Permanent Marker","Comic Sans MS",cursive;text-anchor:middle}.it text.lg{font-family:"League Gothic",Impact,sans-serif}
.it .tp{font:400 clamp(11.4px,1.02vw,17px)/1.12 "Permanent Marker","Comic Sans MS",cursive;color:#17130f;text-align:center;padding:7px 5px 6px;margin:-8px -5px 0;max-width:calc(100% + 10px);transform:rotate(var(--r,-3deg));position:relative;text-wrap:balance;clip-path:polygon(0 8%,3% 24%,0 42%,3% 58%,0 78%,2% 100%,100% 97%,97% 80%,100% 62%,97% 44%,100% 22%,98% 0)}
.it.sh{pointer-events:auto;cursor:pointer}.it.sh .tp{background:#7b1f33;color:#fff}.it.sh:hover svg,.it.sh:hover img{transform:rotate(-3deg) scale(1.05)}.it.sh:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:6px}@media(prefers-reduced-motion:no-preference){.it.sh svg,.it.sh img{transition:transform .2s}}
.rail{position:absolute;top:0;bottom:0;width:var(--rail);background:#052024;overflow:hidden;z-index:4;display:none;color-scheme:dark}.rail.l{left:0;border-right:3px solid #0a3a40}.rail.r{right:0;border-left:3px solid #0a3a40}
.rail:before{content:"";position:absolute;top:0;bottom:0;width:7px;background:#0b0c10}.rail:after{content:"";position:absolute;top:0;bottom:0;width:21px;background:repeating-linear-gradient(#0000 0 210px,#d9d2c0 210px 224px,#0000 224px 470px)}.rail.l:before{right:7px}.rail.l:after{right:0}.rail.r:before{left:7px}.rail.r:after{left:0}
.rail .it{position:absolute;width:calc(100% - 50px)}.rail.l .it{left:14px}.rail.r .it{right:14px}
@media(min-width:1000px){.rail{display:block}body.rails{position:relative;padding-inline:var(--rail);--rail:clamp(132px,11.5vw,220px)}.pair{display:none!important}body.rails #bag{padding-inline:calc(var(--rail) + 12px)}}
.pair{background:#052024;border-block:3px solid #0a3a40;display:flex;justify-content:space-evenly;align-items:flex-end;gap:18px;padding:20px 18px 16px}.pair .it{width:38vw;max-width:170px}.pair .it .tp{font-size:14.5px}
.it svg .lit{animation:hum 5s steps(1) infinite}@keyframes hum{0%,91%,95%,100%{opacity:1}93%,97%{opacity:.72}}.it svg .rec{animation:rec 1.4s steps(1) infinite}@keyframes rec{50%{opacity:.15}}
.it .arm{transform-box:fill-box;transform-origin:0 100%;animation:clp 6s infinite}@keyframes clp{0%,80%,88%,100%{transform:rotate(0)}84%{transform:rotate(-14deg)}}
@media(prefers-reduced-motion:reduce){.it *{animation:none!important}}@media print{.rail,.pair{display:none!important}body.rails{padding-inline:0}}
.dip{position:absolute;top:0;right:30%;width:104px;height:150px;pointer-events:none;z-index:3;animation:dip 11s ease-in-out infinite}@keyframes dip{0%,56%,100%{transform:translateY(-150px)}66%,88%{transform:translateY(-38px)}}@media(max-width:1439px){.dip{display:none}}@media(prefers-reduced-motion:reduce){.dip{animation:none;transform:translateY(-38px)}}`;
  const font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Permanent+Marker&display=swap';
  document.head.append(font, css);
  const TILT = [-4, 3, -2, 4, -3, 2];
  // one thing: the drawing, then its tape under it. n is a prop name, or ['tote', 'gaffer'] for something from the shop
  const item = (n, i) => {
    const shop = Array.isArray(n), p = shop ? SHOP[n[0]](n[1]) : PROPS[n], e = document.createElement(shop ? 'a' : 'div'); e.className = 'it' + (shop ? ' sh' : '');
    if (shop) { e.href = `/shop?for=${n[1]}` + (p.to ? '#' + p.to : ''); e.setAttribute('aria-label', `${n[0] === 'stickers' ? 'Film crew stickers' : JOBS[n[1]] + ' ' + p.name}, in the Crew Shop`); } else e.setAttribute('aria-hidden', 'true');
    e.innerHTML = (p.img ? `<img src="${p.img}" width="560" height="600" alt="" loading="lazy">` : `<svg viewBox="0 0 ${p.w || 200} 220" aria-hidden="true">${p.svg || p.body}</svg>`)
      + (shop ? `<span class="tp" style="--r:${TILT[i % 6]}deg">${p.price ? `${p.name.toUpperCase()}, $${p.price}` : 'WEAR YOUR JOB'}</span>` : p.cap ? `<span class="tp" style="--r:${p.cap.r}deg;background:${T[p.cap.c]}${p.cap.c === 'r' ? ';color:#fff' : ''}">${p.cap.l.join('<br>')}</span>` : '');
    return e;
  };
  // trim the empty space around a drawing once it's on the page
  const trim = e => { const v = e.querySelector('svg'); if (!v) return; try { const b = v.getBBox(); if (b.width) v.setAttribute('viewBox', `${b.x - 4} ${b.y - 4} ${b.width + 8} ${b.height + 8}`); } catch (_) {} };

  const path = location.pathname.replace(/\.html$/, '').replace(/^\/|\/$/g, ''), main = document.querySelector('main'), foot = document.querySelector('footer');
  let key = path === 'index' ? '' : path, job = { about: 'director', join: 'production-assistant', board: 'grip', reviews: 'craft-services', work: 'gaffer', book: 'assistant-director', 'director-jaxxx': 'director' }[key] || 'gaffer';
  const lesson = /^lessons\//.test(path);
  if (lesson) {
    const t = [...document.querySelectorAll('.lesson summary')].map(e => e.textContent).join(' ') || document.querySelector('.lesson')?.textContent || '';
    [, key, job] = [['Chilli', 'Lighting', 'gaffer'], ['Effy', 'Editing', 'editor'], ['Isaiah', 'Sound', 'sound'], ['Nikki', 'Acting', 'actress'], ['India', 'Budget', 'producer'], ['the AD', 'Set', 'assistant-director']].find(([w]) => t.includes(w)) || ['', 'Directing', 'director'];
  }
  const sc = SCENES[key]; if (!sc || !main) return;
  // The nonprofit's page and the privacy page never sell anything. The shop doesn't need to send people to itself.
  const sells = !['lights-camera-literature', 'privacy', 'shop'].includes(key);
  const own = [...sc[0], ...sc[1]].filter((x, i, a) => a.indexOf(x) === i), props = [...own.filter(x => x !== 'martini'), ...Object.keys(PROPS).filter(x => !own.includes(x) && x !== 'martini' && x !== 'naan')];
  const jobs = [job, ...Object.keys(JOBS).filter(j => j !== job)], kinds = ['tote', 'shirt', 'beanie', 'stickers', 'tag'];
  let pi = 0, gi = 0;
  const nextProp = () => props[pi++ % props.length];
  const nextGood = () => { const k = kinds[gi % kinds.length], tags = ['gaffer', 'grip', 'sound', 'makeup-artist'], n = Math.floor(gi++ / 2); return [k, k === 'tag' ? (tags.includes(job) && gi < 6 ? job : tags[n % 4]) : jobs[n % jobs.length]]; };

  // the lapels. slots fill in as they get close to the screen, so a long page stays quick
  document.body.classList.add('rails');
  const rails = ['l', 'r'].map(c => { const a = document.createElement('div'); a.className = 'rail ' + c; document.body.append(a); return a; });
  const io = new IntersectionObserver(es => { for (const x of es) if (x.isIntersecting) { io.unobserve(x.target); const e = item(x.target.n, x.target.i); x.target.append(e); e.style.position = 'static'; e.style.width = '100%'; trim(e); } }, { rootMargin: '700px' });
  const slots = [];
  const STEP = 430;
  const grow = () => {
    if (!matchMedia('(min-width:1000px)').matches) return;
    const h = document.body.scrollHeight;
    for (let i = slots.length; ; i++) {
      const side = i % 2, y = 40 + Math.floor(i / 2) * STEP + side * 215; if (y + 330 > h) break;
      const d = document.createElement('div'); d.className = 'it'; d.style.top = y + 'px'; d.style.pointerEvents = 'auto'; d.i = i; d.n = sells && i % 3 === 1 ? nextGood() : nextProp(); rails[side].append(d); slots.push(d); io.observe(d);
    }
  };
  grow(); addEventListener('load', grow); addEventListener('resize', grow); new ResizeObserver(grow).observe(main);

  // phones: one pair near the top and one before the end
  const pair = (a, b) => { const d = document.createElement('div'); d.className = 'pair'; d.append(item(a, 0), item(b, 1)); return d; };
  const put = (d, at) => { if (at) { at.before(d); requestAnimationFrame(() => d.querySelectorAll('.it').forEach(trim)); } };
  const secs = [...main.children].filter(e => e.matches('section')), g = (k, j, alt) => sells ? [k, j] : alt;
  const top = path === 'shop' ? document.getElementById('prices') : key === '' ? document.getElementById('lessons') : lesson ? secs[1] || foot : main.firstElementChild;
  if (key !== 'book') put(pair(sc[0][0], g('tote', job, sc[0][1])), top); // booking a shoot comes first on that page
  put(pair(g('beanie', job, sc[1][0]), 'martini'), path === 'shop' ? document.getElementById('feel') : foot);
  if (key === '') put(pair('fridge', ['shirt', 'sound']), document.getElementById('sound'));

  // the boom that always dips into frame, on wide screens where the corner is empty
  const head = document.querySelector('header.velvet');
  if (head) { if (getComputedStyle(head).position === 'static') head.style.position = 'relative'; const b = document.createElement('div'); b.className = 'dip'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = `<svg viewBox="0 0 104 150" width="104" height="150"><path d="M104-10L58 40" stroke="${I}" stroke-width="12"/><path d="M104-10L58 40" stroke="#8b93a1" stroke-width="6"/><rect x="36" y="34" width="36" height="96" rx="18" fill="#5b6270" ${st}/><path d="M42 60l-7 4M42 78l-7 4M42 96l-7 4M66 60l7 4M66 78l7 4M66 96l7 4M54 122v12" stroke="${I}" stroke-width="3"/></svg>`; head.append(b); }
})();
