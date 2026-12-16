  /* ══ Holiday Bingo v2 (12.12.2026) — over v1. The author looked at v1: «какие наборы нужны?», «размеры… вынести наверх», «при нажатии на
     print… кота в мешке»; and on the print: «чтобы мы не попадали как будто в новое окно, просто… на другую страницу внутри той же рамки».
     1. what goes on the cards: Pictures · Words · Numbers 1–75 (B 1–15 … O 61–75, 5 × 5 with FREE);
     2. the card size under the fan of cards; «Change the set» keeps only the pictures;
     3. Print turns the frame to its second page: the pages of the file on the left, how to print them on the right, then Download;
     4. six more Christmas pictures (Santa, elf, nutcracker, teddy bear, drum, toy train) — 36.
     Skeleton — dizajn/2026-12-12-holiday-bingo-skelet.md, «Правка 3» ══ */
  /* ══ Holiday Bingo v3 (12.12.2026) — over v2. The author: «у нас очень мало вариативности, очень мало настроек»; «Да, собирай v3».
     What the engine of Classroom Bingo already had, now on this page (dizajn/2026-12-12-holiday-i-classroom-sverka.md, part 2):
     1. On the cards: + Your own (the teacher's words; the holiday's words to start from) · + Blank (empty squares in a holiday frame);
     2. the print page: 6 cards to a page; On the card — the title (the teacher's own), the name line, FREE in the middle;
        Look — Rounded or Clean; for blank cards — the frame ══ */

  /* new drawings in the manner of the page's Tabler Icons (24 × 24, line, round ends); drawn for this page. The first path of each is its
     body: only it takes the color */
  const HB_ICO = {
    'hb-candy-cane': ['M7 21v-11a6 6 0 0 1 12 0v1h-4v-1a2 2 0 0 0 -4 0v11z', 'M7 17.5l4 -2', 'M7 13.5l4 -2', 'M11.6 8.6l-2.8 -2.8', 'M14.4 8.6l2.8 -2.8'],
    'hb-ornament': ['M5 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 'M10 7v-2h4v2', 'M12 5v-2', 'M5.5 12.5l2.2 1.6l2.2 -1.6l2.1 1.6l2.1 -1.6l2.2 1.6l2.2 -1.6'],
    'hb-wreath': ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M8 12a4 4 0 1 1 8 0a4 4 0 1 1 -8 0', 'M12 19l-3.2 -2.2v4.4z', 'M12 19l3.2 -2.2v4.4z', 'M6.6 8.2v.01', 'M17.4 8.2v.01', 'M12 5.6v.01'],
    'hb-santa-hat': ['M5.5 17q1.5 -10 9.5 -11q3.2 -.3 4 3.2l-1.6 .3q-.8 -1.6 -2.2 -1.3q1.6 4 1.6 8.8z', 'M4 17h16v3h-16z', 'M17 11a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0'],
    'hb-mitten': ['M7 17v-8a4 4 0 0 1 8 0v4l2 -1.6a1.5 1.5 0 0 1 2 2.2l-3.8 3.4z', 'M7 17h8.2v4h-8.2z', 'M9.5 10.5h3'],
    'hb-hat': ['M5.5 16a6.5 6.5 0 0 1 13 0z', 'M4.5 16h15v3.5h-15z', 'M10.5 7.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0', 'M8.5 16v3.5', 'M12 16v3.5', 'M15.5 16v3.5'],
    'hb-scarf': ['M5 7.2c0 -1.5 3.1 -2.7 7 -2.7s7 1.2 7 2.7v2.3c0 1.5 -3.1 2.7 -7 2.7s-7 -1.2 -7 -2.7zM12.6 12.1l1.4 7.4h3.6l-1.5 -8.6', 'M14.3 19.5v2', 'M15.8 19.5v2', 'M17.2 19.5v2', 'M13.4 15.6l3.4 -.6', 'M9 7.6c1.9 .5 4.1 .5 6 0'],
    'hb-gingerbread': ['M9.5 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M10.5 8h-3.5a1.5 1.5 0 0 0 0 3h2.5v3l-2.5 4.5a1.5 1.5 0 0 0 2.6 1.5l2.4 -3.7l2.4 3.7a1.5 1.5 0 0 0 2.6 -1.5l-2.5 -4.5v-3h2.5a1.5 1.5 0 0 0 0 -3h-3.5z', 'M12 11v.01', 'M12 13.5v.01', 'M11 5.2v.01', 'M13 5.2v.01'],
    'hb-lights': ['M4.5 11.3a2 2.8 0 1 0 4 0a2 2.8 0 1 0 -4 0M10 12.3a2 2.8 0 1 0 4 0a2 2.8 0 1 0 -4 0M15.5 11.3a2 2.8 0 1 0 4 0a2 2.8 0 1 0 -4 0', 'M3 5q9 6 18 0', 'M6.5 6.9v1.6', 'M12 8v1.5', 'M17.5 6.9v1.6'],
    'hb-bow': ['M10.5 11.5c-2 -3.5 -7 -4.5 -7 -1.5s5 3.5 7 2.5zM13.5 11.5c2 -3.5 7 -4.5 7 -1.5s-5 3.5 -7 2.5z', 'M10.5 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0', 'M11 13.5l-2.5 6', 'M13 13.5l2.5 6'],
    'hb-penguin': ['M7 14c0 -6 2.2 -10 5 -10s5 4 5 10c0 4 -2.2 6 -5 6s-5 -2 -5 -6z', 'M9.5 14.5c0 -2.8 1.1 -4.5 2.5 -4.5s2.5 1.7 2.5 4.5s-1.1 3.8 -2.5 3.8s-2.5 -1 -2.5 -3.8', 'M10.6 7.6v.01', 'M13.4 7.6v.01', 'M11.2 9h1.6l-.8 1.1z', 'M7.2 11.5l-2.2 4', 'M16.8 11.5l2.2 4', 'M9 20h2.2', 'M12.8 20h2.2'],
    'hb-igloo': ['M3 19a9 9 0 0 1 18 0z', 'M9.5 19v-3a2.5 2.5 0 0 1 5 0v3', 'M4 15h5.3', 'M14.7 15h5.3', 'M6.9 11.5h10.2', 'M6.5 15v4', 'M17.5 15v4', 'M12 11.5v2'],
    'hb-globe': ['M5 10.5a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 'M7 16.2l-1.5 4.8h13l-1.5 -4.8', 'M12 6.5l-2.5 4h5z', 'M12 10.5v2', 'M8 14c2.5 -1 5.5 -1 8 0', 'M8.5 8.5v.01', 'M15.5 8v.01', 'M15.2 11.8v.01'],
    'hb-skate': ['M6 4h5v6l5.6 2.1a2.2 2.2 0 0 1 1.4 2v1.9h-12z', 'M4.5 19.5h13.5a2.5 2.5 0 0 0 2 -1.5', 'M8 16v3.5', 'M15 16v3.5', 'M8.5 6.5h2.5', 'M8.5 9h2.5'],
    'hb-calendar': ['M4 6.5a1.5 1.5 0 0 1 1.5 -1.5h13a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1 -1.5 1.5h-13a1.5 1.5 0 0 1 -1.5 -1.5z', 'M8 3v4', 'M16 3v4', 'M4 10h16', 'M10.8 13.8l1.7 -1.3v5.5'],
    'hb-fireworks': ['M12 3v2.5', 'M12 12.5v2.5', 'M6 9h2.5', 'M15.5 9h2.5', 'M7.8 4.8l1.8 1.8', 'M14.4 11.4l1.8 1.8', 'M16.2 4.8l-1.8 1.8', 'M9.6 11.4l-1.8 1.8', 'M12 17.5v3.5', 'M5.5 16v.01', 'M18.5 16v.01'],
    'hb-party-hat': ['M6.5 20l5.5 -14l5.5 14z', 'M10.5 4.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0', 'M9 13.5l5 -2.5', 'M7.3 18l8.2 -3'],
    'hb-popper': ['M4 20l3.5 -10l6.5 6.5z', 'M13 8l1.5 -3', 'M16 11l3 -1.5', 'M15 7.5l3 -3', 'M11 4.5v.01', 'M19.5 7v.01', 'M20 13.5v.01', 'M17 16v.01'],
    /* v2 */
    'hb-santa': ['M6.5 9.6l4.4 -6a1.4 1.4 0 0 1 2.2 0l4.4 6z', 'M10.8 2.7a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0', 'M5.8 9.6h12.4a1.2 1.2 0 0 1 0 2.4h-12.4a1.2 1.2 0 0 1 0 -2.4z',
      'M6.6 12c-.4 5 2.2 9.5 5.4 9.5s5.8 -4.5 5.4 -9.5', 'M8.4 12v1.6a3.6 3.6 0 0 0 7.2 0v-1.6', 'M10.4 13.4v.01', 'M13.6 13.4v.01', 'M9.8 16.8q1.1 -1.1 2.2 -.3q1.1 -.8 2.2 .3'],
    'hb-elf': ['M6.8 10.5l4.2 -6.6q1 -1.5 2.6 -1l4.4 1.6l-2.4 1l1.6 5z', 'M5.8 10.5h12.4', 'M7.2 12.2l-3.4 -1.2l3.8 4', 'M16.8 12.2l3.4 -1.2l-3.8 4',
      'M7.2 10.5v3.3a4.8 4.8 0 0 0 9.6 0v-3.3', 'M10.2 13.3v.01', 'M13.8 13.3v.01', 'M10.4 16q1.6 1.1 3.2 0', 'M18.9 4a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0'],
    'hb-nutcracker': ['M8.2 8.2v-4.2a1 1 0 0 1 1 -1h5.6a1 1 0 0 1 1 1v4.2z', 'M8.2 6h7.6', 'M8.2 8.2v4.4a3.8 3.8 0 0 0 7.6 0v-4.4', 'M10.4 10.4v.01', 'M13.6 10.4v.01',
      'M10.2 13.2h3.6v1.4h-3.6z', 'M6.6 21.2v-1.6a3 3 0 0 1 3 -3h4.8a3 3 0 0 1 3 3v1.6', 'M12 18.6v.01', 'M12 20.4v.01'],
    'hb-teddy': ['M5.7 13.2a6.3 6.3 0 1 0 12.6 0a6.3 6.3 0 1 0 -12.6 0M6.52 10.09a2.5 2.5 0 1 1 2.68 -2.53M14.8 7.56a2.5 2.5 0 1 1 2.68 2.53',
      'M9.6 15.6a2.4 1.8 0 1 0 4.8 0a2.4 1.8 0 1 0 -4.8 0', 'M11.3 14.7h1.4l-.7 .8z', 'M9.8 11.8v.01', 'M14.2 11.8v.01'],
    'hb-drum': ['M5 9.5v7.5c0 1.7 3.1 3 7 3s7 -1.3 7 -3v-7.5c0 1.7 -3.1 3 -7 3s-7 -1.3 -7 -3z', 'M5 9.5a7 3 0 1 0 14 0a7 3 0 1 0 -14 0',
      'M5.4 13l3.3 5.6l3.3 -6l3.3 6l3.3 -5.6', 'M9.5 7.5l-3.5 -4.5', 'M14.5 7.5l3.5 -4.5'],
    'hb-train': ['M3.5 16.5v-10.5h6v4.5h9.5a1.5 1.5 0 0 1 1.5 1.5v4.5z', 'M2.8 6h7.4', 'M5.3 7.9h2.4v2.2h-2.4z', 'M15.4 10.5v-3h2.6v3',
      'M4.8 18.3a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0', 'M10.7 18.3a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0', 'M15.8 18.3a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0',
      'M17.2 5.2v.01', 'M19 3.6v.01']
  };
  Object.assign(ICO, HB_ICO);
  const HB_NEW = new Set(Object.keys(HB_ICO));
  const HB_FILL = {'hb-candy-cane': '#e4574c', 'hb-ornament': '#e4574c', 'hb-wreath': '#6cc08b', 'hb-santa-hat': '#e4574c', 'hb-mitten': '#8ec5f4',
    'hb-hat': '#9c6bd3', 'hb-scarf': '#e4574c', 'hb-gingerbread': '#d9a066', 'hb-lights': '#ffd24a', 'hb-bow': '#e4574c', 'hb-penguin': '#dfe5ec',
    'hb-igloo': '#dfe5ec', 'hb-globe': '#8ec5f4', 'hb-skate': '#8ec5f4', 'hb-party-hat': '#f5a04a', 'hb-popper': '#9c6bd3',
    'hb-santa': '#e4574c', 'hb-elf': '#6cc08b', 'hb-nutcracker': '#e4574c', 'hb-teddy': '#d9a066', 'hb-drum': '#ffd24a', 'hb-train': '#6cc08b'};
  const HB_LINE = {snowflake: '#3b7dd8', wind: '#3b7dd8'};
  const hbLine = ic => HB_LINE[ic] || '';
  const hbFill = ic => hbLine(ic) ? '' : HB_FILL[ic] || V64PC[ic] || '';
  /* the cards and the call cards ask here how to color a picture: in color the body (or, for the old drawings, every path) takes its color */
  self.HBX = {get color() { return S.hbBW !== true; }, label: true, fill: hbFill, line: hbLine, only0: ic => HB_NEW.has(ic),
    /* v2: on number cards the middle square wears the picture of the holiday */
    freeIc: () => hbKind() === 'num' ? HB_SETS[S.when].list[0][1] : '', icon: (...a) => hbIcon(...a)};

  /* the three sets: what the printed sets of the season draw (research note 10.12, §3); no religious signs, as on Classroom Bingo */
  const HB_SETS = {
    xmas: {name: 'Christmas pictures', title: 'Christmas bingo', label: 'Christmas', list: [['Christmas tree', 'christmas-tree'], ['Santa', 'hb-santa'], ['elf', 'hb-elf'],
      ['present', 'gift'], ['star', 'star'],
      ['bell', 'bell'], ['candle', 'candle'], ['candy cane', 'hb-candy-cane'], ['cookie', 'cookie'], ['gingerbread man', 'hb-gingerbread'], ['snowman', 'snowman'],
      ['snowflake', 'snowflake'], ['sleigh', 'sleigh'], ['reindeer', 'deer'], ['stocking', 'sock'], ['hot cocoa', 'mug'], ['Santa hat', 'hb-santa-hat'],
      ['ornament', 'hb-ornament'], ['wreath', 'hb-wreath'], ['bow', 'hb-bow'], ['lights', 'hb-lights'], ['mittens', 'hb-mitten'], ['hat', 'hb-hat'], ['scarf', 'hb-scarf'],
      ['penguin', 'hb-penguin'], ['snow globe', 'hb-globe'], ['house', 'home'], ['song', 'music'], ['candy', 'candy'], ['lollipop', 'lollipop'], ['cake', 'cake'],
      ['ice skates', 'hb-skate'], ['nutcracker', 'hb-nutcracker'], ['teddy bear', 'hb-teddy'], ['drum', 'hb-drum'], ['toy train', 'hb-train']]},
    winter: {name: 'Winter pictures', title: 'Winter bingo', label: 'Winter', list: [['snowman', 'snowman'], ['snowflake', 'snowflake'], ['sled', 'sleigh'],
      ['mittens', 'hb-mitten'], ['hat', 'hb-hat'], ['scarf', 'hb-scarf'], ['penguin', 'hb-penguin'], ['igloo', 'hb-igloo'], ['ice skates', 'hb-skate'], ['hot cocoa', 'mug'],
      ['snow globe', 'hb-globe'], ['tree', 'tree'], ['mountain', 'mountain'], ['cloud', 'cloud'], ['moon', 'moon'], ['star', 'star'], ['boots', 'shoe'], ['socks', 'sock'],
      ['candle', 'candle'], ['cookie', 'cookie'], ['house', 'home'], ['soup', 'soup'], ['wind', 'wind'], ['tea', 'cup']]},
    newyear: {name: 'New Year pictures', title: 'New Year bingo', label: 'New Year', list: [['clock', 'clock'], ['calendar', 'hb-calendar'], ['fireworks', 'hb-fireworks'],
      ['party hat', 'hb-party-hat'], ['confetti', 'hb-popper'], ['balloon', 'balloon'], ['star', 'star'], ['bell', 'bell'], ['cake', 'cake'], ['song', 'music'], ['moon', 'moon'],
      ['goal', 'trophy'], ['smile', 'mood-happy'], ['present', 'gift'], ['snowflake', 'snowflake'], ['snowman', 'snowman'], ['candle', 'candle'], ['cookie', 'cookie']]}
  };
  const HB_ORDER = ['xmas', 'winter', 'newyear'];
  /* v2: what goes on the cards. The searches of December 2025 (386 groups of phrases) and 81 pages of results: pictures most of all, words on
     23 % of the pages, numbers 1–75 in the holiday dress ≈ 4 300 searches (… cards 1-75, … with numbers) — skeleton, «Правка 3» */
  /* v3: two more — the teacher's own words (generator 2 510 · template 1 930 searches in December) and blank cards (780) */
  const HB_KINDS = [['pics', 'Pictures'], ['words', 'Words'], ['num', 'Numbers 1–75'], ['own', 'Your own'], ['blank', 'Blank']];
  const hbKind = () => HB_KINDS.some(([v]) => v === S.hbKind) ? S.hbKind : 'pics';
  const HB_NOUN = {pics: 'pictures', words: 'words', num: 'numbers', own: 'words', blank: 'words'};
  const HB_NAME = {pics: 'pictures', words: 'words', num: 'numbers 1–75', own: 'words of your own', blank: 'blank cards'};
  const HB_FNAME = {pics: 'pictures', words: 'words', num: 'numbers', own: 'own-words', blank: 'blank'};
  /* the teacher's words: one to a line (or split by commas), the same word once, up to 75, each up to 40 letters */
  const hbOwn = () => { const seen = new Set(), out = [];
    String(S.hbOwnTxt || '').split(/[\n,;]+/).forEach(t => { const w = t.replace(/\s+/g, ' ').trim().slice(0, 40), lw = w.toLowerCase();
      if (w && !seen.has(lw) && out.length < 75) { seen.add(lw); out.push(w); } });
    return out; };
  const HB_NUM = Array.from({length: 75}, (_, i) => ({a: String(i + 1), c: 'BINGO'[Math.floor(i / 15)] + ' ' + (i + 1)}));
  const hbOff = () => Array.isArray(S.hbOff) ? S.hbOff : (S.hbOff = []);
  const hbList = k => HB_SETS[k].list.filter(([w]) => !hbOff().includes(k + ':' + w.toLowerCase()));
  /* the classroom page's own entries keep their other fields (the board's costume reads them); only the words and the pictures change */
  HB_ORDER.forEach(k => { const z = HB_SETS[k], h = HOL[k] || (HOL[k] = {}); z.list.forEach(([w, ic]) => { PIC[w.toLowerCase()] = ic; });
    h.title = z.title;
    /* the line at the foot of a card; your own words need not be about the holiday, so they are named by themselves */
    Object.defineProperty(h, 'name', {get() { return hbKind() === 'own' ? 'Your own words' : z.label + ' ' + HB_NAME[hbKind()]; }, configurable: true, enumerable: true});
    /* blank cards are called with the holiday's pictures: the children copy the words, the call cards show them */
    Object.defineProperty(h, 'pics', {get() { return hbKind() === 'pics' || hbKind() === 'blank'; }, configurable: true, enumerable: true});
    Object.defineProperty(h, 'items', {get() { const kd = hbKind(); return kd === 'num' ? HB_NUM : kd === 'own' ? hbOwn().map(a => ({a})) : hbList(k).map(([w]) => ({a: w})); },
      configurable: true, enumerable: true}); });
  const hbBust = () => { PK = ''; OK_ = ''; };
  /* the numbers: five columns as in the hall — B 1–15, I 16–30, N 31–45, G 46–60, O 61–75, FREE in the middle; the other sets deal as before */
  const hbDeal0 = deal;
  deal = function (k) {
    if (hbKind() !== 'num' || S.n !== 5) return hbDeal0(k);
    const r = rnd(S.seed * 131 + (k + 1) * 7919 + 5077), col = [0, 1, 2, 3, 4].map(c => shuffle(Array.from({length: 15}, (_, j) => c * 15 + j), r).slice(0, 5)), cells = [];
    for (let i = 0; i < 25; i++) cells.push(i === 12 ? {free: true} : {i: col[i % 5][Math.floor(i / 5)]});
    return cells;
  };

  /* the day decides the holiday until the teacher picks one (rule 20 of the common rules: the nearest holiday by the date) */
  const hbToday = () => { const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    return (m === 12 && day >= 26) || (m === 1 && day <= 7) ? 'newyear' : (m === 1 || m === 2) ? 'winter' : 'xmas'; };
  { const q = new URLSearchParams(location.search), a = {xmas: 'xmas', christmas: 'xmas', winter: 'winter', newyear: 'newyear'}[q.get('hol') || q.get('g') || ''];
    if (a) { S.when = a; S.hbPicked = true; }
    else if (!(S.hbPicked && HB_ORDER.includes(S.when))) S.when = hbToday(); }
  /* v3: the title is the teacher's own now (the engine keeps it while the holiday is the same), so it is not wiped here */
  S.game = 'hol'; S.who = 'k2'; S.mk = 'print'; S.pins = [];
  if (S.cfor === 'pairs' || S.cfor === 'teams') S.cfor = 'one';
  if (!S.hbN) { S.n = 4; S.hbN = 1; }
  if (![3, 4, 5].includes(S.n)) S.n = 4;
  if (hbKind() === 'num') S.n = 5;
  /* v3: FREE in the middle until the teacher takes it off; a number card always has it, as in the hall */
  const hbFreeSet = () => { S.free = hbKind() === 'num' || S.hbFree !== false; };
  hbFreeSet();
  /* how many cards to a page: the engine's own choice (4 for 3 × 3, else 2) until the teacher picks 1, 2, 4 or 6 */
  const hbPerSet = () => { if ([1, 2, 4, 6].includes(S.hbPer)) { S.style = 'custom'; S.per = S.hbPer; } else S.style = 'standard'; };
  hbPerSet(); hbBust();

  const hbNeed = n => n * n - (n % 2 && S.free ? 1 : 0);

  /* v3: blank cards — the holiday designs of the blank-card editor of Classroom Bingo (V73): empty squares, B I N G O over them,
     the title and the name line as chosen on the print page; in black and white — the black design */
  const HB_DESIGN = {xmas: 'lights', winter: 'snow', newyear: 'confetti'};
  const HB_FRAMES = [['lights', 'Lights'], ['candy', 'Candy cane'], ['snow', 'Snow'], ['confetti', 'Confetti']];
  const hbFrame = () => HB_FRAMES.some(([v]) => v === S.hbFrame) ? S.hbFrame : HB_DESIGN[S.when] || 'lights';
  const hbDraw0 = drawCard;
  drawCard = function (x, k, X, Y, W, H) {
    if (hbKind() !== 'blank') return hbDraw0.apply(this, arguments);
    V73.card(x, X, Y, W, H, {d: hbFrame(), col: S.hbBW === true ? 'black' : '', sq: '', n: S.n, free: S.free, t: sOn('sTitle') ? game().title : '', l: true, nm: sOn('sName')});
  };
  const hbSvg = ic => { if (!ICO[ic]) return ''; const c = self.HBX.color, f = c && hbFill(ic), l = c && hbLine(ic);
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[ic].map((d, j) => '<path d="' + d + '"' + (f && (j === 0 || !HB_NEW.has(ic)) ? ' style="fill:' + f + '"' : l ? ' style="stroke:' + l + '"' : '') + '/>').join('') + '</svg>'; };
  function hbIcon(x, ic, X, Y, sz, lw) {
    const sc = sz / 24, f = self.HBX.color && hbFill(ic); x.save(); x.translate(X, Y); x.scale(sc, sc);
    x.strokeStyle = (self.HBX.color && hbLine(ic)) || INK; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
    ICO[ic].forEach((d, j) => { const p = new Path2D(d); if (f && (j === 0 || !HB_NEW.has(ic))) { x.fillStyle = f; x.fill(p); } x.stroke(p); }); x.restore();
  }
  const hbFit = (x, t, wt, fs, min, fam, maxW) => { x.font = wt + fs + fam; while (fs > min && x.measureText(t).width > maxW) { fs *= .92; x.font = wt + fs + fam; } return fs; };
  const HB_KID = 'px Andika, Lexend, Arial, sans-serif', HB_DISP = 'px "Bricolage Grotesque", Inter, Arial, sans-serif';
  function hbHead(x, s, M, title, sub) {
    x.fillStyle = INK; x.textAlign = 'left'; x.font = '800 ' + 20 * s + HB_DISP; x.fillText(title, M * s, 42 * s);
    hbFit(x, sub, '500 ', 10 * s, 7 * s, 'px Inter, Arial, sans-serif', x.canvas.width - 2 * M * s); x.fillStyle = GREY; x.fillText(sub, M * s, 58 * s);   /* v3: a long line gets smaller, it used to run off the page */
  }

  /* the file, page by page — the same list makes the pages on the screen and the PDF, so what you see is what you print */
  const hbOn = k => S[k] !== false;   /* hbCallsOn, hbCallerOn: on until the teacher takes them off */
  const hbWH = () => S.paper === 'a4' ? [595.28, 841.89] : [612, 792];
  const HB_CALLS = 20;
  function hbPlan() {
    const per = perPage(), N = NC(), P = pool(), out = [];
    for (let k = 0; k < N; k += per) out.push({t: 'cards', a: k, b: Math.min(N, k + per)});
    if (hbOn('hbCallsOn')) for (let i = 0; i < P.length; i += HB_CALLS) out.push({t: 'calls', a: i, b: Math.min(P.length, i + HB_CALLS)});
    if (hbOn('hbCallerOn')) out.push({t: 'caller'});
    return out;
  }
  const hbPgName = pg => pg.t === 'cards' ? (pg.b - pg.a > 1 ? 'cards ' + (pg.a + 1) + '–' + pg.b : 'card ' + pg.b) : pg.t === 'calls' ? 'call cards' : hbKind() === 'blank' ? 'word list' : 'caller list';

  /* the call cards: twenty to a page, to cut apart and draw from a hat (research note 10.12) — a picture with its name, a word, or B 12 */
  function hbCallsPaint(x, W, H, s, a, b) {
    const P = pool(), kind = hbKind(), cols = 4, rows = 5, M = 30, top = 70, tw = (W - 2 * M) / cols, th = (H - top - M) / rows;
    hbHead(x, s, M, 'Call cards · ' + game().title, 'Cut along the dashed lines, put the cards in a hat and draw one at a time. ' + P.length + ' ' + HB_NOUN[kind] + ' in all.');
    P.slice(a, b).forEach((it, i) => {
      const cx = (M + (i % cols) * tw) * s, cy = (top + Math.floor(i / cols) * th) * s, cw = tw * s, ch = th * s, ic = (kind === 'pics' || kind === 'blank') && picOf(it.a);
      x.setLineDash([4 * s, 4 * s]); x.strokeStyle = '#b8c0bb'; x.lineWidth = .8 * s; x.strokeRect(cx, cy, cw, ch); x.setLineDash([]);
      x.fillStyle = INK; x.textAlign = 'center';
      if (ic && ICO[ic]) { const sz = Math.min(cw, ch) * .56; hbIcon(x, ic, cx + (cw - sz) / 2, cy + ch * .1, sz, 1.6);
        hbFit(x, it.a, '700 ', 14 * s, 7 * s, HB_KID, cw * .88); x.fillText(it.a, cx + cw / 2, cy + ch * .86); }
      else { const t = kind === 'num' ? it.c : it.a, num = kind === 'num';
        const fs = hbFit(x, t, num ? '800 ' : '700 ', (num ? 36 : 22) * s, 8 * s, num ? HB_DISP : HB_KID, cw * .84); x.fillText(t, cx + cw / 2, cy + ch / 2 + fs * .34); }
      x.textAlign = 'left';
    });
  }
  /* the caller list: everything in the set with a box to tick; A to Z so you find it fast; the numbers in their five columns */
  function hbCallerPaint(x, W, H, s) {
    const P = pool(), kind = hbKind(), M = 34, top = 80;
    /* v3: with blank cards the same list is the word list: the children copy the words from the board into the empty squares */
    if (kind === 'blank') hbHead(x, s, M, 'Word list · ' + game().title, 'Write the words on the board. Each student copies ' + hbNeed(S.n) + ' into the empty squares, in any order. Tick each word as you call it.');
    else hbHead(x, s, M, 'Caller list · ' + game().title, 'Tick each one as you call it. Check a winning card against the ticks. ' + P.length + ' ' + HB_NOUN[kind] + ' in all.');
    const tick = (bx, by, sz) => { x.strokeStyle = INK; x.lineWidth = 1 * s; x.strokeRect(bx, by, sz, sz); };
    if (kind === 'num') {
      const cw = (W - 2 * M) / 5, rh = (H - top - 44 - M) / 15;
      'BINGO'.split('').forEach((L, c) => {
        const ccx = (M + c * cw + cw / 2) * s, ccy = (top + 14) * s;
        x.fillStyle = '#1f4a40'; x.beginPath(); x.arc(ccx, ccy, 14 * s, 0, 2 * Math.PI); x.fill();
        x.fillStyle = '#fff'; x.font = '800 ' + 16 * s + HB_DISP; x.textAlign = 'center'; x.fillText(L, ccx, ccy + 5.6 * s); x.textAlign = 'left';
        for (let r = 0; r < 15; r++) { const h = rh * s, sz = Math.min(14 * s, h * .6), bx = (M + c * cw + 16) * s, by = (top + 40 + r * rh) * s;
          tick(bx, by + (h - sz) / 2, sz); x.fillStyle = INK; x.font = '700 ' + Math.min(15 * s, h * .55) + 'px Inter, Arial, sans-serif'; x.fillText(L + ' ' + (c * 15 + r + 1), bx + sz + 9 * s, by + h * .68); }
      });
      return;
    }
    const L = P.slice().sort((p, q) => p.a.localeCompare(q.a)), cols = L.length > 40 ? 3 : 2, rows = Math.ceil(L.length / cols), cw = (W - 2 * M) / cols, rh = Math.min(40, (H - top - M) / rows);
    L.forEach((it, i) => {
      const c = Math.floor(i / rows), r = i % rows, bx = (M + c * cw) * s, by = (top + r * rh) * s, h = rh * s, sz = Math.min(13 * s, h * .5), ic = (kind === 'pics' || kind === 'blank') && picOf(it.a);
      tick(bx, by + (h - sz) / 2, sz); let tx = bx + sz + 10 * s;
      if (ic && ICO[ic]) { const isz = h * .78; hbIcon(x, ic, tx, by + (h - isz) / 2, isz, 1.6); tx += isz + 8 * s; }
      x.fillStyle = INK; x.font = '700 ' + Math.min(15 * s, h * .45) + HB_KID; x.fillText(it.a, tx, by + h * .64);
      x.strokeStyle = '#e1e5e2'; x.lineWidth = .6 * s; x.beginPath(); x.moveTo(bx, by + h); x.lineTo(bx + (cw - 14) * s, by + h); x.stroke();
    });
  }
  /* one page as a picture, s pixels to the point: the small pages on the screen and the call and caller pages of the PDF */
  function hbPaint(pg, s) {
    const [W, H] = hbWH(), cv = document.createElement('canvas'); cv.width = Math.round(W * s); cv.height = Math.round(H * s);
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    if (pg.t === 'cards') {
      const per = perPage(), L = sheetLayout(per, W, H);
      for (let k = pg.a; k < pg.b; k++) { const [X, Y, w, h] = L[k - pg.a]; drawCard(x, k, X * s, Y * s, w * s, h * s, per === 1, false); }
      x.save(); x.strokeStyle = '#bebebe'; x.lineWidth = Math.max(1, .8 * s); x.setLineDash([3 * s, 3 * s]);
      cutLines(per, (a, b, c, d) => { x.beginPath(); x.moveTo(a * s, b * s); x.lineTo(c * s, d * s); x.stroke(); }, W, H); x.restore();
    } else if (pg.t === 'calls') hbCallsPaint(x, W, H, s, pg.a, pg.b);
    else hbCallerPaint(x, W, H, s);
    return cv;
  }
  async function hbPdf() {
    await fontsReady();
    const doc = newDoc(), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), per = perPage(), L = sheetLayout(per, W, H), pages = hbPlan();
    const bl = hbKind() === 'blank' && cardImage(0, L[0][2], L[0][3], per === 1, false);   /* v3: blank cards are all alike — one picture, used again */
    pages.forEach((pg, i) => {
      if (i) doc.addPage();
      if (pg.t === 'cards') {   /* the cards as before: each its own picture, the cut lines as lines */
        for (let k = pg.a; k < pg.b; k++) { const [X, Y, w, h] = L[k - pg.a]; if (bl) doc.addImage(bl, 'JPEG', X, Y, w, h, 'hbBlank'); else doc.addImage(cardImage(k, w, h, per === 1, false), 'JPEG', X, Y, w, h); }
        doc.setDrawColor(190); doc.setLineDashPattern([3, 3], 0); cutLines(per, (a, b, c, d) => doc.line(a, b, c, d), W, H); doc.setLineDashPattern([], 0); doc.setDrawColor(0);
      } else doc.addImage(hbPaint(pg, PX).toDataURL('image/jpeg', .9), 'JPEG', 0, 0, W, H);
    });
    return {blob: doc.output('blob'), pages: pages.length};
  }
  const hbFile = () => slug() + '-' + HB_FNAME[hbKind()] + '-' + NC() + '-cards.pdf';
  async function hbDownload() {
    const m = $('hbDlMsg'), b = $('hbDl');
    if (!window.jspdf) { m.className = 'hb-msg bad'; m.textContent = 'The PDF maker did not load. Check the connection and try again.'; return; }
    b.disabled = true; m.className = 'hb-msg'; m.textContent = 'Making the file…';
    try {
      const r = await hbPdf(), name = hbFile(), url = URL.createObjectURL(r.blob), a = el('a');
      a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      m.className = 'hb-msg ok'; m.textContent = 'Saved to Downloads: ' + name + ' · ' + r.pages + ' pages, ' + (r.blob.size / 1048576).toFixed(1) + ' MB'; S.dlN = NC(); save();
    } catch (e) { m.className = 'hb-msg bad'; m.textContent = 'That file could not be made. Try again.'; }
    b.disabled = false;
  }

  /* the screen: one frame, two pages — the set (the fan of cards, what goes on them) and the print (the pages of the file, how to print) */
  function hbFan() {
    const f = $('hbFan'); if (!f) return; const per = perPage(), L = sheetLayout(per), [, , w, h] = L[0]; f.textContent = ''; f.style.setProperty('--ar', w / h);
    [1, 2, 0].forEach(k => { const im = el('img'); im.src = cardImage(k, w, h, false, false); im.width = Math.round(w); im.height = Math.round(h);
      if (k) { im.alt = ''; im.setAttribute('aria-hidden', 'true'); } else im.alt = 'Card 1 of the set: ' + game().title + ', ' + S.n + ' × ' + S.n; f.append(im); });
  }
  const segSet = (id, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === String(v))));
  function hbSteps(view) {
    $('hbSteps').querySelectorAll('li').forEach(li => { const on = li.dataset.s === (view === 'print' ? '2' : '1'); li.classList.toggle('on', on); if (on) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    $('hbStep3').textContent = 'Call the ' + HB_NOUN[hbKind()];
  }
  function hbRender() {
    const k = S.when, kind = hbKind(), P = pool(), n = S.n, N = NC();
    $('hbHol').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.k === k)));
    segSet('hbKind', kind);
    $('hbN').value = N; $('hbPrintN').textContent = N;
    const add = [hbOn('hbCallsOn') && 'call cards to cut out', hbOn('hbCallerOn') && (kind === 'blank' ? 'a word list' : 'a caller list')].filter(Boolean);
    $('hbWhat').textContent = N + (kind === 'blank' ? ' blank cards' : ' different cards') + (add.length ? ' · ' + add.join(' · ') : '');
    $('hbSize').querySelectorAll('button').forEach(b => { const v = +b.dataset.v, ok = kind === 'num' ? v === 5 : P.length >= hbNeed(v); b.setAttribute('aria-checked', String(v === n)); b.disabled = !ok;
      b.textContent = v + ' × ' + v + (v === 5 && S.free ? ' with FREE' : '');
      b.title = ok ? '' : kind === 'num' ? 'Number cards are 5 × 5: B 1–15, I 16–30, N 31–45, G 46–60, O 61–75'
        : 'A ' + v + ' × ' + v + ' card needs ' + hbNeed(v) + ' ' + HB_NOUN[kind] + '; ' + (kind === 'own' ? 'your list has ' : 'this set has ') + P.length; });
    /* v3: your own words — the list beside the choice; how many there are and how many a card needs */
    $('hbOwnBox').hidden = kind !== 'own';
    if (kind === 'own') { const ta = $('hbOwn'), c = $('hbOwnCnt'), short = P.length < hbNeed(n); if (document.activeElement !== ta) ta.value = S.hbOwnTxt || '';
      c.textContent = P.length + (P.length === 1 ? ' word' : ' words') + ' · a ' + n + ' × ' + n + ' card needs ' + hbNeed(n) + (short ? ' — add ' + (hbNeed(n) - P.length) + ' more or pick a smaller card' : '');
      c.className = 'hb-owncnt' + (short ? ' bad' : ''); }
    const z = HB_SETS[k], off = hbOff(); $('hbMore').hidden = kind === 'num' || kind === 'own'; $('hbPics').innerHTML = '';
    z.list.forEach(([w, ic]) => { const on = !off.includes(k + ':' + w.toLowerCase()), b = el('button', 'hb-pic'); b.type = 'button';
      b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Take “' + w + '” off the cards' : 'Put “' + w + '” back on the cards';
      b.innerHTML = hbSvg(ic) + '<span>' + escH(w) + '</span>'; b.addEventListener('click', () => hbToggle(k, w)); $('hbPics').append(b); });
    $('hbCnt').textContent = P.length + ' of ' + z.list.length + ' ' + HB_NOUN[kind] + (kind === 'blank' ? ' in the word list' : ' on the cards');
    hbSteps($('hbPrintV').hidden ? 'set' : 'print');
    hbFan();
  }
  function hbToggle(k, w) {
    const off = hbOff(), id = k + ':' + w.toLowerCase(), i = off.indexOf(id);
    if (i >= 0) off.splice(i, 1);
    else { if (pool().length - 1 < hbNeed(S.n)) { const m = $('hbMsg'); m.className = 'hb-msg bad'; m.textContent = 'A ' + S.n + ' × ' + S.n + ' card needs ' + hbNeed(S.n) + ' ' + HB_NOUN[hbKind()] + '. Pick a smaller card first.'; return; }
      off.push(id); }
    $('hbMsg').textContent = ''; hbBust(); save(); hbRender();
  }

  /* the print page: the small pages are drawn a few at a time, so the frame turns at once; a newer change stops an older drawing */
  let hbTok = 0;
  function hbPv() {
    const pages = hbPlan(), per = perPage(), [W, H] = hbWH(), kind = hbKind(), nC = pages.filter(p => p.t === 'cards').length, nK = pages.filter(p => p.t === 'calls').length;
    segSet('hbPer', per); segSet('hbPaper', S.paper === 'a4' ? 'a4' : 'letter'); segSet('hbInk', S.hbBW === true ? 'bw' : 'color');
    $('hbOptCalls').checked = hbOn('hbCallsOn'); $('hbOptCaller').checked = hbOn('hbCallerOn');
    $('hbOptCallerT').textContent = kind === 'blank' ? 'Word list' : 'Caller list';
    /* v3: what is on the card — the title (the teacher's own), the name line, FREE; how it looks — or, for blank cards, the frame */
    $('hbOptTitle').checked = sOn('sTitle'); $('hbOptName').checked = sOn('sName');
    const ti = $('hbTitle'); ti.placeholder = game0().title; ti.disabled = !sOn('sTitle'); if (document.activeElement !== ti) ti.value = game().title;
    const fr = $('hbOptFree'), noMid = S.n % 2 === 0; fr.checked = S.free && !noMid; fr.disabled = kind === 'num' || noMid;
    fr.parentElement.title = kind === 'num' ? 'A number card always has FREE in the middle, as in the hall' : noMid ? 'A ' + S.n + ' × ' + S.n + ' card has no middle square' : '';
    fr.parentElement.classList.toggle('off', fr.disabled);
    $('hbLookRow').hidden = kind === 'blank'; $('hbFrameRow').hidden = kind !== 'blank';
    segSet('hbLook', lookNow() === 'clean' ? 'clean' : 'round'); segSet('hbFrame', hbFrame());
    $('hbPvH').textContent = game().title + ' · ' + NC() + (kind === 'blank' ? ' blank cards' : kind === 'own' ? ' cards with your words' : ' cards with ' + HB_NOUN[kind]);
    $('hbPvSum').textContent = pages.length + ' pages: ' + nC + ' of cards, ' + per + ' to a page' + (nK ? ' · ' + nK + ' of call cards' : '') + (hbOn('hbCallerOn') ? (kind === 'blank' ? ' · the word list' : ' · the caller list') : '');
    $('hbDlN').textContent = pages.length; $('hbDlMsg').textContent = ''; $('hbDlMsg').className = 'hb-msg';
    const box = $('hbPages'), tok = ++hbTok, s = 300 / W; box.textContent = ''; box.style.setProperty('--par', W / H);
    const slots = pages.map((pg, i) => { const f = el('figure', 'hb-pg'), ph = el('div', 'hb-pgi'), c = el('figcaption'); c.textContent = (i + 1) + ' · ' + hbPgName(pg); f.append(ph, c); box.append(f); return ph; });
    let i = 0;
    const step = () => { if (tok !== hbTok) return; const t0 = performance.now();
      while (i < pages.length && performance.now() - t0 < 24) { const cv = hbPaint(pages[i], s); cv.setAttribute('aria-hidden', 'true'); slots[i].append(cv); i++; }
      if (i < pages.length) setTimeout(step, 0); };
    fontsReady().then(step);
  }
  function hbView(v) {
    const pr = v === 'print', show = $(pr ? 'hbPrintV' : 'hbSetV');
    $('hbSetV').hidden = pr; $('hbPrintV').hidden = !pr;
    show.classList.remove('hb-in'); void show.offsetWidth; show.classList.add('hb-in');
    hbSteps(v);
    if (pr) hbPv(); else { hbTok++; hbRender(); }
    const r = $('hb').getBoundingClientRect(); if (r.top < 0) $('hb').scrollIntoView({block: 'start'});
    $(pr ? 'hbBack' : 'hbPrint').focus({preventScroll: true});
  }
  function hbInit() {
    const hol = $('hbHol');
    HB_ORDER.forEach(k => { const b = el('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('role', 'radio'); b.innerHTML = hbSvg(HB_SETS[k].list[0][1]) + '<span>' + HB_SETS[k].label + '</span>';
      b.addEventListener('click', () => { S.when = k; S.hbPicked = true; hbBust(); if (hbKind() !== 'num' && pool().length < hbNeed(S.n)) S.n = 4; save(); hbRender(); }); hol.append(b); });
    HB_KINDS.forEach(([v, t]) => { const b = el('button'); b.type = 'button'; b.dataset.v = v; b.setAttribute('role', 'radio'); b.textContent = t;
      b.addEventListener('click', () => { const was = hbKind(); if (v === was) return;
        if (v === 'own' && !hbOwn().length) S.hbOwnTxt = hbList(S.when).map(([w]) => w).join('\n');   /* v3: the holiday's words to start from */
        if (v === 'num') { S.hbSz = S.n; S.n = 5; } else if (was === 'num') S.n = [3, 4, 5].includes(S.hbSz) ? S.hbSz : 4;
        S.hbKind = v; hbFreeSet(); hbBust(); if (v !== 'num' && pool().length < hbNeed(S.n)) S.n = 4; hbPerSet(); save(); hbRender(); }); $('hbKind').append(b); });
    const setN = v => { S.cards = Math.max(2, Math.min(60, Math.round(+v) || 30)); save(); hbRender(); };
    $('hbMinus').addEventListener('click', () => setN(NC() - 1)); $('hbPlus').addEventListener('click', () => setN(NC() + 1));
    $('hbN').addEventListener('change', e => setN(e.target.value));
    $('hbSize').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.disabled) return; S.n = +b.dataset.v; hbFreeSet(); if (hbKind() !== 'num') S.hbSz = S.n; save(); hbRender(); }));
    $('hbPrint').addEventListener('click', () => hbView('print'));
    $('hbBack').addEventListener('click', () => hbView('set'));
    $('hb').addEventListener('keydown', e => { if (e.key === 'Escape' && !$('hbPrintV').hidden) { e.preventDefault(); hbView('set'); } });
    const pv = f => () => { f(); save(); hbPv(); };
    $('hbPer').querySelectorAll('button').forEach(b => b.addEventListener('click', pv(() => { S.hbPer = +b.dataset.v; hbPerSet(); })));
    $('hbPaper').querySelectorAll('button').forEach(b => b.addEventListener('click', pv(() => { S.paper = b.dataset.v; S.paperSet = true; })));
    $('hbInk').querySelectorAll('button').forEach(b => b.addEventListener('click', pv(() => { S.hbBW = b.dataset.v === 'bw'; })));
    $('hbOptCalls').addEventListener('change', pv(() => { S.hbCallsOn = $('hbOptCalls').checked; }));
    $('hbOptCaller').addEventListener('change', pv(() => { S.hbCallerOn = $('hbOptCaller').checked; }));
    /* v3: the list of your own words; the keys stay in the field (the page has keys of its own) */
    let hbT1 = 0, hbT2 = 0; const soon = (f, t) => { clearTimeout(t); return setTimeout(f, 220); };
    const own = $('hbOwn');
    own.addEventListener('keydown', e => e.stopPropagation());
    own.addEventListener('input', () => { S.hbOwnTxt = own.value.slice(0, 4000); hbBust(); save(); hbT1 = soon(hbRender, hbT1); });
    $('hbOptTitle').addEventListener('change', pv(() => { S.sTitle = $('hbOptTitle').checked; }));
    $('hbOptName').addEventListener('change', pv(() => { S.sName = $('hbOptName').checked; }));
    $('hbOptFree').addEventListener('change', () => { const on = $('hbOptFree').checked, m = $('hbDlMsg');
      if (!on && pool().length < S.n * S.n) { $('hbOptFree').checked = true; m.className = 'hb-msg bad'; m.textContent = 'Without FREE a ' + S.n + ' × ' + S.n + ' card needs ' + S.n * S.n + ' ' + HB_NOUN[hbKind()] + '; this set has ' + pool().length + '.'; return; }
      S.hbFree = on; hbFreeSet(); save(); hbPv(); });
    const ti = $('hbTitle');
    ti.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });
    ti.addEventListener('input', () => { S.title = ti.value.slice(0, 40); S.titleFor = game0().title; save(); hbT2 = soon(hbPv, hbT2); });
    $('hbLook').querySelectorAll('button').forEach(b => b.addEventListener('click', pv(() => { S.look = b.dataset.v; })));
    $('hbFrame').querySelectorAll('button').forEach(b => b.addEventListener('click', pv(() => { S.hbFrame = b.dataset.v; })));
    $('hbDl').addEventListener('click', hbDownload);
    $('hbBoard').addEventListener('click', () => openProj());
    fontsReady().then(hbRender); hbRender();
  }
  setTimeout(hbInit, 0);
