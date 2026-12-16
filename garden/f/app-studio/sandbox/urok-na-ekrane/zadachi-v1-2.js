/* 🎲 Problems from a rule — the one math generator of funclass.games. v1.0, 29.11.2026 · v1.1, 03.12.2026: grades 9–12 ·
   v1.2, 04.12.2026: a narrow skill inside a kind, and an exact mix.
   v1.2 — Dot's letter on the agents' board (04.12, «точный состав»): Daniel, grade 7, wants 8 problems on adding and taking away decimals
   and 5 on the price for one — not all of Ratios and rates. In v1.1 a kind's levels are different skills (Decimals 1–2 add and take away,
   3–5 multiply and divide; Ratios 2 is the price for one), so «which skill» and «how hard» were one dial. Now a kind may name its skills;
   inside a skill the level only makes the numbers bigger. The author: «Да, пусть начинает» (via the hub «Поиск идей»).
   A call without a skill is v1.1 to the letter — the pages on 1.1 see nothing new. A page takes 1.2 by loading zadachi-v1-2.js.
     FunclassMath.skills(kind, band)       — [{id, name, hint}] the narrow skills of a kind ([] when the kind has none in that band)
     FunclassMath.make(kind, level, {skill}) — one problem of that skill; level 1–5 = the size of the numbers, not another skill
     FunclassMath.mix(parts, o)            — an exact set: parts = [{kind, skill, n}], o = {band, dress, lvl: 'easy' | 'on' | 'hard'};
                                             the n problems of a part climb through the levels (easy 1–3 · on 1–5 · hard 3–5), no question twice.
                                             «New numbers» = mix() again with the same parts: the parts stay, only the numbers change.
     FunclassMath.lvl(i, n, lvl)           — the level of problem i of n under a difficulty
   v1.1 lives in its own file: zadachi.js (v1.0) stays under Review Games v4.35 and the older Jeopardy pages, so a new band does not appear
   on a page whose owner did not choose it. A page takes 1.1 by loading zadachi-v1-1.js (no dot in the name: the site build inlines only [a-z0-9-].js).
   The author, 29.11: «если мы пишем математика, это должна быть… Математические задачи… А мы просто тему математики поднимаем»;
   the frame «a subject = a kind of task» accepted («Да, принимаю»), Jeopardy first («Jeopardy»), the skeleton accepted («Да, собирай»).
   Skeleton and kinds by grade: dizajn/2026-11-29-generator-zadach.md and dizajn/2026-11-29-generator-zadach-skelet.svg.

   The code makes the numbers and works out the answer itself — no AI (language models slip in arithmetic, and the answer must always be right).
   It is the fourth source of lines beside the teacher's own, ✨ on a topic and a ready set. One module for every «question → answer» game,
   as ii-blok.js is for AI: Jeopardy first; Review Games, the escape room (the answer is a digit of the lock) and bingo take it later.

   FunclassMath.bands                    — [[id, label, hover]]: k2 · 35 · 68 · 912
   FunclassMath.kinds(band)              — [{id, name, hint, star}] the kinds of that grade band (star = on the board by default)
   FunclassMath.defaults(band, n)        — n kind ids for a new board (the stars first)
   FunclassMath.make(kind, level, o)     — one problem {q, a, wrong: [3 traps], kind, level}; level 1–5 (a board's 100 → 500);
                                           o = {band, dress, avoid: Set of questions already used}
   FunclassMath.column(kind, rows, o)    — rows problems, the levels spread 1 → 5 ({rows: 3} → 1, 3, 5), no question twice
   FunclassMath.level(r, rows)           — the level of row r of rows
   FunclassMath.title(kind, band, dress) — the category's name: «Times tables», «Christmas word problems»
   FunclassMath.final(band, dress)       — {cat, q, a, wrong}: a two-step word problem for the final round
   FunclassMath.dress(when)              — school | xmas | halloween | thanks | val, from a game's «When»
   FunclassMath.check(p)                 — works the problem out again by a second road; true when the answer agrees (the stand runs it)
   Traps are the typical slips (7 × 8 → 54 · 63 · 48; 1/2 + 1/3 → 2/5; 0.5 + 0.25 → 0.30; x + 7 = 12 → 19; 2 + 3 × 4 → 20) —
   for games with A–D answers. Jeopardy does not show them: the class answers out loud. */
