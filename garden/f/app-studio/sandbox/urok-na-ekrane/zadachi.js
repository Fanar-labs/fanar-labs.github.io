/* 🎲 Problems from a rule — the one math generator of funclass.games. v1.0, 29.11.2026.
   The author, 29.11: «если мы пишем математика, это должна быть… Математические задачи… А мы просто тему математики поднимаем»;
   the frame «a subject = a kind of task» accepted («Да, принимаю»), Jeopardy first («Jeopardy»), the skeleton accepted («Да, собирай»).
   Skeleton and kinds by grade: dizajn/2026-11-29-generator-zadach.md and dizajn/2026-11-29-generator-zadach-skelet.svg.

   The code makes the numbers and works out the answer itself — no AI (language models slip in arithmetic, and the answer must always be right).
   It is the fourth source of lines beside the teacher's own, ✨ on a topic and a ready set. One module for every «question → answer» game,
   as ii-blok.js is for AI: Jeopardy first; Review Games, the escape room (the answer is a digit of the lock) and bingo take it later.

   FunclassMath.bands                    — [[id, label, hover]]: k2 · 35 · 68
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

  /* ── the grade bands: which kinds each one has, which stand on a new board (Common Core by grade; ★ by demand — dizajn/2026-11-29-generator-zadach.md) ── */
  const BANDS = [['k2', 'K–2', 'Grades K–2 · ages 5–8'], ['35', '3–5', 'Grades 3–5 · ages 8–11'], ['68', '6–8', 'Grades 6–8 · ages 11–14']];
  const KINDS = {
    k2: [['add', 1], ['sub', 1], ['missing', 1], ['place', 1], ['skip', 0], ['word', 1]],
    35: [['mult', 1], ['div', 1], ['frac', 1], ['dec', 1], ['ops', 0], ['big', 0], ['word', 1]],
    68: [['neg', 1], ['eq', 1], ['pct', 1], ['frac', 1], ['ratio', 0], ['ops', 0], ['dec', 0], ['word', 1]]
  };
  const HINTS = {
    '35': {frac: '1/2 or 1/4? → 2/3 + 1/4', dec: '0.5 or 0.45? → 4.2 − 1.75', ops: '2 + 3 × 4 → 36 ÷ (4 + 5) × 2', word: '7 boxes of 6 → two steps'},
    '68': {frac: '2/3 + 1/6 → 1 1/2 ÷ 3/4', dec: '1.25 + 0.4 → 4.5 ÷ 5', ops: '3 + 2² → (5 − 8)² ÷ 3', word: '$80, 25% off → two steps'},
    k2: {word: 'Mia has 5… gets 3 more → two steps'}
  };
  const bandOf = b => KINDS[b] ? String(b) : '35';
  const levelOf = (r, rows) => rows <= 1 ? 3 : Math.round(1 + r * 4 / (rows - 1));
  function make(kind, level, o) {
    o = o || {}; const band = bandOf(o.band), k = K[kind] || K.mult, L = Math.max(1, Math.min(5, level | 0 || 1));
    let p;
    NEG = band === '68' && /^(neg|eq|ops)$/.test(kind);
    for (let i = 0; i < 30; i++) { p = k.make(L, band, o.dress || 'school'); if (!o.avoid || !o.avoid.has(p.q)) break; }
    p.kind = kind; p.level = L; p.band = band;
    return p;
  }
  const W = {kinds: band => KINDS[bandOf(band)].map(([id, star]) => ({id, star: !!star, name: K[id].name, hint: (HINTS[bandOf(band)] || {})[id] || K[id].hint || ''}))};
  window.FunclassMath = {
    version: '1.0',
    bands: BANDS,
    kinds: W.kinds,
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
      return !p.wrong.includes(p.a) && new Set(p.wrong).size === p.wrong.length;
    }
  };
})();
