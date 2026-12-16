  /* ══ Holiday Bingo v1 (12.12.2026) — the sister page of Classroom Bingo: the same engine, another screen (the author 12.12: «движок общий,
     а сам UI разный»). Print first: pick a holiday, how many children, print different picture cards and the call cards. The classroom
     tool stays in the page, hidden: the board and the files use it. Skeleton — dizajn/2026-12-12-holiday-bingo-skelet.md ══ */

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
    'hb-popper': ['M4 20l3.5 -10l6.5 6.5z', 'M13 8l1.5 -3', 'M16 11l3 -1.5', 'M15 7.5l3 -3', 'M11 4.5v.01', 'M19.5 7v.01', 'M20 13.5v.01', 'M17 16v.01']
  };
  Object.assign(ICO, HB_ICO);
  const HB_NEW = new Set(Object.keys(HB_ICO));
  const HB_FILL = {'hb-candy-cane': '#e4574c', 'hb-ornament': '#e4574c', 'hb-wreath': '#6cc08b', 'hb-santa-hat': '#e4574c', 'hb-mitten': '#8ec5f4',
    'hb-hat': '#9c6bd3', 'hb-scarf': '#e4574c', 'hb-gingerbread': '#d9a066', 'hb-lights': '#ffd24a', 'hb-bow': '#e4574c', 'hb-penguin': '#dfe5ec',
    'hb-igloo': '#dfe5ec', 'hb-globe': '#8ec5f4', 'hb-skate': '#8ec5f4', 'hb-party-hat': '#f5a04a', 'hb-popper': '#9c6bd3'};
  const HB_LINE = {snowflake: '#3b7dd8', wind: '#3b7dd8'};
  const hbLine = ic => HB_LINE[ic] || '';
  const hbFill = ic => hbLine(ic) ? '' : HB_FILL[ic] || V64PC[ic] || '';
  /* the cards and the call cards ask here how to color a picture: in color the body (or, for the old drawings, every path) takes its color */
  self.HBX = {get color() { return S.hbBW !== true; }, label: true, fill: hbFill, line: hbLine, only0: ic => HB_NEW.has(ic)};

  /* the three sets: what the printed sets of the season draw (research note 10.12, §3); no religious signs, as on Classroom Bingo */
  const HB_SETS = {
    xmas: {name: 'Christmas pictures', title: 'Christmas bingo', label: 'Christmas', list: [['Christmas tree', 'christmas-tree'], ['present', 'gift'], ['star', 'star'],
      ['bell', 'bell'], ['candle', 'candle'], ['candy cane', 'hb-candy-cane'], ['cookie', 'cookie'], ['gingerbread man', 'hb-gingerbread'], ['snowman', 'snowman'],
      ['snowflake', 'snowflake'], ['sleigh', 'sleigh'], ['reindeer', 'deer'], ['stocking', 'sock'], ['hot cocoa', 'mug'], ['Santa hat', 'hb-santa-hat'],
      ['ornament', 'hb-ornament'], ['wreath', 'hb-wreath'], ['bow', 'hb-bow'], ['lights', 'hb-lights'], ['mittens', 'hb-mitten'], ['hat', 'hb-hat'], ['scarf', 'hb-scarf'],
      ['penguin', 'hb-penguin'], ['snow globe', 'hb-globe'], ['house', 'home'], ['song', 'music'], ['candy', 'candy'], ['lollipop', 'lollipop'], ['cake', 'cake'],
      ['ice skates', 'hb-skate']]},
    winter: {name: 'Winter pictures', title: 'Winter bingo', label: 'Winter', list: [['snowman', 'snowman'], ['snowflake', 'snowflake'], ['sled', 'sleigh'],
      ['mittens', 'hb-mitten'], ['hat', 'hb-hat'], ['scarf', 'hb-scarf'], ['penguin', 'hb-penguin'], ['igloo', 'hb-igloo'], ['ice skates', 'hb-skate'], ['hot cocoa', 'mug'],
      ['snow globe', 'hb-globe'], ['tree', 'tree'], ['mountain', 'mountain'], ['cloud', 'cloud'], ['moon', 'moon'], ['star', 'star'], ['boots', 'shoe'], ['socks', 'sock'],
      ['candle', 'candle'], ['cookie', 'cookie'], ['house', 'home'], ['soup', 'soup'], ['wind', 'wind'], ['tea', 'cup']]},
    newyear: {name: 'New Year pictures', title: 'New Year bingo', label: 'New Year', list: [['clock', 'clock'], ['calendar', 'hb-calendar'], ['fireworks', 'hb-fireworks'],
      ['party hat', 'hb-party-hat'], ['confetti', 'hb-popper'], ['balloon', 'balloon'], ['star', 'star'], ['bell', 'bell'], ['cake', 'cake'], ['song', 'music'], ['moon', 'moon'],
      ['goal', 'trophy'], ['smile', 'mood-happy'], ['present', 'gift'], ['snowflake', 'snowflake'], ['snowman', 'snowman'], ['candle', 'candle'], ['cookie', 'cookie']]}
  };
  const HB_ORDER = ['xmas', 'winter', 'newyear'];
  const hbOff = () => Array.isArray(S.hbOff) ? S.hbOff : (S.hbOff = []);
  const hbList = k => HB_SETS[k].list.filter(([w]) => !hbOff().includes(k + ':' + w.toLowerCase()));
  /* the classroom page's own entries keep their other fields (the board's costume reads them); only the words and the pictures change */
  HB_ORDER.forEach(k => { const z = HB_SETS[k], h = HOL[k] || (HOL[k] = {}); z.list.forEach(([w, ic]) => { PIC[w.toLowerCase()] = ic; });
    h.name = z.name; h.title = z.title;
    Object.defineProperty(h, 'pics', {value: true, writable: true, configurable: true, enumerable: true});
    Object.defineProperty(h, 'items', {get() { return hbList(k).map(([w]) => ({a: w})); }, configurable: true, enumerable: true}); });
  const hbBust = () => { PK = ''; };

  /* the day decides the holiday until the teacher picks one (rule 20 of the common rules: the nearest holiday by the date) */
  const hbToday = () => { const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    return (m === 12 && day >= 26) || (m === 1 && day <= 7) ? 'newyear' : (m === 1 || m === 2) ? 'winter' : 'xmas'; };
  { const q = new URLSearchParams(location.search), a = {xmas: 'xmas', christmas: 'xmas', winter: 'winter', newyear: 'newyear'}[q.get('hol') || q.get('g') || ''];
    if (a) { S.when = a; S.hbPicked = true; }
    else if (!(S.hbPicked && HB_ORDER.includes(S.when))) S.when = hbToday(); }
  S.game = 'hol'; S.who = 'k2'; S.mk = 'print'; S.title = ''; S.pins = []; S.free = true;
  if (S.cfor === 'pairs' || S.cfor === 'teams') S.cfor = 'one';
  if (!S.hbN) { S.n = 4; S.hbN = 1; }
  if (![3, 4, 5].includes(S.n)) S.n = 4;
  S.style = 'standard'; hbBust();

  const hbNeed = n => n * n - (n % 2 ? 1 : 0);
  const hbSvg = ic => { if (!ICO[ic]) return ''; const c = self.HBX.color, f = c && hbFill(ic), l = c && hbLine(ic);
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[ic].map((d, j) => '<path d="' + d + '"' + (f && (j === 0 || !HB_NEW.has(ic)) ? ' style="fill:' + f + '"' : l ? ' style="stroke:' + l + '"' : '') + '/>').join('') + '</svg>'; };
  function hbIcon(x, ic, X, Y, sz, lw) {
    const sc = sz / 24, f = self.HBX.color && hbFill(ic); x.save(); x.translate(X, Y); x.scale(sc, sc);
    x.strokeStyle = (self.HBX.color && hbLine(ic)) || INK; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
    ICO[ic].forEach((d, j) => { const p = new Path2D(d); if (f && (j === 0 || !HB_NEW.has(ic))) { x.fillStyle = f; x.fill(p); } x.stroke(p); }); x.restore();
  }

  /* the call cards: the pictures of the set with their names, twenty to a page, to cut apart and draw from a hat (research note 10.12) */
  function hbCalls(doc, W, H) {
    const P = pool(), cols = 4, rows = 5, per = cols * rows, M = 30, top = 70, tw = (W - 2 * M) / cols, th = (H - top - M) / rows, s = PX;
    for (let p = 0; p * per < P.length; p++) {
      doc.addPage();
      const cv = document.createElement('canvas'); cv.width = Math.round(W * s); cv.height = Math.round(H * s); const x = cv.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
      x.fillStyle = INK; x.font = '800 ' + 20 * s + 'px "Bricolage Grotesque", Inter, Arial, sans-serif'; x.fillText('Call cards · ' + game().title, M * s, 42 * s);
      x.font = '500 ' + 10 * s + 'px Inter, Arial, sans-serif'; x.fillStyle = GREY;
      x.fillText('Cut along the dashed lines, put the cards in a hat and draw one at a time. ' + P.length + ' pictures in all.', M * s, 58 * s);
      P.slice(p * per, p * per + per).forEach((it, i) => {
        const cx = (M + (i % cols) * tw) * s, cy = (top + Math.floor(i / cols) * th) * s, cw = tw * s, ch = th * s, ic = picOf(it.a), sz = Math.min(cw, ch) * .56;
        x.setLineDash([4 * s, 4 * s]); x.strokeStyle = '#b8c0bb'; x.lineWidth = .8 * s; x.strokeRect(cx, cy, cw, ch); x.setLineDash([]);
        if (ic && ICO[ic]) hbIcon(x, ic, cx + (cw - sz) / 2, cy + ch * .1, sz, 1.6);
        let fs = 14 * s; const fam = 'px Andika, Lexend, Arial, sans-serif'; x.font = '700 ' + fs + fam;
        while (fs > 7 * s && x.measureText(it.a).width > cw * .88) { fs *= .92; x.font = '700 ' + fs + fam; }
        x.fillStyle = INK; x.textAlign = 'center'; x.fillText(it.a, cx + cw / 2, cy + ch * .86); x.textAlign = 'left';
      });
      doc.addImage(cv.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, W, H);
    }
  }
  async function hbPdf() {
    await fontsReady();
    const doc = newDoc(), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), per = perPage(), N = NC(), L = sheetLayout(per, W, H);
    for (let k = 0; k < N; k++) {
      const j = k % per; if (k > 0 && j === 0) doc.addPage();
      const [X, Y, w, h] = L[j]; doc.addImage(cardImage(k, w, h, per === 1, false), 'JPEG', X, Y, w, h);
      if (j === per - 1 || k === N - 1) { doc.setDrawColor(190); doc.setLineDashPattern([3, 3], 0); cutLines(per, (a, b, c, d) => doc.line(a, b, c, d), W, H); doc.setLineDashPattern([], 0); doc.setDrawColor(0); }
    }
    hbCalls(doc, W, H);
    buildCaller(doc);
    return doc.output('blob');
  }
  async function hbDownload() {
    const m = $('hbMsg'), b = $('hbPrint');
    if (!window.jspdf) { m.className = 'hb-msg bad'; m.textContent = 'The PDF maker did not load. Check the connection and try again.'; return; }
    b.disabled = true; m.className = 'hb-msg'; m.textContent = 'Making the file…';
    try {
      const blob = await hbPdf(), name = slug() + '-' + NC() + '-cards.pdf', url = URL.createObjectURL(blob), a = el('a');
      a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      m.className = 'hb-msg ok'; m.textContent = 'Downloading: ' + name; S.dlN = NC(); save();
    } catch (e) { m.className = 'hb-msg bad'; m.textContent = 'That file could not be made. Try again.'; }
    b.disabled = false;
  }

  /* the screen */
  function hbFan() {
    const f = $('hbFan'); if (!f) return; const per = perPage(), L = sheetLayout(per), [, , w, h] = L[0]; f.textContent = ''; f.style.setProperty('--ar', w / h);
    [1, 2, 0].forEach(k => { const im = el('img'); im.src = cardImage(k, w, h, false, false); im.width = Math.round(w); im.height = Math.round(h);
      if (k) { im.alt = ''; im.setAttribute('aria-hidden', 'true'); } else im.alt = 'Card 1 of the set: ' + game().title + ', ' + S.n + ' × ' + S.n; f.append(im); });
  }
  function hbRender() {
    const k = S.when, P = pool(), n = S.n, N = NC(), per = perPage();
    $('hbHol').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.k === k)));
    $('hbN').value = N; $('hbPrintN').textContent = N;
    $('hbWhat').textContent = 'PDF · ' + N + ' different cards, ' + per + ' to a page · call cards to cut out · a caller list';
    $('hbSize').querySelectorAll('button').forEach(b => { const v = +b.dataset.n, ok = P.length >= hbNeed(v); b.setAttribute('aria-checked', String(v === n)); b.disabled = !ok;
      b.title = ok ? '' : 'A ' + v + ' × ' + v + ' card needs ' + hbNeed(v) + ' pictures; this set has ' + P.length; });
    $('hbInk').querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String((b.dataset.v === 'bw') === (S.hbBW === true))));
    const z = HB_SETS[k], off = hbOff(); $('hbPics').innerHTML = '';
    z.list.forEach(([w, ic]) => { const on = !off.includes(k + ':' + w.toLowerCase()), b = el('button', 'hb-pic'); b.type = 'button';
      b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Take “' + w + '” off the cards' : 'Put “' + w + '” back on the cards';
      b.innerHTML = hbSvg(ic) + '<span>' + escH(w) + '</span>'; b.addEventListener('click', () => hbToggle(k, w)); $('hbPics').append(b); });
    $('hbCnt').textContent = P.length + ' of ' + z.list.length + ' pictures on the cards';
    hbFan();
  }
  function hbToggle(k, w) {
    const off = hbOff(), id = k + ':' + w.toLowerCase(), i = off.indexOf(id);
    if (i >= 0) off.splice(i, 1);
    else { if (pool().length - 1 < hbNeed(S.n)) { const m = $('hbMsg'); m.className = 'hb-msg bad'; m.textContent = 'A ' + S.n + ' × ' + S.n + ' card needs ' + hbNeed(S.n) + ' pictures. Pick a smaller card first.'; return; }
      off.push(id); }
    $('hbMsg').textContent = ''; hbBust(); save(); hbRender();
  }
  function hbInit() {
    const hol = $('hbHol');
    HB_ORDER.forEach(k => { const b = el('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('role', 'radio'); b.innerHTML = hbSvg(HB_SETS[k].list[0][1]) + '<span>' + HB_SETS[k].label + '</span>';
      b.addEventListener('click', () => { S.when = k; S.hbPicked = true; if (pool().length < hbNeed(S.n)) S.n = 4; hbBust(); save(); hbRender(); }); hol.append(b); });
    const setN = v => { S.cards = Math.max(2, Math.min(60, Math.round(+v) || 30)); save(); hbRender(); };
    $('hbMinus').addEventListener('click', () => setN(NC() - 1)); $('hbPlus').addEventListener('click', () => setN(NC() + 1));
    $('hbN').addEventListener('change', e => setN(e.target.value));
    $('hbSize').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.disabled) return; S.n = +b.dataset.n; S.free = true; save(); hbRender(); }));
    $('hbInk').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.hbBW = b.dataset.v === 'bw'; save(); hbRender(); }));
    $('hbPrint').addEventListener('click', hbDownload);
    $('hbBoard').addEventListener('click', () => openProj());
    fontsReady().then(hbRender); hbRender();
  }
  setTimeout(hbInit, 0);