(function () {
  if (window.FunclassMath) return;

  /* ── small tools ── */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const MINUS = '−';
  /* a number as the class reads it: the true minus sign, commas from 1,000 */
  const N = n => (n < 0 ? MINUS : '') + (Math.abs(n) >= 1000 ? Math.abs(n).toLocaleString('en-US') : String(Math.abs(n)));
  const P = n => n < 0 ? '(' + N(n) + ')' : N(n);            // a negative number inside an expression wears brackets
  const D = h => { const s = (Math.abs(h) / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, ''); return (h < 0 ? MINUS : '') + s; };   // hundredths → 4.75
  const money = c => c < 0 || c !== Math.round(c) ? null : '$' + (c % 100 ? (c / 100).toFixed(2) : String(c / 100));   // cents → $1.50 · $40; no negative money
  /* a fraction in lowest terms; whole numbers as whole; past one as a mixed number (1 1/2) */
  function F(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return N(n);
    const s = n < 0 ? MINUS : '', m = Math.abs(n);
    return m > d ? s + Math.floor(m / d) + ' ' + (m % d) + '/' + d : s + m + '/' + d;
  }
  const FR = (n, d) => n + '/' + d;                            // as written, not simplified
  /* a near miss: the first number of an answer moved by a little (12 → 13 · 11 · 14 …; 0.45 → 0.46; $38 → $39; x = 5 → x = 6) */
  function bump(s, i) {
    const d = [1, -1, 2, -2, 10, -10, 3, -3, 5, -5][i % 10] * (1 + Math.floor(i / 10));
    const m = String(s).match(/^(\D*?)(−?)(\d[\d,]*(?:\.\d+)?)(.*)$/); if (!m) return null;
    const [, pre, neg, numS, post] = m, dec = (numS.split('.')[1] || '').length;
    const v = Math.round(((neg ? -1 : 1) * parseFloat(numS.replace(/,/g, '')) + d * 10 ** -dec) * 10 ** dec) / 10 ** dec;
    if (v < 0 && !neg && (pre.includes('$') || post[0] === '/' || dec)) return null;
    if (post[0] === '/' && v === 0) return null;
    const a = Math.abs(v), vs = dec ? a.toFixed(dec) : a >= 1000 ? a.toLocaleString('en-US') : String(a);
    return pre + (v < 0 ? MINUS : '') + vs + post;
  }
  /* three traps: distinct, never the answer; short of three — near misses fill in */
  function traps(answer, cands, near) {
    near = near || (i => bump(answer, i));
    const out = [], seen = new Set([String(answer)]);
    const add = x => { if (x == null) return; x = String(x); if (!x || /NaN|undefined|Infinity/.test(x) || seen.has(x)) return;
      if (!NEG && x.includes(MINUS) && !String(answer).includes(MINUS)) return;    // below zero only where the kind is about signs
      if (/^(\$|x = )?0( |$)/.test(x) && !/^(\$|x = )?0( |$)/.test(String(answer))) return;   // «0» is no near miss
      if (/(^| )0\/\d|(^| )(\d+)\/\3( |$)/.test(x)) return;                                  // 0/5 or 4/4 is no fraction a child writes
      seen.add(x); out.push(x); };
    cands.forEach(add);
    if (near) for (let i = 0; out.length < 3 && i < 40; i++) add(near(i));
    return out.slice(0, 3);
  }
  let NEG = false;   // the kind may show numbers below zero (6–8: negative numbers, equations, exponents)
  const nearN = (v, f = N, step = 1) => i => f(v + [1, -1, 2, -2, 10, -10, 3, -3, 5, -5][i % 10] * step * (1 + Math.floor(i / 10)));
  const prob = (q, a, wrong, x) => Object.assign({q, a: String(a), wrong}, x || {});

  /* ── the clothes of a word problem: the things and the people change with the holiday, the numbers and the answer do not ── */
  const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Noah', 'Zoe', 'Omar', 'Lily', 'Diego', 'Emma', 'Kai', 'Priya', 'Ethan', 'Maya', 'Jamal', 'Sofia', 'Ben', 'Nora'];
  const DRESS = {
    school:    {title: 'Word problems', who: [], things: [['pencil', 'pencils'], ['sticker', 'stickers'], ['apple', 'apples'], ['book', 'books'], ['crayon', 'crayons'], ['marble', 'marbles'], ['cookie', 'cookies']],
                box: [['box', 'boxes'], ['bag', 'bags'], ['pack', 'packs'], ['jar', 'jars']], place: 'the class', treat: 'muffin', event: 'the class party'},
    xmas:      {title: 'Christmas word problems', who: ['Santa', 'an elf'], things: [['gift', 'gifts'], ['cookie', 'cookies'], ['candy cane', 'candy canes'], ['ornament', 'ornaments'], ['snowball', 'snowballs']],
                box: [['sack', 'sacks'], ['box', 'boxes'], ['tin', 'tins'], ['stocking', 'stockings']], place: 'the workshop', treat: 'gingerbread man', event: 'the winter fair'},
    halloween: {title: 'Halloween word problems', who: [], things: [['candy', 'candies'], ['pumpkin', 'pumpkins'], ['mask', 'masks'], ['bat', 'bats'], ['spider ring', 'spider rings']],
                box: [['bucket', 'buckets'], ['bag', 'bags'], ['basket', 'baskets']], place: 'the haunted house', treat: 'caramel apple', event: 'the costume parade'},
    thanks:    {title: 'Thanksgiving word problems', who: [], things: [['pie', 'pies'], ['roll', 'rolls'], ['ear of corn', 'ears of corn'], ['cranberry', 'cranberries'], ['acorn', 'acorns']],
                box: [['basket', 'baskets'], ['tray', 'trays'], ['crate', 'crates']], place: 'the harvest fair', treat: 'slice of pumpkin pie', event: 'the Thanksgiving dinner'},
    val:       {title: 'Valentine word problems', who: [], things: [['card', 'cards'], ['rose', 'roses'], ['chocolate', 'chocolates'], ['heart sticker', 'heart stickers'], ['cupcake', 'cupcakes']],
                box: [['box', 'boxes'], ['bag', 'bags'], ['bouquet', 'bouquets']], place: 'the class', treat: 'cupcake', event: 'the Valentine’s party'}
  };
  const dressOf = d => DRESS[d] || DRESS.school;
  /* one cast for a problem: two people, a thing, a box */
  function cast(dress) {
    const s = dressOf(dress), names = shuffle(NAMES);
    let a = names[0];
    if (s.who.length && Math.random() < .5) { const w = pick(s.who); a = w[0].toUpperCase() + w.slice(1); }
    const t = pick(s.things), b = pick(s.box);
    return {a, b: names[1] === a ? names[2] : names[1], t: t[0], ts: t[1], x: b[0], xs: b[1], s};
  }
  const pl = (n, one, many) => N(n) + ' ' + (n === 1 ? one : many);

  /* ── the kinds ── every make(level, band, dress) returns {q, a, wrong} and a check value v (number or [n, d]) for FunclassMath.check */
  const K = {};

  /* K–2 */
  K.add = {name: 'Adding', hint: '3 + 4 → 58 + 37', make(L) {
    let a, b;
    if (L === 1) { a = R(1, 8); b = R(1, 10 - a); }
    else if (L === 2) { a = R(4, 9); b = R(11 - a, 9); }
    else if (L === 3) { a = 10 * R(1, 6); b = 10 * R(1, 9 - a / 10); }
    else if (L === 4) { do { a = R(11, 78); b = R(11, 88 - a); } while (a % 10 + b % 10 > 9); }
    else { do { a = R(15, 79); b = R(12, 99 - a); } while (a % 10 + b % 10 < 10); }
    const s = a + b, nocarry = (Math.floor(a / 10) + Math.floor(b / 10)) * 10 + (a + b) % 10;
    return prob(N(a) + ' + ' + N(b), N(s), traps(N(s), [L === 5 ? N(nocarry) : null, N(s + 1), N(s - 1), N(Math.abs(a - b)), N(s + 10)].filter((x, i) => i !== 3 || L > 2)), {v: s});
  }};
  K.sub = {name: 'Taking away', hint: '9 − 4 → 72 − 38', make(L) {
    let a, b;
    if (L === 1) { a = R(3, 10); b = R(1, a - 1); }
    else if (L === 2) { a = R(11, 18); b = R(a - 9, 9); }
    else if (L === 3) { a = 10 * R(3, 9); b = 10 * R(1, a / 10 - 1); }
    else if (L === 4) { do { a = R(35, 98); b = R(11, a - 11); } while (a % 10 < b % 10); }
    else { do { a = R(31, 95); b = R(12, a - 5); } while (a % 10 >= b % 10); }
    const d = a - b, flip = (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs(a % 10 - b % 10);   // the slip: the small digit from the big one
    return prob(N(a) + ' ' + MINUS + ' ' + N(b), N(d), traps(N(d), [L === 5 ? N(flip) : null, N(d + 1), N(d - 1), L < 3 ? N(a + b) : N(d + 10)]), {v: d});
  }};
  K.missing = {name: 'Missing number', hint: '3 + ☐ = 7 → ☐ − 8 = 9', make(L) {
    let q, x, t;
    if (L === 1) { const a = R(1, 7), s = R(a + 1, 10); x = s - a; q = N(a) + ' + ☐ = ' + N(s); t = [a + s, s, x + 1]; }
    else if (L === 2) { const b = R(3, 9), s = R(11, b + 9); x = s - b; q = '☐ + ' + N(b) + ' = ' + N(s); t = [b + s, x + 1, x - 1]; }
    else if (L === 3) { const s = R(11, 19); x = R(2, 9); const d = s - x; q = N(s) + ' ' + MINUS + ' ☐ = ' + N(d); t = [s + d, d, x + 1]; }
    else if (L === 4) { const b = R(3, 9), d = R(4, 11); x = b + d; q = '☐ ' + MINUS + ' ' + N(b) + ' = ' + N(d); t = [d - b, x - 1, x + 1]; }
    else { const s = pick([50, 60, 80, 100]), a = 5 * R(3, s / 5 - 2); x = s - a; q = N(a) + ' + ☐ = ' + N(s); t = [a + s, x + 10, x - 10]; }
    return prob(q, N(x), traps(N(x), t.filter(v => v > 0).map(N), nearN(x)), {v: x});
  }};
  K.place = {name: 'Tens and ones', hint: 'tens in 47? → the 6 in 462 = ?', make(L) {
    if (L === 1) { const n = R(21, 98); return prob('How many tens are in ' + N(n) + '?', N(Math.floor(n / 10)), traps(N(Math.floor(n / 10)), [N(n % 10), N(n), N(Math.floor(n / 10) + 1)]), {v: Math.floor(n / 10)}); }
    if (L === 2) { const t = R(2, 9), o = R(1, 9), n = 10 * t + o; return prob('What number has ' + t + ' tens and ' + o + (o === 1 ? ' one?' : ' ones?'), N(n), traps(N(n), [N(10 * o + t), N(t + o), N(100 * t + o)]), {v: n}); }
    if (L === 3) { const n = R(12, 88), up = Math.random() < .5, v = up ? n + 10 : n - 10;
      return prob('What is 10 ' + (up ? 'more' : 'less') + ' than ' + N(n) + '?', N(v), traps(N(v), [N(up ? n + 1 : n - 1), N(up ? n - 10 : n + 10), N(up ? n + 100 : n - 1)]), {v}); }
    if (L === 4) { const n = R(110, 879), up = Math.random() < .6, v = up ? n + 100 : n - 100;
      return prob('What is 100 ' + (up ? 'more' : 'less') + ' than ' + N(n) + '?', N(v), traps(N(v), [N(up ? n + 10 : n - 10), N(up ? n + 1 : n - 1), N(up ? n - 100 : n + 100)]), {v}); }
    let n, dg, pos;
    do { n = R(123, 987); pos = pick([1, 2]); dg = Math.floor(n / 10 ** pos) % 10; } while (!dg || String(n).split('').filter(c => c === String(dg)).length > 1);
    const v = dg * 10 ** pos;
    return prob('What is the value of the ' + dg + ' in ' + N(n) + '?', N(v), traps(N(v), [N(dg), N(dg * 10 ** (3 - pos)), N(dg * 10 ** (pos === 1 ? 2 : 1))]), {v});
  }};
  K.skip = {name: 'Skip counting', hint: '2, 4, 6, ☐ → 35, 40, 45, ☐', make(L) {
    const step = [2, 5, 10, 5, 100][L - 1] * (L === 4 && Math.random() < .5 ? -2 : 1);
    let s;
    if (L === 1) s = 2 * R(1, 6); else if (L === 2) s = 5 * R(1, 8); else if (L === 3) s = 10 * R(1, 7) + (Math.random() < .5 ? 0 : R(1, 9));
    else if (L === 4) s = step < 0 ? 10 * R(6, 9) + pick([0, 5]) : 5 * R(5, 15); else s = 100 * R(1, 6);
    const seq = [s, s + step, s + 2 * step], v = s + 3 * step;
    return prob(seq.map(N).join(', ') + ', ☐', N(v), traps(N(v), [N(v + Math.sign(step)), N(v + step), N(seq[2] + 1), N(v - Math.sign(step))]), {v});
  }};

  /* 3–5 */
  K.mult = {name: 'Times tables', hint: '2 × 6 → 12 × 11', make(L) {
    const a = pick([[2, 5, 10], [3, 4], [6, 7], [8, 9], [11, 12]][L - 1]), b = R(L === 1 ? 2 : 3, L === 5 ? 12 : 10), [x, y] = Math.random() < .5 ? [a, b] : [b, a], v = x * y;
    return prob(N(x) + ' × ' + N(y), N(v), traps(N(v), [N(x * (y + 1)), N(x * (y - 1)), N((x - 1) * y), N(x + y)]), {v});
  }};
  K.div = {name: 'Division', hint: '12 ÷ 3 → 156 ÷ 6', make(L) {
    let d, q;
    if (L <= 3) { d = pick([[2, 5, 10], [3, 4], [6, 7, 8, 9]][L - 1]); q = R(2, 10); }
    else if (L === 4) { d = R(3, 9); q = R(11, Math.floor(99 / d)); }
    else { d = R(3, 9); q = R(Math.ceil(100 / d), Math.min(99, Math.floor(999 / d))); }
    const n = d * q;
    return prob(N(n) + ' ÷ ' + N(d), N(q), traps(N(q), [N(q + 1), N(q - 1), L >= 4 ? N(q + 10) : N(n - d), N(q * 10)]), {v: q});
  }};
  K.frac = {name: 'Fractions', make(L, band) {
    if (band === '68') return FRAC68(L);
    if (L === 1) { const [a, b] = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 2), big = Math.min(a, b);
      return prob('Which is bigger: 1/' + a + ' or 1/' + b + '?', '1/' + big, ['1/' + Math.max(a, b), 'They are equal', '1/' + (a + b)], {v: [1, big]}); }
    if (L === 2 || L === 3) {
      const d = R(4, 12); let a, b;
      if (L === 2) { a = R(1, d - 2); b = R(1, d - 1 - a); } else { a = R(3, d - 1); b = R(1, a - 1); }
      const n = L === 2 ? a + b : a - b, sign = L === 2 ? ' + ' : ' ' + MINUS + ' ', g = gcd(n, d);
      const ans = g > 1 ? FR(n, d) + ' (or ' + F(n, d) + ')' : FR(n, d);
      return prob(FR(a, d) + sign + FR(b, d), ans, traps(ans, [FR(n, d + d), L === 3 ? FR(a + b, d) : null, FR(a * b, d)].filter(x => x && +x.split('/')[0] < +x.split('/')[1]),
        i => { const m = n + [1, -1, 2, -2, 3][i % 5]; return m > 0 && m < d ? FR(m, d) : null; }), {v: [n, d]});
    }
    if (L === 4) { let d1, d2, a, b;
      do { d1 = R(2, 5); d2 = d1 * R(2, 3); a = R(1, d1 - 1); b = R(1, d2 - 1); } while (d2 > 12 || a * d2 / d1 + b >= d2 || gcd(a, d1) > 1 || gcd(b, d2) > 1);
      const n = a * d2 / d1 + b;
      return prob(FR(a, d1) + ' + ' + FR(b, d2), F(n, d2), traps(F(n, d2), [FR(a + b, d1 + d2), FR(a + b, d2), F(n + 1, d2)]), {v: [n, d2]}); }
    if (Math.random() < .5) { const d = R(2, 6), a = R(1, d - 1), w = d * R(2, 8), v = w / d * a;
      if (gcd(a, d) > 1) return K.frac.make(L, band);
      return prob('What is ' + FR(a, d) + ' of ' + N(w) + '?', N(v), traps(N(v), [N(w / d), N(w - v), N(w * a)], nearN(v)), {v}); }
    let d1, d2, a, b;
    do { [d1, d2] = shuffle([2, 3, 4, 5, 6]).slice(0, 2); a = R(1, d1 - 1); b = R(1, d2 - 1); } while (gcd(d1, d2) !== 1 || a * d2 + b * d1 >= d1 * d2 || gcd(a, d1) > 1 || gcd(b, d2) > 1);
    const n = a * d2 + b * d1, dd = d1 * d2;
    return prob(FR(a, d1) + ' + ' + FR(b, d2), F(n, dd), traps(F(n, dd), [FR(a + b, d1 + d2), FR(a + b, dd), F(n + 1, dd)]), {v: [n, dd]});
  }};
  K.dec = {name: 'Decimals', make(L, band) {
    if (band === '68') return DEC68(L);
    if (L === 1) { const t = R(2, 8), h = 10 * R(1, t - 1) + R(1, 9), a = D(t * 10), b = D(h);   // 0.5 or 0.45: the longer one looks bigger
      const [x, y] = Math.random() < .5 ? [a, b] : [b, a];
      return prob('Which is bigger: ' + x + ' or ' + y + '?', a, [b, 'They are equal', D(t * 10 + h)], {v: [t * 10, 100]}); }
    if (L === 2) { const a = R(1, 7), b = R(1, 9 - a); return prob(D(a * 10) + ' + ' + D(b * 10), D((a + b) * 10), traps(D((a + b) * 10), [D(a + b), D((a + b) * 10 + 10), '0.' + a + b]), {v: [(a + b) * 10, 100]}); }
    if (L === 3) { let a, b; do { a = R(11, 59); b = R(11, 49); } while (a % 10 + b % 10 < 10); const s = a + b;
      return prob(D(a * 10) + ' + ' + D(b * 10), D(s * 10), traps(D(s * 10), [D(((Math.floor(a / 10) + Math.floor(b / 10)) * 10 + (a + b) % 10) * 10), D(s * 10 + 100), D(s)]), {v: [s * 10, 100]}); }
    if (L === 4) { const a = R(110, 699), b = 10 * R(11, 39); const s = a + b;   // 3.25 + 1.5: the slip lines the digits up on the right
      return prob(D(a) + ' + ' + D(b), D(s), traps(D(s), [D(a + b / 10), D(s + 10), D(s - 100)]), {v: [s, 100]}); }
    let a, b; do { a = 10 * R(21, 89); b = R(101, a - 20); } while (b % 10 === 0);
    const d = a - b;
    return prob(D(a) + ' ' + MINUS + ' ' + D(b), D(d), traps(D(d), [D(Math.abs(a / 10 - b)), D(d + 10), D(d - 100), D(Math.round(a / 10) - Math.round(b / 10))]), {v: [d, 100]});
  }};
  K.ops = {name: 'Order of operations', make(L, band) {
    if (band === '68') return OPS68(L);
    let q, v, slip;
    if (L === 1) { const a = R(2, 9), b = R(2, 6), c = R(2, 6); q = a + ' + ' + b + ' × ' + c; v = a + b * c; slip = (a + b) * c; }
    else if (L === 2) { const a = R(2, 9), b = R(2, 6), c = R(2, 6); q = '(' + a + ' + ' + b + ') × ' + c; v = (a + b) * c; slip = a + b * c; }
    else if (L === 3) { const c = R(2, 6), b = c * R(2, 6), a = R(b / c + 2, 30); q = a + ' ' + MINUS + ' ' + b + ' ÷ ' + c; v = a - b / c; slip = (a - b) % c === 0 && a > b ? (a - b) / c : a - b; }
    else if (L === 4) { const b = R(5, 12), c = R(1, b - 2), a = R(2, 5), d = R(1, 9); q = a + ' × (' + b + ' ' + MINUS + ' ' + c + ') + ' + d; v = a * (b - c) + d; slip = a * b - c + d; }
    else { const s1 = R(2, 6), s2 = R(1, 4), m = R(2, 4), a = (s1 + s2) * m; q = a + ' ÷ (' + s1 + ' + ' + s2 + ') × ' + R(2, 3); const d = +q.slice(-1); v = a / (s1 + s2) * d; slip = a % s1 === 0 ? a / s1 + s2 * d : v + d; }
    q = q.replace(/(\d) - /g, '$1 ' + MINUS + ' ');
    return prob(q, N(v), traps(N(v), [N(slip), N(v + 1), N(v - 1), N(v + 10)].filter(x => x !== '−' && !x.startsWith(MINUS))), {v});
  }};
  K.big = {name: 'Big numbers', hint: '345 + 123 → 46 × 12', make(L) {
    let q, v, t;
    if (L === 1) { let a, b; do { a = R(111, 788); b = R(101, 899 - a); } while (a % 10 + b % 10 > 9 || Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 > 9); v = a + b; q = N(a) + ' + ' + N(b); t = [v + 10, v - 1, v + 100]; }
    else if (L === 2) { let a, b; do { a = R(402, 950); b = R(115, a - 100); } while (a % 10 >= b % 10); v = a - b; q = N(a) + ' ' + MINUS + ' ' + N(b);
      t = [(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + (b % 10 - a % 10), v + 10, v - 10]; }
    else if (L === 3) { const a = R(13, 48), b = R(3, 9); v = a * b; q = N(a) + ' × ' + N(b); t = [Math.floor(a / 10) * 10 * b + (a % 10) * b % 10 + Math.floor(a / 10) * 10, v + 10, (a % 10) * b + Math.floor(a / 10) * b]; }
    else if (L === 4) { let a, b; do { a = R(1205, 5980); b = R(1105, 9900 - a); } while ((a % 10) + (b % 10) < 10); v = a + b; q = N(a) + ' + ' + N(b); t = [v - 10, v + 100, v + 1000]; }
    else { const a = R(21, 89), b = R(11, 29); v = a * b; q = N(a) + ' × ' + N(b); t = [a * (b % 10) + a * Math.floor(b / 10), v + 10, v - a]; }   // 46 × 12 → 46 + 92: the tens not shifted
    return prob(q, N(v), traps(N(v), t.map(N), nearN(v, N, 10)), {v});
  }};

  /* 6–8 */
  K.neg = {name: 'Negative numbers', hint: '−3 + 8 → −36 ÷ (−4)', make(L) {
    let q, v, t;
    if (L === 1) { const a = R(2, 9), b = R(2, 12); q = MINUS + a + ' + ' + b; v = b - a; t = [a + b, -(a + b), a - b]; }
    else if (L === 2) { const a = R(2, 9), b = R(a + 2, 15); q = a + ' ' + MINUS + ' ' + b; v = a - b; t = [b - a, a + b, -(a + b)]; }
    else if (L === 3) { const a = R(2, 12), b = R(2, 12); if (Math.random() < .5) { q = MINUS + a + ' ' + MINUS + ' ' + b; v = -a - b; t = [b - a, a + b, a - b]; }
      else { q = a + ' ' + MINUS + ' ' + P(-b); v = a + b; t = [a - b, -(a + b), b - a]; } }
    else if (L === 4) { const a = R(2, 9), b = R(3, 12); if (Math.random() < .5) { q = MINUS + a + ' × ' + b; } else { q = a + ' × ' + P(-b); } v = -a * b; t = [a * b, -(a + b), -a * b + 10]; }
    else { const b = R(2, 9), v0 = R(2, 12), a = b * v0; if (Math.random() < .5) { q = MINUS + a + ' ÷ ' + P(-b); v = v0; t = [-v0, a - b, -(a - b)]; } else { q = MINUS + a + ' ÷ ' + b; v = -v0; t = [v0, b - a, -v0 - 1]; } }
    return prob(q, N(v), traps(N(v), t.map(N), nearN(v)), {v});
  }};
  K.eq = {name: 'Equations', hint: 'x + 7 = 12 → 2x + 5 = 17', make(L) {
    const x = R(2, 12); let q, t;
    if (L === 1) { const a = R(3, 15); q = 'x + ' + a + ' = ' + (x + a); t = [x + 2 * a, x + a, a]; }
    else if (L === 2) { const a = R(3, 15); q = 'x ' + MINUS + ' ' + a + ' = ' + (x - a < 0 ? N(x - a) : x - a); t = [x - 2 * a, x - a, a]; }
    else if (L === 3) { const a = R(2, 9); q = a + 'x = ' + a * x; t = [a * x - a, a * a * x, a * x]; }
    else if (L === 4) { const a = R(2, 6); q = 'x/' + a + ' = ' + x; const ans4 = 'x = ' + N(x * a);   // the slip: divide again, or answer the right side
      return prob(q, ans4, traps(ans4, [x % a ? 'x = ' + N(x + a) : 'x = ' + N(x / a), 'x = ' + N(x), 'x = ' + N(x * a + a)]), {v: x * a}); }
    else { const a = R(2, 6), b = R(1, 12), c = a * x + b; q = a + 'x + ' + b + ' = ' + c; t = [Math.round((c + b) / a) === (c + b) / a ? (c + b) / a : c - b, (c / a | 0) - b, c - b]; }
    const ans = 'x = ' + N(x);
    return prob(q, ans, traps(ans, t.map(v => 'x = ' + N(v)), i => 'x = ' + N(x + [1, -1, 2, -2, 3][i % 5])), {v: x});
  }};
  K.pct = {name: 'Percent', hint: '50% of 40 → 30 is ?% of 120', make(L) {
    let p, n;
    if (L === 1) { p = pick([50, 25]); n = 4 * R(3, 25); }
    else if (L === 2) { p = 10; n = 10 * R(12, 95); }
    else if (L === 3) { p = pick([20, 75, 30]); n = 20 * R(2, 15); }
    else if (L === 4) { p = pick([15, 35, 45, 5]); n = 20 * R(2, 10); }
    else { const pp = pick([5, 10, 20, 25, 30, 40, 60, 75]), w = 20 * R(2, 10), part = w * pp / 100;
      const ans = pp + '%';
      return prob(N(part) + ' is what percent of ' + N(w) + '?', ans, traps(ans, [(w / part) % 1 ? null : (w / part) + '%', (100 - pp) + '%', (pp * 2) + '%']), {v: pp}); }
    const v = p * n / 100;
    return prob(p + '% of ' + N(n), N(v), traps(N(v), [N(n - v), N(p * n / 10), N(n / p * 10 === Math.round(n / p * 10) ? n / p * 10 : v + 10)], nearN(v, N, 5)), {v});
  }};
  K.ratio = {name: 'Ratios and rates', hint: '2 : 3, 10 boys → girls?', make(L, band, dress) {
    const c = cast(dress);
    if (L === 1) { const a = R(1, 4), b = R(a + 1, 6), k = R(2, 6), g = gcd(a, b);
      if (g > 1) return K.ratio.make(L, band, dress);
      return prob('Boys to girls is ' + a + ' : ' + b + '. There are ' + a * k + ' boys. How many girls?', N(b * k), traps(N(b * k), [N(a * k + (b - a)), N(b), N(a * k * b)]), {v: b * k}); }
    if (L === 2) { const n = R(3, 8), each = R(2, 9) * 100 / pick([1, 2, 4]) | 0, tot = n * each;
      if (each % 25) return K.ratio.make(L, band, dress);
      return prob(N(n) + ' ' + c.ts + ' cost ' + money(tot) + '. What does one ' + c.t + ' cost?', money(each), traps(money(each), [money(tot - n * 100 > 0 ? tot - n * 100 : each + 100), money(each * 2), money(tot * n)]), {v: each / 100}); }
    if (L === 3) { const h = R(2, 5), s = 5 * R(8, 14); return prob('A car goes ' + N(s * h) + ' miles in ' + h + ' hours. How fast does it go, on average?', N(s) + ' miles per hour', traps(N(s) + ' miles per hour', [N(s * h), N(s * h - h), N(s + 10)].map(x => x + ' miles per hour')), {v: s}); }
    if (L === 4) { const a = R(2, 4), b = R(a + 1, 6), k = R(2, 5);
      return prob('A recipe uses ' + a + ' cups of flour for every ' + b + ' cups of milk. How much flour goes with ' + b * k + ' cups of milk?', N(a * k) + ' cups', traps(N(a * k) + ' cups', [N(b * k - (b - a)) + ' cups', N(b * k * a) + ' cups', N(a + k) + ' cups']), {v: a * k}); }
    const a = R(1, 5), b = R(a + 1, 7), k = R(3, 9); if (gcd(a, b) > 1) return K.ratio.make(L, band, dress);
    return prob('Red to blue ' + c.ts + ' are ' + a + ' : ' + b + '. There are ' + N((a + b) * k) + ' in all. How many are red?', N(a * k), traps(N(a * k), [N(b * k), N((a + b) * k / a | 0), N(a * (a + b))]), {v: a * k});
  }};

  function FRAC68(L) {
    let n, d, q, t;
    if (L === 1) { let d1, d2, a, b; do { d1 = pick([2, 3, 4]); d2 = d1 * R(2, 3); a = R(1, d1 - 1); b = R(1, d2 - 1); } while (gcd(a, d1) > 1 || gcd(b, d2) > 1); n = a * d2 / d1 + b; d = d2; q = FR(a, d1) + ' + ' + FR(b, d2); t = [FR(a + b, d1 + d2), FR(a + b, d2)]; }
    else if (L === 2) { let d1, d2, a, b; do { [d1, d2] = shuffle([2, 3, 4, 5, 6]).slice(0, 2); a = R(1, d1 - 1); b = R(1, d2 - 1); } while (gcd(d1, d2) !== 1 || a * d2 <= b * d1 || gcd(a, d1) > 1 || gcd(b, d2) > 1);
      n = a * d2 - b * d1; d = d1 * d2; q = FR(a, d1) + ' ' + MINUS + ' ' + FR(b, d2); t = [FR(Math.abs(a - b), Math.abs(d1 - d2) || d1), FR(a - b > 0 ? a - b : b - a, d1 * d2)]; }
    else if (L === 3) { let d1, d2, a, b; do { d1 = R(2, 6); d2 = R(2, 8); a = R(1, d1 - 1); b = R(1, d2 - 1); } while (gcd(a, d1) > 1 || gcd(b, d2) > 1); n = a * b; d = d1 * d2; q = FR(a, d1) + ' × ' + FR(b, d2); t = [F(a * d2 + b * d1, d), FR(a + b, d1 + d2)]; }
    else if (L === 4) { let d1, d2, a, b; do { d1 = R(2, 6); d2 = R(2, 8); a = R(1, d1 - 1); b = R(1, d2 - 1); } while (gcd(a, d1) > 1 || gcd(b, d2) > 1); n = a * d2; d = d1 * b; q = FR(a, d1) + ' ÷ ' + FR(b, d2); t = [F(a * b, d1 * d2), F(d1 * b, a * d2)]; }
    else { let w, d1, a, d2, b; do { w = R(1, 3); d1 = pick([2, 3, 4]); a = R(1, d1 - 1); d2 = R(2, 5); b = R(1, d2 - 1); } while (gcd(a, d1) > 1 || gcd(b, d2) > 1); const top = w * d1 + a;
      if (Math.random() < .5) { n = top * d2; d = d1 * b; q = w + ' ' + FR(a, d1) + ' ÷ ' + FR(b, d2); t = [F(top * b, d1 * d2), (w * d2) % b ? null : N(w * d2 / b) + ' ' + FR(a, d1)]; }
      else { n = top * b; d = d1 * d2; q = w + ' ' + FR(a, d1) + ' × ' + FR(b, d2); t = [w + ' ' + F(a * b, d1 * d2), F(top * d2, d1 * b)]; } }
    const ans = F(n, d);
    return prob(q, ans, traps(ans, t, i => F(n + [1, -1, 2, 3, 4][i % 5] * gcd(n, d), d)), {v: [n, d]});
  }
  function DEC68(L) {
    let q, h, t;
    if (L === 1) { const a = R(101, 999), b = R(11, 99); h = a + b; q = D(a) + ' + ' + D(b); t = [D(a + b * 10), D(h + 100), D(h - 10)]; }
    else if (L === 2) { const a = R(205, 999), b = R(101, a - 50); h = a - b; q = D(a) + ' ' + MINUS + ' ' + D(b); t = [D(h + 10), D(h - 100), D(h + 1)]; }
    else if (L === 3) { const a = R(2, 9), b = R(2, 9); h = a * b; q = D(a * 10) + ' × ' + D(b * 10); t = [D(h * 10), D(h * 100), D(a * b)]; h = a * b; }   // 0.3 × 0.4 = 0.12
    else if (L === 4) { const a = R(12, 95), m = pick([10, 100]); h = a * m; q = D(a) + ' × ' + m; t = [D(a * m / 10), D(a * m * 10), D(a) + '0']; }
    else { const d = pick([2, 4, 5]), v = R(11, 99); h = v; const n = v * d; q = D(n) + ' ÷ ' + d; t = [D(v * 10), D(v / 10 | 0), D(v + 10)]; }
    const ans = D(h);
    return prob(q, ans, traps(ans, t, i => D(h + [1, -1, 10, -10, 5][i % 5])), {v: [h, 100]});
  }
  function OPS68(L) {
    let q, v, slip;
    if (L === 1) { const a = R(2, 9), b = R(2, 5); q = a + ' + ' + b + '²'; v = a + b * b; slip = a + 2 * b; }
    else if (L === 2) { const a = R(1, 5), b = R(1, 4), c = R(2, 9); q = '(' + a + ' + ' + b + ')² ' + MINUS + ' ' + c; v = (a + b) ** 2 - c; slip = a * a + b * b - c; }
    else if (L === 3) { const a = R(2, 5), b = R(2, 4), c = R(1, 9); q = a + ' × ' + b + '² + ' + c; v = a * b * b + c; slip = (a * b) ** 2 + c; }
    else if (L === 4) { const a = R(2, 6), b = R(1, 4), c = R(2, 4); q = '2³ + ' + a + ' × (' + (b + c) + ' ' + MINUS + ' ' + c + ')'; v = 8 + a * b; slip = (8 + a) * b; }
    else { const s = R(1, 3), k = pick([1, 3]); const a = R(2, 5), b = a + s * k, top = (a - b) ** 2; if (top % 3) return OPS68(L); q = '(' + a + ' ' + MINUS + ' ' + b + ')² ÷ 3'; v = top / 3; slip = -top / 3; }
    return prob(q, N(v), traps(N(v), [N(slip), N(v + 1), N(v - 1), N(v * 2)]), {v});
  }

  /* word problems — the numbers by the band and the level, the clothes by the holiday */
  K.word = {name: 'Word problems', make(L, band, dress) {
    const c = cast(dress), A = c.a, B = c.b;
    if (band === 'k2') {
      if (L === 1) { const a = R(2, 6), b = R(1, 10 - a); return prob(A + ' has ' + pl(a, c.t, c.ts) + '. ' + B + ' gives ' + A.replace(/^an /, 'the ') + ' ' + N(b) + ' more. How many ' + c.ts + ' now?', N(a + b), traps(N(a + b), [N(a - b > 0 ? a - b : a + b + 1), N(a + b + 1), N(a + b - 1)]), {v: a + b}); }
      if (L === 2) { const a = R(11, 18), b = R(3, 9); return prob(A + ' has ' + pl(a, c.t, c.ts) + ' and gives away ' + N(b) + '. How many are left?', N(a - b), traps(N(a - b), [N(a + b), N(a - b + 1), N(a - b - 1)]), {v: a - b}); }
      if (L === 3) { const a = R(9, 19), b = R(3, a - 3); return prob(A + ' has ' + pl(a, c.t, c.ts) + '. ' + B + ' has ' + N(b) + '. How many more does ' + A.replace(/^An /, 'the ') + ' have?', N(a - b), traps(N(a - b), [N(a + b), N(a), N(a - b + 1)]), {v: a - b}); }
      if (L === 4) { const a = R(12, 45), b = R(11, 50); return prob('There are ' + pl(a, c.t, c.ts) + ' in one ' + c.x + ' and ' + N(b) + ' in another. How many in all?', N(a + b), traps(N(a + b), [N(Math.abs(a - b)), N(a + b + 10), N(a + b - 1)]), {v: a + b}); }
      const a = R(10, 18), b = R(3, 8), d = R(2, 9), v = a - b + d;
      return prob(A + ' had ' + pl(a, c.t, c.ts) + ', gave away ' + N(b) + ', then got ' + N(d) + ' more. How many now?', N(v), traps(N(v), [N(a - b), N(a + b + d), N(a - b - d)]), {v});
    }
    if (band === '35') {
      if (L === 1) { const n = R(3, 9), e = R(3, 9); return prob('A ' + c.x + ' holds ' + pl(e, c.t, c.ts) + '. How many ' + c.ts + ' are in ' + pl(n, c.x, c.xs) + '?', N(n * e), traps(N(n * e), [N(n + e), N(n * e + e), N(n * e - n)]), {v: n * e}); }
      if (L === 2) { const p = R(3, 8), e = R(3, 9), n = p * e; return prob(N(n) + ' ' + c.ts + ' are shared equally by ' + p + ' friends. How many does each friend get?', N(e), traps(N(e), [N(n - p), N(e + 1), N(n * p)]), {v: e}); }
      if (L === 3) { let n, k; do { k = R(3, 6); n = R(17, 45); } while (n % k === 0); const v = Math.ceil(n / k);
        return prob(N(n) + ' ' + c.ts + ' go into ' + c.xs + ' of ' + k + '. How many ' + c.xs + ' are needed for all of them?', N(v), traps(N(v), [N(v - 1), N(v - 1) + ' remainder ' + (n % k), N(n - k)]), {v}); }
      if (L === 4) { const p = R(3, 6), e = R(4, 12), g = R(2, p * e - 2), v = p * e - g;
        return prob(A + ' buys ' + p + ' ' + c.xs + ' of ' + N(e) + ' ' + c.ts + ' and gives away ' + N(g) + '. How many are left?', N(v), traps(N(v), [N(p * e), N(p + e - g), N(p * e + g)]), {v}); }
      const pa = R(5, 9), pc = R(2, pa - 1), na = R(2, 4), nc = R(2, 5), v = pa * na + pc * nc;
      return prob('Tickets to ' + c.s.event + ' cost $' + pa + ' for adults and $' + pc + ' for kids. What do ' + na + ' adults and ' + nc + ' kids pay?', '$' + v, traps('$' + v, ['$' + (pa + pc) * (na + nc), '$' + (pa * na), '$' + (pa + pc + na + nc)]), {v});
    }
    /* 6–8 */
    if (L === 1) { const p = 10 * R(2, 9), off = pick([10, 20, 25, 50]), v = p * (100 - off) / 100; if (v % 1) return K.word.make(L, band, dress);
      return prob('A ' + c.t + ' costs $' + p + '. It is ' + off + '% off. What does it cost now?', money(v * 100), traps(money(v * 100), [money(p * off), money(p * 100 - off * 100), money((p + p * off / 100) * 100)]), {v}); }
    if (L === 2) { const n = pick([4, 6, 8, 12]), each = 25 * R(3, 12), tot = n * each; return prob('A pack of ' + n + ' ' + c.ts + ' costs ' + money(tot) + '. What does one cost?', money(each), traps(money(each), [money(tot - n * 100 > 0 ? tot - n * 100 : each + 50), money(each * 2), money(Math.round(tot / (n + 1)))]), {v: each / 100}); }
    if (L === 3) { const b = 10 * R(2, 9), tip = pick([10, 15, 20]), v = b * (100 + tip) / 100; if (v % 1) return K.word.make(L, band, dress);
      return prob('Dinner for ' + c.s.event.replace(/^the /, 'the ') + ' costs $' + b + '. They add a ' + tip + '% tip. What is the total?', money(v * 100), traps(money(v * 100), [money(b * tip / 100 * 100), money((b + tip) * 100), money(b * 100)]), {v}); }
    if (L === 4) { const s = 10 * R(4, 7), t2 = pick([1.5, 2.5, 3.5]), v = s * t2;
      return prob('A bus drives at ' + s + ' miles per hour for ' + t2 + ' hours. How far does it go?', N(v) + ' miles', traps(N(v) + ' miles', [N(s * Math.floor(t2)) + ' miles', N(s + t2 * 10 | 0) + ' miles', N(s * (t2 + 1)) + ' miles']), {v}); }
    const join = 5 * R(2, 8), m = 5 * R(2, 6), k = R(3, 9), paid = join + m * k;
    return prob('A club costs $' + join + ' to join and $' + m + ' a month. ' + A + ' paid $' + paid + ' in all. For how many months?', N(k), traps(N(k), [N(paid / m | 0), N(k + 1), N((paid + join) / m | 0)]), {v: k});
  }};

  /* ── 9–12 (v1.1, 03.12.2026; the author: «Да, собирай» on eight kinds, five on a new board) ──
     Algebra I first (Common Core high school 🔶): equations, exponents, functions, lines, word problems; then quadratics, systems,
     geometry and chance. Every kind keeps a second road of its own, p.re(): the answer is put back into the question
     (x into both sides, both roots into the square, the pair into both equations) or the question's own text is worked out again. */
  const SUP = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻'};
  const sup = n => String(n).split('').map(c => SUP[c]).join('');
  /* a text expression as JavaScript: the true minus, ×, ÷, ·, powers in superscript, √ and ∛ of a number */
  const UNSUP = Object.fromEntries(Object.entries(SUP).map(([k, v]) => [v, k]));
  function evalQ(s) {
    s = String(s).replace(/−/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/,/g, '')
      .replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/∛(\d+)/g, 'Math.cbrt($1)')
      .replace(/([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, m => '**(' + m.split('').map(c => UNSUP[c]).join('') + ')');
    if (!/^[\d\s+\-*/().a-zA-Z]+$/.test(s) || /[a-zA-Z]/.test(s.replace(/Math\.(sqrt|cbrt)/g, ''))) return NaN;
    s = s.replace(/(\d|\))\s*\(/g, '$1*(');   // 3(x + 2) · (x − 3)(x + 5): the bracket multiplies
    try { return Function('"use strict";return (' + s + ')')(); } catch (e) { return NaN; }
  }
  /* a rule with x as text: 2x + 3 · x² − 1 · 3(x + 2); at = its value at x */
  const atX = (rule, x, y) => evalQ(String(rule).replace(/(\d|\))([xy])/g, '$1*$2').replace(/([xy])\(/g, '$1*(').replace(/x/g, '(' + x + ')').replace(/y/g, '(' + y + ')'));
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  /* ax + b as text: 3x − 5 · x + 2 · −x */
  function lin(a, b, v = 'x') {
    const head = a === 1 ? v : a === -1 ? MINUS + v : N(a) + v;
    return b ? head + (b < 0 ? ' ' + MINUS + ' ' : ' + ') + N(Math.abs(b)) : head;
  }
  const xs = x => 'x = ' + N(x);

  K.lin = {name: 'Linear equations', hint: '3x − 5 = 16 → 2(x + 3) = 5x − 9', make(L) {
    let x, q, left, right, t;
    for (;;) {
      x = R(-6, 12); if (!x) continue;
      if (L === 1) { const a = R(2, 6), b = pick([-1, 1]) * R(2, 12); left = lin(a, b); right = N(a * x + b); t = [(a * x + b + b) / a, a * x + 2 * b, (a * x + b) / a]; }
      else if (L === 2) { const a = R(3, 6), b = R(2, 9); left = N(a) + 'x + ' + N(b) + ' ' + MINUS + ' x'; right = N((a - 1) * x + b); t = [((a - 1) * x) / a, (a - 1) * x + 2 * b, x + 1]; }
      else if (L === 3) { const a = R(2, 5), b = pick([-1, 1]) * R(1, 7); left = N(a) + '(' + lin(1, b) + ')'; right = N(a * (x + b)); t = [(a * (x + b)) / a - 2 * b, a * (x + b) - b, x * a]; }
      else if (L === 4) { const a = R(3, 8), c = R(1, a - 1), b = pick([-1, 1]) * R(1, 12); const d = (a - c) * x + b; left = lin(a, b); right = lin(c, d); if (!d) continue; t = [(d - b) / (a + c), (d + b) / (a - c), -x]; }
      else { const a = R(2, 4), b = pick([-1, 1]) * R(1, 5), c = R(a + 1, 7); const d = a * (x + b) - c * x; left = N(a) + '(' + lin(1, b) + ')'; right = lin(c, d); if (!d) continue; t = [-x, (d - a * b) / (a + c), (d - b) / (a - c)]; }
      if (left && right) break;
    }
    q = left + ' = ' + right;
    const ans = xs(x);
    return prob(q, ans, traps(ans, t.filter(v => Number.isInteger(v)).map(xs), i => xs(x + [1, -1, 2, -2, 3][i % 5])),
      {v: x, re: () => { const [l, r] = q.split(' = '); return close(atX(l, x), atX(r, x)); }});
  }};

  K.pow = {name: 'Exponents and roots', hint: '3⁴ → 2⁻³ · 4²', make(L) {
    let q, v, t;
    if (L === 1) { const a = R(2, 5), n = a === 2 ? R(3, 6) : a === 5 ? 3 : R(2, 4); q = N(a) + sup(n); v = a ** n; t = [a * n, n ** a, a ** (n - 1)]; }
    else if (L === 2) { const r = pick([R(6, 15), R(6, 15), 20, 25]); if (Math.random() < .3) { const c = R(2, 6); q = '∛' + c ** 3; v = c; t = [c ** 3 / 3 | 0, c * c, c + 1]; }
      else { q = '√' + r * r; v = r; t = [r * r / 2, r * r - r, r + 1]; } }
    else if (L === 3) { const a = R(2, 9); if (Math.random() < .4) { q = N(a) + sup(0); v = 1; t = [0, a, 10]; }
      else { const b = R(2, 5), n = b === 2 ? R(2, 4) : 2; q = N(b) + sup(-n); const ans3 = '1/' + b ** n; return prob(q, ans3, traps(ans3, [N(-(b ** n)), N(-b * n), '1/' + b * n].filter(x => x !== ans3), i => '1/' + (b ** n + [1, -1, 2, 3][i % 4])), {v: [1, b ** n], re: () => close(evalQ(q), 1 / b ** n)}); } }
    else if (L === 4) { const b = pick([2, 3]), m = R(2, 3), n = b === 2 ? R(2, 3) : 1; if (Math.random() < .5) { q = N(b) + sup(m) + ' · ' + N(b) + sup(n); v = b ** (m + n); t = [b ** (m * n), (b * b) ** (m + n), b * (m + n)]; }
      else { q = '(' + N(b) + sup(m) + ')' + sup(n + 1); v = b ** (m * (n + 1)); t = [b ** (m + n + 1), b * m * (n + 1), (b ** m) * (n + 1)]; } }
    else { const b = 2, k = R(1, 3), m = R(2, 4), w = 2 * k + m; q = N(b) + sup(-m) + ' · ' + N(2 * b) + sup(k + m); v = 2 ** (-m + 2 * (k + m)); void w; t = [2 ** (m + 2 * (k + m)), 4 ** (k), -(2 ** (k + m))]; }
    return prob(q, N(v), traps(N(v), t.filter(x => Number.isInteger(x) && x !== v).map(N), nearN(v)), {v, re: () => close(evalQ(q), v)});
  }};

  K.fn = {name: 'Functions', hint: 'f(x) = 2x + 3, f(4)? → f(g(5))?', make(L) {
    let rule, at, q, v, t;
    if (L === 1) { const a = R(2, 6), b = R(1, 9); rule = lin(a, b); at = R(2, 9); v = a * at + b; t = [a + at + b, a * (at + b), v - b]; }
    else if (L === 2) { const a = R(2, 5), b = -R(1, 9); rule = lin(a, b); at = -R(1, 6); v = a * at + b; t = [-(a * at) + b, a * at - b, -v]; }
    else if (L === 3) { const c = pick([-1, 1]) * R(1, 9); rule = 'x² ' + (c < 0 ? MINUS + ' ' : '+ ') + Math.abs(c); at = pick([-1, 1]) * R(2, 6); v = at * at + c; t = [2 * at + c, -(at * at) + c, at + c]; }
    else if (L === 4) { const a = R(2, 6), b = pick([-1, 1]) * R(1, 9), x = R(2, 9), y = a * x + b; rule = lin(a, b);
      q = 'f(x) = ' + rule + '. For what x is f(x) = ' + N(y) + '?'; const ans4 = xs(x);
      return prob(q, ans4, traps(ans4, [xs(a * y + b), (y + b) % a ? null : xs((y + b) / a), xs(y)].filter(Boolean), i => xs(x + [1, -1, 2, -2][i % 4])), {v: x, re: () => close(atX(rule, x), y)}); }
    else { const k = R(1, 5), at5 = R(k + 1, k + 6), g = lin(1, -k); q = 'f(x) = x², g(x) = ' + g + '. What is f(g(' + at5 + '))?'; v = (at5 - k) ** 2;
      return prob(q, N(v), traps(N(v), [N(at5 * at5 - k), N(at5 - k), N(2 * (at5 - k))], nearN(v)), {v, re: () => close(atX('x²', atX(g, at5)), v)}); }
    q = 'f(x) = ' + rule + '. What is f(' + N(at) + ')?';
    return prob(q, N(v), traps(N(v), t.map(N), nearN(v)), {v, re: () => close(atX(rule, at), v)});
  }};

  K.slope = {name: 'Lines and slope', hint: 'slope of y = 4x − 1 → through (1, 2) and (4, 11)', make(L) {
    const pt = (x, y) => '(' + N(x) + ', ' + N(y) + ')';
    if (L === 1) { const m = pick([-1, 1]) * R(2, 9), b = pick([-1, 1]) * R(1, 9); const q = 'What is the slope of y = ' + lin(m, b) + '?';
      return prob(q, N(m), traps(N(m), [N(b), N(-m), '1/' + Math.abs(m)], nearN(m)), {v: m, re: () => close((atX(lin(m, b), 5) - atX(lin(m, b), 1)) / 4, m)}); }
    if (L === 2) { const m = pick([-1, 1]) * R(2, 9), b = pick([-1, 1]) * R(1, 12); const q = 'Where does y = ' + lin(m, b) + ' cross the y-axis?';
      const ans = 'y = ' + N(b); return prob(q, ans, traps(ans, ['y = ' + N(m), 'y = ' + N(-b), 'y = ' + N(m + b)], i => 'y = ' + N(b + [1, -1, 2][i % 3])), {v: b, re: () => close(atX(lin(m, b), 0), b)}); }
    let x1, y1, x2, y2, num, den;
    do { x1 = R(-3, 5); y1 = R(-4, 9); den = R(1, 6); num = pick([-1, 1]) * R(1, 12); x2 = x1 + den; y2 = y1 + num; }
    while ((L === 3 && num % den) || (L === 4 && (!(num % den) || gcd(num, den) > 1 || den > 4)) || (L === 5 && num % den));
    if (L < 5) { const ans = F(num, den), q = 'What is the slope of the line through ' + pt(x1, y1) + ' and ' + pt(x2, y2) + '?';
      return prob(q, ans, traps(ans, [F(den, num), F(-num, den), F(num, x1 + x2 || 1), F(y1 + y2, x1 + x2 || 1)].filter(x => x !== ans)), {v: [num, den], re: () => close((y2 - y1) / (x2 - x1), num / den)}); }
    const m = num / den, b = y1 - m * x1; const q = 'A line has slope ' + N(m) + ' and goes through ' + pt(x1, y1) + '. Where does it cross the y-axis?';
    const ans = 'y = ' + N(b);
    return prob(q, ans, traps(ans, ['y = ' + N(y1), 'y = ' + N(y1 + m * x1), 'y = ' + N(-b)], i => 'y = ' + N(b + [1, -1, 2, -2][i % 4])), {v: b, re: () => close(m * x1 + b, y1)});
  }};

  K.quad = {name: 'Quadratics', hint: 'x² = 49 → x² − 5x + 6 = 0', make(L) {
    let r1, r2, q;
    const two = (a, b) => 'x = ' + N(Math.max(a, b)) + ' or ' + N(Math.min(a, b));
    if (L <= 2) { const r = R(2, 12); r1 = r; r2 = -r; q = L === 1 ? 'x² = ' + N(r * r) : 'x² ' + MINUS + ' ' + N(r * r) + ' = 0';
      const ans = two(r1, r2);
      return prob(q, ans, traps(ans, [xs(r), two(r * r, -(r * r)), xs(r * r)], i => two(r + i + 1, -(r + i + 1))),
        {v: r, re: () => [r1, r2].every(x => L === 1 ? close(atX('x²', x), evalQ(q.split(' = ')[1])) : close(atX(q.split(' = ')[0], x), 0))}); }
    do { r1 = pick([-1, 1]) * R(1, 9); r2 = pick([-1, 1]) * R(1, 9); } while (r1 === r2 || r1 === -r2 || (L === 4 && (r1 > 0 || r2 > 0)) || (L === 5 && r1 * r2 > 0));
    const s = -(r1 + r2), p = r1 * r2;   /* x² + sx + p */
    const term = (k, v) => k ? (k < 0 ? ' ' + MINUS + ' ' : ' + ') + (Math.abs(k) === 1 && v ? '' : N(Math.abs(k))) + v : '';
    if (L === 3) q = '(' + lin(1, -r1) + ')(' + lin(1, -r2) + ') = 0';
    else q = 'x²' + term(s, 'x') + term(p, '') + ' = 0';
    const ans = two(r1, r2);
    return prob(q, ans, traps(ans, [two(-r1, -r2), two(r1, -r2), two(-r1, r2)].filter(x => x !== ans), i => two(r1 + i + 1, r2)),
      {v: r1, re: () => [r1, r2].every(r => close(atX(q.split(' = ')[0], r), 0))});
  }};

  K.sys = {name: 'Systems of equations', hint: 'x + y = 10, x − y = 4 → 2x + 3y = 13, 3x − y = 3', make(L) {
    let x, y, e1, e2;
    const eq = (a, b, c) => lin(a, 0) + (b < 0 ? ' ' + MINUS + ' ' : ' + ') + (Math.abs(b) === 1 ? '' : N(Math.abs(b))) + 'y = ' + N(c);
    const co = [[[1, 1], [1, -1]], [[2, 1], [1, -1]], [[3, 2], [1, 2]], [[2, 3], [3, -1]], [[3, -2], [2, 5]]][L - 1];
    do { x = R(1, 9); y = R(1, 9); } while (x === y || (L === 1 && x < y));
    const [[a, b], [c, d]] = co;
    if (L === 2) { e1 = 'y = ' + N(R(2, 4)) + 'x'; const k = +e1.slice(4, -1); y = k * x; e2 = 'x + y = ' + N(x + y);
      const ans2 = 'x = ' + N(x) + ', y = ' + N(y);
      return prob(e1 + ' and ' + e2 + '. Find x and y.', ans2, traps(ans2, ['x = ' + N(y) + ', y = ' + N(x), 'x = ' + N(x + 1) + ', y = ' + N(y - 1), 'x = ' + N(x) + ', y = ' + N(x + y)]),
        {v: x, re: () => [e1, e2].every(e => { const [l, r] = e.split(' = '); return close(atX(l, x, y), atX(r, x, y)); })}); }
    e1 = eq(a, b, a * x + b * y); e2 = eq(c, d, c * x + d * y);
    const ans = 'x = ' + N(x) + ', y = ' + N(y);
    return prob(e1 + ' and ' + e2 + '. Find x and y.', ans, traps(ans, ['x = ' + N(y) + ', y = ' + N(x), 'x = ' + N(x + 1) + ', y = ' + N(y - 1), 'x = ' + N(x - 1) + ', y = ' + N(y + 1)]),
      {v: x, re: () => [e1, e2].every(e => { const [l, r] = e.split(' = '); return close(atX(l, x, y), evalQ(r)); })});
  }};

  K.geo = {name: 'Geometry and probability', hint: 'angles of a triangle → two dice, two sixes', make(L) {
    if (L === 1) { const a = 5 * R(6, 14), b = 5 * R(6, 30 - a / 5), c = 180 - a - b; if (c < 15) return K.geo.make(L);
      return prob('Two angles of a triangle are ' + a + '° and ' + b + '°. What is the third angle?', c + '°', traps(c + '°', [(360 - a - b) + '°', (a + b) + '°', (90 - a > 0 ? 90 - a : c + 10) + '°']), {v: c, re: () => a + b + c === 180}); }
    if (L === 2) { const [p, r, h] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]);
      return prob('A right triangle has legs ' + p + ' and ' + r + '. How long is the longest side?', N(h), traps(N(h), [N(p + r), N(p * p + r * r), N(h + 1)]), {v: h, re: () => p * p + r * r === h * h}); }
    if (L === 3) { const rr = R(2, 9); if (Math.random() < .5) return prob('A circle has radius ' + rr + '. What is its area? Answer with π.', N(rr * rr) + 'π', traps(N(rr * rr) + 'π', [N(2 * rr) + 'π', N(rr * rr * 2) + 'π', N(rr) + 'π']), {v: rr * rr, re: () => close(Math.PI * rr * rr / Math.PI, rr * rr)});
      return prob('A circle has radius ' + rr + '. What is its circumference? Answer with π.', N(2 * rr) + 'π', traps(N(2 * rr) + 'π', [N(rr * rr) + 'π', N(rr) + 'π', N(4 * rr) + 'π']), {v: 2 * rr, re: () => close(2 * Math.PI * rr / Math.PI, 2 * rr)}); }
    if (L === 4) { const red = R(2, 7), blue = R(2, 9), all = red + blue; if (Math.random() < .5) {
        const c = cast(); return prob('A bag has ' + red + ' red and ' + blue + ' blue ' + c.ts + '. You pick one without looking. What is the chance it is red?', F(red, all),
          traps(F(red, all), [F(red, blue), F(blue, all), F(1, red)].filter(x => x !== F(red, all))), {v: [red, all], re: () => close(red / (red + blue), red / all)}); }
      const n = R(2, 4); return prob('A coin is flipped ' + n + ' times. What is the chance of ' + (n === 2 ? 'two' : n === 3 ? 'three' : 'four') + ' heads in a row?', '1/' + 2 ** n,
        traps('1/' + 2 ** n, ['1/' + 2 * n, '1/' + n, '1/2', '1/' + (n + 1), '1/' + 2 ** (n + 1)]), {v: [1, 2 ** n], re: () => { let k = 0; for (let m = 0; m < 2 ** n; m++) if (m === 2 ** n - 1) k++; return close(k / 2 ** n, 1 / 2 ** n); }}); }
    const s = R(2, 12), ways = 6 - Math.abs(7 - s), ans = F(ways, 36);
    return prob('Two dice are rolled. What is the chance the sum is ' + s + '?', ans, traps(ans, [F(1, s), F(ways, 12), '1/36', F(s, 36)].filter(x => x !== ans && x !== '1')),
      {v: [ways, 36], re: () => { let k = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) k++; return close(k / 36, ways / 36); }});
  }};

  /* word problems for 9–12: a formula behind each one; the clothes by the holiday as for the younger bands */
  const usd = c => '$' + (c / 100).toLocaleString('en-US', {minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2});   // cents → $1,102.50
  const an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  function WORD912(L, dress) {
    const c = cast(dress), A = c.a, money = usd;
    if (L === 1) { const p = 20 * R(2, 9), off = pick([15, 20, 30, 35, 40]), v = p * (100 - off) / 100; if (v % 1) return WORD912(L, dress);
      return prob(an(c.t).replace(/^a/, 'A') + ' costs $' + p + '. It is ' + off + '% off. What does it cost now?', money(v * 100), traps(money(v * 100), [money(p * off), money((p - off) * 100), money(p * 100 + p * off)]), {v, re: () => close(p - p * off / 100, v)}); }
    if (L === 2) { const base = R(2, 6), per = R(2, 4), mi = R(4, 15), tot = base + per * mi;
      return prob('A taxi costs $' + base + ' plus $' + per + ' a mile. The ride cost $' + tot + '. How many miles was it?', N(mi), traps(N(mi), [N(tot / per | 0), N((tot + base) / per | 0), N(mi + 1)]), {v: mi, re: () => base + per * mi === tot}); }
    if (L === 3) { const small = R(8, 40), diff = R(2, 14), sum = 2 * small + diff;
      return prob('Two numbers add up to ' + sum + '. One is ' + diff + ' more than the other. What is the bigger one?', N(small + diff), traps(N(small + diff), [N(small), N(sum / 2 | 0), N(sum - diff)]), {v: small + diff, re: () => (small + diff) + small === sum}); }
    if (L === 4) { const [from, up] = pick([[40, 25], [80, 25], [50, 20], [20, 50], [60, 50], [25, 20], [200, 15]]), to = from * (100 + up) / 100;
      return prob('The price of ' + an(c.t) + ' went from $' + from + ' to $' + to + '. By what percent did it go up?', up + '%', traps(up + '%', [Math.round((to - from) / to * 100) + '%', (to - from) + '%', (up * 2) + '%']), {v: up, re: () => close((to - from) / from * 100, up)}); }
    const P = pick([1000, 2000, 500, 5000]), r = pick([5, 10, 4, 20]), cents = P * (100 + r) * (100 + r) / 100;
    return prob(A + ' saves $' + N(P) + ' at ' + r + '% a year, added once a year. How much is there after 2 years?', money(cents), traps(money(cents), [money(P * 100 + 2 * P * r), money(P * 100 + P * r), money(cents + P * r)]),
      {v: cents / 100, re: () => close(P * (1 + r / 100) ** 2, cents / 100)});
  }
  /* the second road for 9–12: only the question's text and the answer's text, nothing from the making.
     The answer is put back into the question, or the question is worked out again; true when they agree. */
  function again(q, a) {
    const val = t => { t = String(t).replace(/−/g, '-').replace(/[$,%°π]/g, '').trim();
      let m = t.match(/^(-?)(\d+) (\d+)\/(\d+)$/); if (m) return (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]);
      m = t.match(/^(-?\d+)\/(\d+)$/); if (m) return m[1] / m[2]; return t === '' ? NaN : +t; };
    const xa = a.match(/^x = (−?\d+)(?: or (−?\d+))?(?:, y = (−?\d+))?$/), A = val(a.replace(/^[xy] = /, ''));
    let m;
    if ((m = q.match(/^(.+?) and (.+?)\. Find x and y\.$/)) && xa && xa[3] != null) {
      const x = val(xa[1]), y = val(xa[3]);
      return [m[1], m[2]].every(e => { const [l, r] = e.split(' = '); return close(atX(l, x, y), atX(r, x, y)); });
    }
    if (xa && /^[^.?]+ = [^.?]+$/.test(q)) {                                   // an equation: every root makes both sides equal
      const [l, r] = q.split(' = '), roots = [xa[1], xa[2]].filter(v => v != null).map(val);
      return (!/x²/.test(q) || roots.length === 2) && roots.every(x => close(atX(l, x), atX(r, x)));
    }
    if ((m = q.match(/^f\(x\) = (.+)\. What is f\((−?\d+)\)\?$/))) return close(atX(m[1], val(m[2])), A);
    if ((m = q.match(/^f\(x\) = (.+)\. For what x is f\(x\) = (−?\d+)\?$/))) return close(atX(m[1], A), val(m[2]));
    if ((m = q.match(/^f\(x\) = x², g\(x\) = (.+)\. What is f\(g\((\d+)\)\)\?$/))) return close(atX(m[1], val(m[2])) ** 2, A);
    if ((m = q.match(/^What is the slope of y = (.+)\?$/))) return close(atX(m[1], 1) - atX(m[1], 0), A);
    if ((m = q.match(/^Where does y = (.+) cross the y-axis\?$/))) return close(atX(m[1], 0), A);
    const pts = [...q.matchAll(/\((−?\d+), (−?\d+)\)/g)].map(p => [val(p[1]), val(p[2])]);
    if (/^What is the slope of the line through/.test(q) && pts.length === 2) return close((pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]), A);
    if ((m = q.match(/^A line has slope (−?\d+) and goes through/)) && pts.length === 1) return close(pts[0][1] - val(m[1]) * pts[0][0], A);
    if ((m = q.match(/^Two angles of a triangle are (\d+)° and (\d+)°/))) return close(180 - m[1] - m[2], A);
    if ((m = q.match(/^A right triangle has legs (\d+) and (\d+)\./))) return close(Math.hypot(+m[1], +m[2]), A);
    if ((m = q.match(/^A circle has radius (\d+)\. What is its (area|circumference)\?/))) return /π$/.test(a) && close(m[2] === 'area' ? m[1] * m[1] : 2 * m[1], A);
    if ((m = q.match(/^A bag has (\d+) red and (\d+) blue/))) return close(m[1] / (+m[1] + +m[2]), A);
    if ((m = q.match(/^A coin is flipped (\d+) times/))) { let k = 0; for (let o = 0; o < 2 ** m[1]; o++) if (o === 2 ** m[1] - 1) k++; return close(k / 2 ** m[1], A); }
    if ((m = q.match(/^Two dice are rolled\. What is the chance the sum is (\d+)\?$/))) { let k = 0; for (let d1 = 1; d1 <= 6; d1++) for (let d2 = 1; d2 <= 6; d2++) if (d1 + d2 === +m[1]) k++; return close(k / 36, A); }
    if ((m = q.match(/costs \$(\d+)\. It is (\d+)% off/))) return close(m[1] * (100 - m[2]) / 100, A);
    if ((m = q.match(/costs \$(\d+) plus \$(\d+) a mile\. The ride cost \$(\d+)/))) return close(+m[1] + m[2] * A, +m[3]);
    if ((m = q.match(/^Two numbers add up to (\d+)\. One is (\d+) more/))) return close(A + (A - m[2]), +m[1]);
    if ((m = q.match(/went from \$(\d+) to \$(\d+)\. By what percent/))) return close((m[2] - m[1]) / m[1] * 100, A);
    if ((m = q.match(/saves \$([\d,]+) at (\d+)% a year, added once a year\. How much is there after (\d+) years/))) return close(val(m[1]) * (1 + m[2] / 100) ** m[3], A);
    if (!/[a-z]/.test(q)) return close(evalQ(q), A);                                 // 3⁴ · √144 · 2⁻³ · (2²)³
    return false;                                                                     // a question the road does not know is no question for a board
  }
  const WORD = K.word.make;
  K.word.make = (L, band, dress) => band === '912' ? WORD912(L, dress) : WORD(L, band, dress);

  /* ── v1.2: narrow skills inside a kind. A skill keeps one kind of step; its level 1 → 5 only grows the numbers ── */
  /* the slips a child makes column by column: adding without carrying, taking the smaller digit from the bigger */
  function digits(a, b, f) { let out = 0, p = 1; a = Math.abs(a); b = Math.abs(b); while (a || b) { out += f(a % 10, b % 10) * p; a = Math.floor(a / 10); b = Math.floor(b / 10); p *= 10; } return out; }
  const noCarry = (a, b) => digits(a, b, (x, y) => (x + y) % 10), smallFromBig = (a, b) => digits(a, b, (x, y) => Math.abs(x - y));
  const t10 = h => Math.floor(h / 10) % 10, h1 = h => h % 10;   // the tenths and the hundredths digit of a number kept in hundredths
  /* add and take away decimals: tenths without carrying → tenths with carrying → hundredths → different lengths → tens and whole numbers */
  let subNext = false;   // add and take away by turns: a set of 8 gets 4 and 4, not 7 take-aways by chance
  function ADDSUB(L) {
    const sub = subNext; subNext = !subNext;
    let a, b;                                                       // in hundredths: 230 = 2.3
    if (L === 1) do { a = 10 * R(11, 89); b = 10 * R(11, 59); } while (!t10(a) || !t10(b) || (sub ? t10(a) <= t10(b) || a - b < 100 : t10(a) + t10(b) >= 10 || a + b >= 1000));
    else if (L === 2) do { a = 10 * R(11, 89); b = 10 * R(11, 69); } while (!t10(a) || !t10(b) || (sub ? t10(a) >= t10(b) || a - b < 100 : t10(a) + t10(b) <= 10));
    else if (L === 3) do { a = R(111, 989); b = R(111, 689); } while (!h1(a) || !h1(b) || !t10(a) || !t10(b) || (sub && a - b < 50));
    else if (L === 4) {                                             // 3.25 + 1.5 · 6.4 − 2.75: the digits line up on the point, not on the right
      if (sub) do { a = 10 * R(31, 99); b = R(111, a - 30); } while (!t10(a) || !h1(b));
      else { do { a = R(111, 899); b = 10 * R(11, 59); } while (!h1(a) || !t10(b)); if (Math.random() < .5) [a, b] = [b, a]; }
    } else {                                                        // 12.6 + 7.85 · 20 − 4.37
      if (sub) { a = 100 * R(5, 20); do { b = R(111, a - 60); } while (!h1(b)); }
      else { do { a = 10 * R(101, 299); b = R(111, 989); } while (!t10(a) || !h1(b)); if (Math.random() < .5) [a, b] = [b, a]; }
    }
    const h = sub ? a - b : a + b, t = [];
    if (L === 4 || L === 5 && !sub) { const [tn, hn] = a % 10 ? [b, a] : [a, b]; t.push(D(hn + tn / 10), D(hn / 10 + tn)); }   // lined up on the right
    if (L === 5 && sub) t.push(D(a - Math.floor(b / 100) * 100 + b % 100));                                                    // 20 − 4.37 → 16.37
    t.push(sub ? D(smallFromBig(a, b)) : D(noCarry(a, b)), D(h + 10), D(h - 10), D(h + 100));
    const ans = D(h);
    return prob(D(a) + (sub ? ' ' + MINUS + ' ' : ' + ') + D(b), ans, traps(ans, t, i => D(h + [1, -1, 10, -10, 100][i % 5])), {v: [h, 100]});
  }
  /* multiply and divide decimals: × a whole number → × and ÷ 10, 100 → tenths × tenths → ÷ a whole number → ÷ a decimal */
  function MULDIV(L) {
    let q, h, t;
    if (L === 1) { const a = R(2, 9), m = R(2, 9); h = a * m * 10; q = D(a * 10) + ' × ' + m; t = [D(a * m), D(a * m * 100), D((a + m) * 10)]; }
    else if (L === 2) { const op = pick(['×10', '×100', '÷10']);
      if (op === '÷10') { const a = R(12, 95); if (!(a % 10)) return MULDIV(L); h = a; q = D(a * 10) + ' ÷ 10'; t = [D(a * 100), D(a / 10 | 0), D(a * 10)]; }
      else { const a = R(12, 95), m = op === '×10' ? 10 : 100; if (!(a % 10)) return MULDIV(L); h = a * m; q = D(a) + ' × ' + m; t = [D(a * m / 10), D(a * m * 10), D(a) + '0']; } }
    else if (L === 3) { const a = R(2, 9), b = R(2, 9); h = a * b; q = D(a * 10) + ' × ' + D(b * 10); t = [D(h * 10), D(h * 100), D((a + b) * 10)]; }   // 0.3 × 0.4 = 0.12
    else if (L === 4) { const d = pick([2, 3, 4, 5, 6]), v = R(11, 99); if (!(v % 10)) return MULDIV(L); h = v; q = D(v * d) + ' ÷ ' + d; t = [D(v * 10), D(v + 100), D(v + 10)]; }
    else { const d = R(2, 9), k = R(2, 12); h = k * 100; q = D(d * k * 10) + ' ÷ ' + D(d * 10); t = [D(k * 10), D(k * 1000), D((k + 1) * 100)]; }   // 4.5 ÷ 0.5 = 9
    const ans = D(h);
    return prob(q, ans, traps(ans, t, i => D(h + [1, -1, 10, -10, 100][i % 5])), {v: [h, 100]});
  }
  /* the price for one: whole dollars → bigger totals → quarters → any cents → many things, any cents */
  function UNIT(L, dress) {
    const c = cast(dress);
    const [n, each] = L === 1 ? [R(2, 5), 100 * R(2, 9)] : L === 2 ? [R(6, 12), 100 * R(2, 9)] : L === 3 ? [R(2, 8), 25 * R(5, 19)] : L === 4 ? [R(3, 9), 5 * R(23, 79)] : [R(12, 24), 5 * R(15, 59)];
    if ((L >= 3 && !(each % 100)) || (L === 4 && !(each % 25))) return UNIT(L, dress);
    const tot = n * each, ans = money(each);
    return prob(N(n) + ' ' + c.ts + ' cost ' + money(tot) + '. What does one ' + c.t + ' cost?', ans,
      traps(ans, [money(tot - n * 100 > 0 ? tot - n * 100 : each + 100), money(each * 2), money(Math.round(tot / (n + 1) / 5) * 5), money(each + 10)], i => money(each + [5, -5, 10, -10, 25][i % 5])), {v: each / 100, skill: 'unit'});
  }
  /* part to part and part to whole */
  function PARTS(L, dress) {
    const c = cast(dress);
    if (L <= 2) { const a = R(1, 4), b = R(a + 1, 6), k = L === 1 ? R(2, 5) : R(6, 12); if (gcd(a, b) > 1) return PARTS(L, dress);
      return prob('Boys to girls is ' + a + ' : ' + b + '. There are ' + a * k + ' boys. How many girls?', N(b * k), traps(N(b * k), [N(a * k + (b - a)), N(b), N(a * k * b)]), {v: b * k}); }
    if (L === 3) { const a = R(2, 5), b = R(a + 1, 8), k = R(3, 9); if (gcd(a, b) > 1) return PARTS(L, dress);
      return prob('Cats to dogs at the shelter is ' + a + ' : ' + b + '. There are ' + b * k + ' dogs. How many cats?', N(a * k), traps(N(a * k), [N(b * k - (b - a)), N(a), N(b * k * a)]), {v: a * k}); }
    const a = R(1, 5), b = R(a + 1, 7), k = L === 4 ? R(2, 6) : R(7, 15); if (gcd(a, b) > 1) return PARTS(L, dress);
    return prob('Red to blue ' + c.ts + ' are ' + a + ' : ' + b + '. There are ' + N((a + b) * k) + ' in all. How many are red?', N(a * k), traps(N(a * k), [N(b * k), N((a + b) * k / a | 0), N(a * (a + b))]), {v: a * k});
  }
  /* speed: find the speed → bigger numbers → find the distance → find the time → half hours */
  function SPEED(L) {
    const mph = s => N(s) + ' miles per hour';
    if (L <= 2) { const h = L === 1 ? R(2, 4) : R(3, 7), s = L === 1 ? 10 * R(3, 6) : 5 * R(9, 15);
      return prob('A car goes ' + N(s * h) + ' miles in ' + h + ' hours. How fast does it go, on average?', mph(s), traps(mph(s), [N(s * h), N(s * h - h), N(s + 10)].map(x => x + ' miles per hour')), {v: s}); }
    if (L === 3) { const s = 5 * R(8, 14), h = R(2, 5);
      return prob('A car goes ' + s + ' miles per hour for ' + h + ' hours. How far does it go?', N(s * h) + ' miles', traps(N(s * h) + ' miles', [N(s + h) + ' miles', N(s * (h + 1)) + ' miles', N(s * h + 10) + ' miles']), {v: s * h}); }
    if (L === 4) { const s = 5 * R(8, 14), h = R(2, 6);
      return prob('A car goes ' + N(s * h) + ' miles at ' + s + ' miles per hour. How many hours does it take?', pl(h, 'hour', 'hours'), traps(pl(h, 'hour', 'hours'), [pl(h + 1, 'hour', 'hours'), pl(h * 2, 'hour', 'hours'), pl(Math.max(h - 1, 1) === h ? h + 2 : h - 1, 'hour', 'hours')]), {v: h}); }
    const s = 10 * R(3, 7), hh = pick([3, 5, 7]);                   // 2.5 hours: the half hour counts
    return prob('A car goes ' + N(s * hh / 2) + ' miles in ' + D(hh * 50) + ' hours. How fast does it go, on average?', mph(s), traps(mph(s), [mph(s * hh / 2 / Math.floor(hh / 2) | 0), mph(s + 10), mph(s * hh / 2 / Math.ceil(hh / 2) | 0)]), {v: s});
  }
  /* recipes: double → three times → any ratio → one and a half times → scale down */
  function RECIPE(L) {
    let a, b, m, out;
    if (L === 1) { a = R(1, 4); b = R(a + 1, 6); m = 2; }
    else if (L === 2) { a = R(1, 4); b = R(a + 1, 6); m = R(3, 5); }
    else if (L === 3) { a = R(2, 4); b = R(a + 1, 6); m = R(2, 5); if (gcd(a, b) > 1) return RECIPE(L); }
    else if (L === 4) { a = 2 * R(1, 4); b = 2 * R(a / 2 + 1, 6); m = 1.5; }
    else { const k = R(2, 4); a = k * R(2, 4); b = k * R(a / k + 1, 6); m = 1 / k; }
    const milk = b * m; out = a * m;
    if (out % 1 || milk % 1) return RECIPE(L);
    const cups = x => pl(x, 'cup', 'cups');
    return prob('A recipe uses ' + pl(a, 'cup', 'cups') + ' of flour for every ' + pl(b, 'cup', 'cups') + ' of milk. How much flour goes with ' + pl(milk, 'cup', 'cups') + ' of milk?', cups(out),
      traps(cups(out), [cups(milk - (b - a) > 0 ? milk - (b - a) : out + 1), cups(milk * a > 99 ? out + 2 : milk * a), cups(a + milk - b > 0 ? a + milk - b : out + 3)]), {v: out});
  }
  const SKILLS = {
    '68': {
      dec: [['addsub', 'Add and take away', '2.3 + 1.4 → 20 − 4.37', ADDSUB], ['muldiv', 'Multiply and divide', '0.3 × 4 → 4.5 ÷ 0.5', MULDIV]],
      ratio: [['unit', 'Price for one', '4 pens cost $12 → 18 cost $23.40', UNIT], ['parts', 'Parts and the whole', '1 : 2, 4 boys → girls? → 3 : 5 of 64', PARTS],
              ['speed', 'Speed, distance, time', '120 miles in 2 hours → 2.5 hours', SPEED], ['recipe', 'Recipes', 'double it → scale down', RECIPE]]
    }
  };
  const skillsOf = (kind, band) => (SKILLS[band] || {})[kind] || [];
  const skillOf = (kind, band, id) => skillsOf(kind, band).find(s => s[0] === id);

  /* ── the grade bands: which kinds each one has, which stand on a new board (Common Core by grade; ★ by demand — dizajn/2026-11-29-generator-zadach.md) ── */
  const BANDS = [['k2', 'K–2', 'Grades K–2 · ages 5–8'], ['35', '3–5', 'Grades 3–5 · ages 8–11'], ['68', '6–8', 'Grades 6–8 · ages 11–14'], ['912', '9–12', 'Grades 9–12 · ages 14–18']];
  const KINDS = {
    k2: [['add', 1], ['sub', 1], ['missing', 1], ['place', 1], ['skip', 0], ['word', 1]],
    35: [['mult', 1], ['div', 1], ['frac', 1], ['dec', 1], ['ops', 0], ['big', 0], ['word', 1]],
    68: [['neg', 1], ['eq', 1], ['pct', 1], ['frac', 1], ['ratio', 0], ['ops', 0], ['dec', 0], ['word', 1]],
    912: [['lin', 1], ['pow', 1], ['fn', 1], ['slope', 1], ['word', 1], ['quad', 0], ['sys', 0], ['geo', 0]]
  };
  const HINTS = {
    '35': {frac: '1/2 or 1/4? → 2/3 + 1/4', dec: '0.5 or 0.45? → 4.2 − 1.75', ops: '2 + 3 × 4 → 36 ÷ (4 + 5) × 2', word: '7 boxes of 6 → two steps'},
    '68': {frac: '2/3 + 1/6 → 1 1/2 ÷ 3/4', dec: '1.25 + 0.4 → 4.5 ÷ 5', ops: '3 + 2² → (5 − 8)² ÷ 3', word: '$80, 25% off → two steps'},
    '912': {word: '$60, 15% off → $1,000 at 5% for 2 years'},
    k2: {word: 'Mia has 5… gets 3 more → two steps'}
  };
  const bandOf = b => KINDS[b] ? String(b) : '35';
  const levelOf = (r, rows) => rows <= 1 ? 3 : Math.round(1 + r * 4 / (rows - 1));
  function make(kind, level, o) {
    o = o || {}; const band = bandOf(o.band), k = K[kind] || K.mult, L = Math.max(1, Math.min(5, level | 0 || 1));
    let p;
    NEG = band === '68' && /^(neg|eq|ops)$/.test(kind) || band === '912' && !/^(word|geo)$/.test(kind);
    const sk = o.skill && K[kind] ? skillOf(kind, band, o.skill) : null;   // v1.2: a known skill of this kind; an unknown one is v1.1
    const one = sk ? () => sk[3](L, o.dress || 'school') : () => k.make(L, band, o.dress || 'school');
    for (let i = 0; i < 30; i++) { p = one(); if (!o.avoid || !o.avoid.has(p.q)) break; }
    p.kind = kind; p.level = L; p.band = band; if (sk) p.skill = sk[0]; else delete p.skill;
    return p;
  }
  /* v1.2: the level of problem i of n under a difficulty — the same three as Jeopardy's Problems ▾ (easy 1–3 · on grade 1–5 · hard 3–5) */
  function lvlOf(i, n, lvl) {
    const t = n <= 1 ? .5 : i / (n - 1);
    return lvl === 'easy' ? Math.round(1 + t * 2) : lvl === 'hard' ? Math.round(3 + t * 2) : n <= 1 ? 3 : Math.round(1 + t * 4);
  }
  /* v1.2: an exact mix — parts in the order given, each part's problems climbing, no question twice in the whole set */
  function mix(parts, o) {
    o = o || {}; const avoid = new Set(), out = [];
    (parts || []).forEach(pt => { const n = Math.max(0, Math.min(60, pt.n | 0));
      for (let i = 0; i < n; i++) { const p = make(pt.kind, lvlOf(i, n, o.lvl), {band: o.band, dress: o.dress, skill: pt.skill, avoid}); avoid.add(p.q); out.push(p); } });
    return out;
  }
  const W = {kinds: band => KINDS[bandOf(band)].map(([id, star]) => ({id, star: !!star, name: K[id].name, hint: (HINTS[bandOf(band)] || {})[id] || K[id].hint || ''}))};
  window.FunclassMath = {
    version: '1.2',
    bands: BANDS,
    kinds: W.kinds,
    skills: (kind, band) => skillsOf(kind, bandOf(band)).map(([id, name, hint]) => ({id, name, hint})),
    mix,
    lvl: lvlOf,
    has: (band, kind) => KINDS[bandOf(band)].some(([id]) => id === kind),
    defaults(band, n) { const k = KINDS[bandOf(band)]; return k.filter(x => x[1]).map(x => x[0]).concat(k.filter(x => !x[1]).map(x => x[0])).slice(0, n || 5); },
    make,
    level: levelOf,
    column(kind, rows, o) { const avoid = new Set(); return Array.from({length: rows}, (_, r) => { const p = make(kind, levelOf(r, rows), Object.assign({}, o, {avoid})); avoid.add(p.q); return p; }); },
    title(kind, band, dress) { return kind === 'word' ? dressOf(dress).title : (K[kind] || K.mult).name; },
    final(band, dress) { const p = make('word', 5, {band, dress}); return Object.assign(p, {cat: 'Two steps'}); },
    dress: when => ({holidays: 'xmas', xmas: 'xmas', halloween: 'halloween', thanks: 'thanks', val: 'val'})[when] || 'school',
    /* a second road to the answer: the expression is read back from the question and worked out again; word problems keep their own value */
    check(p) {
      /* 9–12: two roads — the numbers it was made from agree (p.re), and the question's own text, read again, gives the answer (again) */
      if (p.re) return !!p.re() && again(p.q, p.a) && !p.wrong.includes(p.a) && new Set(p.wrong).size === p.wrong.length;
      const want = p.v;
      if (want == null) return false;
      const num = s => { s = String(s).replace(/,/g, '').replace(/−/g, '-'); const m = s.match(/^\$?(-?\d+(?:\.\d+)?)/); return m ? +m[1] : NaN; };
      const frac = s => { s = String(s).replace(/−/g, '-').trim(); let m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/); if (m) return (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]);
        m = s.match(/^(-?\d+)\/(\d+)/); if (m) return m[1] / m[2]; return num(s); };
      const close = (a, b) => Math.abs(a - b) < 1e-9;
      const target = Array.isArray(want) ? want[0] / want[1] : want;
      /* 1 — the answer says the value it was built with */
      const ans = p.kind === 'eq' ? num(p.a.replace(/^x = /, '')) : p.kind === 'pct' && /%$/.test(p.a) ? num(p.a) : /\//.test(p.a) && p.kind !== 'pct' ? frac(p.a.replace(/ \(or .*\)$/, '')) : num(p.a);
      if (!close(ans, target)) return false;
      /* 2 — a pure expression is worked out again from the question's own text */
      const ex = String(p.q).replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/²/g, '**2').replace(/³/g, '**3').replace(/,/g, '');
      if (/^[\d\s+\-*/().]+(\*\*[23])?[\d\s+\-*/().]*$/.test(ex) && !/☐/.test(ex)) {
        const mixed = ex.replace(/(\d+) (\d+)\/(\d+)/g, '($1+$2/$3)').replace(/(^|[^\d+(])(\d+)\/(\d+)/g, '$1($2/$3)');
        try { const v = Function('"use strict";return (' + mixed + ')')(); if (!close(v, target)) return false; } catch (e) { return false; }
      }
      const m = String(p.q).replace(/−/g, '-').match(/^(-?\d+|☐) ([+\-]) (-?\d+|☐) = (-?\d+)$/);
      if (m) { const [, a, op, b, s] = m, x = ans, A = a === '☐' ? x : +a, B = b === '☐' ? x : +b; if (!close(op === '+' ? A + B : A - B, +s)) return false; }
      const e = String(p.q).replace(/−/g, '-').match(/^(\d*)x(?:\/(\d+))? ?([+\-] \d+)? = (-?\d+)$/);
      if (e && p.kind === 'eq') { const k = e[1] ? +e[1] : 1, dv = e[2] ? +e[2] : 1, add = e[3] ? +e[3].replace(' ', '') : 0; if (!close(k * ans / dv + add, +e[4])) return false; }
      const pc = String(p.q).match(/^(\d+)% of ([\d,]+)$/);
      if (pc && !close(pc[1] * num(pc[2]) / 100, ans)) return false;
      /* v1.2 — the rate and ratio questions, read back from their own text */
      const q = String(p.q).replace(/,/g, ''), w = s => num(s);
      const roads = [
        [/^(\d+) .+ cost \$([\d.]+)\. What does one .+ cost\?$/, m => w(m[2]) / w(m[1])],
        [/^Boys to girls is (\d+) : (\d+)\. There are (\d+) boys/, m => m[3] / m[1] * m[2]],
        [/^Cats to dogs at the shelter is (\d+) : (\d+)\. There are (\d+) dogs/, m => m[3] / m[2] * m[1]],
        [/^Red to blue .+ are (\d+) : (\d+)\. There are (\d+) in all/, m => m[3] / (+m[1] + +m[2]) * m[1]],
        [/^A car goes ([\d.]+) miles in ([\d.]+) hours\./, m => m[1] / m[2]],
        [/^A car goes (\d+) miles per hour for (\d+) hours\./, m => m[1] * m[2]],
        [/^A car goes (\d+) miles at (\d+) miles per hour\./, m => m[1] / m[2]],
        [/^A recipe uses (\d+) cups? of flour for every (\d+) cups? of milk\. How much flour goes with (\d+) cups? of milk\?$/, m => m[1] * m[3] / m[2]]
      ];
      for (const [re, f] of roads) { const r = q.match(re); if (r && !close(f(r), ans)) return false; }
      return !p.wrong.includes(p.a) && new Set(p.wrong).size === p.wrong.length;
    }
  };
})();
