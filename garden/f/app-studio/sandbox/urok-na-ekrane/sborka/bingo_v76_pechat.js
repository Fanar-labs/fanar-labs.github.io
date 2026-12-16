  /* ══ v76 (12.12): the print page — the second page of the cover's frame. The print page of Holiday Bingo v4, which the author praised
     («все страницы видны разом… call cards, и word list, и name… и download»), on every set of this page. The cover keeps ONE button,
     «Make the cards →», with «Students − 30 +» beside it; the button turns the frame: every page of the file small on the left, on the right —
     the frame, the card, cards per page, paper, colors, what goes in the file, «⬇ Download PDF · N pages». The preparation screen keeps
     the words; its «⬇ Make the cards · PDF» is «Print the cards →» to the same page: one print action on the page.
     Map and recipe — dizajn/2026-12-12-holiday-pechat-dlya-classroom.md; decisions — dizajn/2026-12-12-bingo-v75-prohod-avtora.md ══ */
  let V76P = false, V76FROM = 'cover', V76D = 0, V76TOK = 0, V76SIG = '', V76MSIG = '';
  const v76Here = () => V76P && V62ON && !live && !!document.querySelector('#pCenter .v76pp');

  /* the frame: a shelf of the designs of the blank cards for this grade (a holiday set — the holidays), «Plain» first; its own field, not S.tpl */
  const v76Shelf = () => S.game === 'hol' ? 'hol' : ['k2', 'g35', 'g612'].includes(S.who) ? S.who : 'g35';
  const v76Frames = () => ['plain'].concat(v73List(v76Shelf()).filter(id => id !== 'plain'));
  const v76Fr = () => v76Frames().includes(S.v76fr) ? S.v76fr : v73List(v76Shelf())[0] || 'plain';
  /* the colors: the frame's own · a color for each card · black for a copier. V73.pal knows only its HUES, 'black' and '' */
  const V76INK = [['one', 'One color', 'Every card in the colors of its frame'], ['each', 'A color each', 'Card 1 red, card 2 orange, card 3 yellow… — the cards differ at a glance'], ['bw', 'Black and white', 'Black ink only: for a copier']];
  const v76Ink = () => V76INK.some(x => x[0] === S.v76ink) ? S.v76ink : 'one';
  const v76Col = k => { const i = v76Ink(), H = Object.keys(V73.HUES); return i === 'bw' ? 'black' : i === 'each' ? H[k % H.length] : ''; };
  const v76Edge = k => { const c = v76Col(k); return c === 'black' ? '#111111' : c ? V73.HUES[c] : v70Fr(0); };   /* Plain: a thin edge in the card's color */
  const v76Rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };   /* the pen of the blank cards: the same pattern */
  /* a filled card in its frame — only when this page draws (V76D); the blank-card window, the picture of card 1 and the rest stay as they were */
  { const d0 = drawCard; drawCard = function (x, k, X, Y, W, H) {
      if (V72) return d0.apply(this, arguments);
      if (!V76D) return d0.apply(this, arguments);
      const fr = v76Fr(), m = Math.min(W, H), a = Array.from(arguments); let R;
      x.save(); x.fillStyle = '#ffffff'; x.fillRect(X, Y, W, H); x.lineJoin = 'round'; x.lineCap = 'round';
      if (fr === 'plain' || !V73.D[fr]) { const b = m * .045; x.strokeStyle = v76Edge(k); x.lineWidth = b * .46; rrect(x, X + b * .5, Y + b * .5, W - b, H - b, b * .9); x.stroke();
        R = [X + b * 1.35, Y + b * 1.35, W - b * 2.7, H - b * 2.7]; }
      else { const d = V73.D[fr], b = m * (W > H ? .07 : .06); R = d.f(x, [X + b * .05, Y + b * .05, W - b * .1, H - b * .1], b, V73.pal(d, v76Col(k)), v76Rng(11)); }
      x.restore(); a[2] = R[0]; a[3] = R[1]; a[4] = R[2]; a[5] = R[3]; return d0.apply(this, a); }; }

  /* the file, page by page — one list makes the small pages on the screen and the PDF: what you see is what you print */
  const v76On = k => S[k] !== false;   /* v76calls, v76caller: on until the teacher takes them off */
  const v76WH = () => S.paper === 'a4' ? [595.28, 841.89] : [612, 792];
  const V76CALLS = 20;
  const v76Clue = it => it.cs ? it.cs.filter((_, j) => j % 2 === 0).join(' / ') : it.c || '';   /* what the teacher reads; several — as on the caller sheet */
  const v76Kind = () => { const P = pool(); return game().pics && P.some(it => picOf(it.a)) ? 'pics' : P.some(it => it.c || it.cs) ? 'clue' : 'word'; };
  const v76Noun = () => v76Kind() === 'pics' ? 'pictures' : 'words';
  const v76CallerCols = n => v76Kind() === 'clue' ? 1 : n > 40 ? 3 : 2;
  const v76CallerPer = () => v76CallerCols(pool().length) * 36;   /* a long list of clues takes a second page, its letters stay readable */
  function v76Plan() {
    const per = perPage(), N = NC(), P = pool(), out = [], cp = v76CallerPer();
    for (let k = 0; k < N; k += per) out.push({t: 'cards', a: k, b: Math.min(N, k + per)});
    if (v76On('v76calls')) for (let i = 0; i < P.length; i += V76CALLS) out.push({t: 'calls', a: i, b: Math.min(P.length, i + V76CALLS)});
    if (v76On('v76caller')) for (let i = 0; i < P.length; i += cp) out.push({t: 'caller', a: i, b: Math.min(P.length, i + cp)});
    return out;
  }
  const v76PgName = pg => pg.t === 'cards' ? (pg.b - pg.a > 1 ? 'cards ' + (pg.a + 1) + '–' + pg.b : 'card ' + pg.b) : pg.t === 'calls' ? 'call cards' : 'caller list';
  const v76Fam = () => lookNow() === 'round' ? (v60Andika() ? 'px Andika, Lexend, Arial, sans-serif' : 'px Lexend, Arial, sans-serif') : 'px Inter, Arial, sans-serif';
  const V76DISP = 'px "Bricolage Grotesque", Inter, Arial, sans-serif', V76TXT = 'px Inter, Arial, sans-serif';
  const v76Wrap = (x, t, maxW) => { const out = []; let ln = ''; String(t).split(/\s+/).forEach(w => { const tt = ln ? ln + ' ' + w : w; if (ln && x.measureText(tt).width > maxW) { out.push(ln); ln = w; } else ln = tt; }); if (ln) out.push(ln); return out; };
  const v76Fit = (x, t, wt, fs, min, fam, maxW) => { x.font = wt + fs + fam; while (fs > min && x.measureText(t).width > maxW) { fs *= .92; x.font = wt + fs + fam; } return fs; };
  function v76Head(x, s, M, title, sub) {
    x.fillStyle = INK; x.textAlign = 'left'; v76Fit(x, title, '800 ', 20 * s, 12 * s, V76DISP, x.canvas.width - 2 * M * s); x.fillText(title, M * s, 42 * s);
    v76Fit(x, sub, '500 ', 10 * s, 7 * s, V76TXT, x.canvas.width - 2 * M * s); x.fillStyle = GREY; x.fillText(sub, M * s, 58 * s);
  }
  function v76Pic(x, a, X, Y, sz, lw) {   /* the picture of a word as on the card: the teacher's own, a color, or a drawing of the page */
    const ic = picOf(a); if (!ic) return false;
    if (ic.slice(0, 4) === 'own:') { const im = V71IM[ic.slice(4)]; if (!im || !im.naturalWidth) return false;
      const z = Math.min(sz / im.naturalWidth, sz / im.naturalHeight), w = im.naturalWidth * z, h = im.naturalHeight * z; x.drawImage(im, X + (sz - w) / 2, Y + (sz - h) / 2, w, h); return true; }
    if (ic[0] !== '#' && !ICO[ic]) return false;
    const sc = sz / 24; x.save(); x.translate(X, Y); x.scale(sc, sc); x.strokeStyle = INK; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
    if (ic[0] === '#') { const c = new Path2D('M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0'); x.fillStyle = ic; x.fill(c); x.lineWidth = 1.1; x.stroke(c); } else ICO[ic].forEach(d => x.stroke(new Path2D(d)));
    x.restore(); return true;
  }
  /* the call cards: twenty to a page, to cut apart and draw from a hat — a picture with its word, the clue over its word, or the word */
  function v76CallsPaint(x, W, H, s, a, b) {
    const P = pool(), kind = v76Kind(), cols = 4, rows = 5, M = 30, top = 70, tw = (W - 2 * M) / cols, th = (H - top - M) / rows, fam = v76Fam();
    v76Head(x, s, M, 'Call cards · ' + game().title, (kind === 'clue' ? 'Cut along the dashed lines and draw one at a time. Read the clue; the students find the word. ' : 'Cut along the dashed lines, put the cards in a hat and draw one at a time. ') + P.length + ' ' + v76Noun() + ' in all.');
    P.slice(a, b).forEach((it, i) => {
      const cx = (M + (i % cols) * tw) * s, cy = (top + Math.floor(i / cols) * th) * s, cw = tw * s, ch = th * s, cl = v76Clue(it), sz = Math.min(cw, ch) * .56;
      x.setLineDash([4 * s, 4 * s]); x.strokeStyle = '#b8c0bb'; x.lineWidth = .8 * s; x.strokeRect(cx, cy, cw, ch); x.setLineDash([]);
      x.fillStyle = INK; x.textAlign = 'center';
      if (kind === 'pics' && v76Pic(x, it.a, cx + (cw - sz) / 2, cy + ch * .1, sz, 1.6)) { v76Fit(x, it.a, '700 ', 14 * s, 7 * s, fam, cw * .88); x.fillStyle = INK; x.fillText(it.a, cx + cw / 2, cy + ch * .86); }
      else if (cl) {   /* the clue to read out, the word under it */
        let fs = 11 * s, L = [];
        do { x.font = '500 ' + fs + V76TXT; L = v76Wrap(x, cl, cw * .86); if (L.length > 4) fs *= .9; } while (L.length > 4 && fs > 6.5 * s);
        const L5 = L.slice(0, 5), y0 = cy + ch * .4 - L5.length * fs * .6;   /* the clue in the middle of the room over the word */
        x.fillStyle = GREY; L5.forEach((t, j) => x.fillText(t, cx + cw / 2, y0 + fs * (.85 + j * 1.2)));
        v76Fit(x, it.a, '700 ', 17 * s, 8 * s, fam, cw * .86); x.fillStyle = INK; x.fillText(it.a, cx + cw / 2, cy + ch * .84); }
      else { const fs = v76Fit(x, it.a, '700 ', 22 * s, 8 * s, fam, cw * .84); x.fillText(it.a, cx + cw / 2, cy + ch / 2 + fs * .34); }
      x.textAlign = 'left';
    });
  }
  /* the caller list: everything in the set with a box to tick, A to Z so it is found fast; the clues in a column of their own */
  function v76CallerPaint(x, W, H, s, a, b) {
    const P = pool(), kind = v76Kind(), M = 34, top = 80, fam = v76Fam(), clues = kind === 'clue';
    v76Head(x, s, M, 'Caller list · ' + game().title, 'Tick each one as you call it. Check a winning card against the ticks. ' + P.length + ' ' + v76Noun() + ' in all.');
    const L = P.slice().sort((p, q) => p.a.localeCompare(q.a, 'en', {numeric: true, sensitivity: 'base'})).slice(a, b), cols = v76CallerCols(P.length), rows = Math.ceil(L.length / cols), cw = (W - 2 * M) / cols, rh = Math.min(40, (H - top - M) / rows);
    const tick = (bx, by, sz) => { x.strokeStyle = INK; x.lineWidth = 1 * s; x.strokeRect(bx, by, sz, sz); };
    L.forEach((it, i) => {
      const c = Math.floor(i / rows), r = i % rows, bx = (M + c * cw) * s, by = (top + r * rh) * s, h = rh * s, sz = Math.min(13 * s, h * .5);
      tick(bx, by + (h - sz) / 2, sz); let tx = bx + sz + 10 * s;
      if (kind === 'pics') { const isz = h * .78; if (v76Pic(x, it.a, tx, by + (h - isz) / 2, isz, 1.6)) tx += isz + 8 * s; }
      x.fillStyle = INK; x.font = '700 ' + Math.min(15 * s, h * .45) + fam; x.fillText(it.a, tx, by + h * .64);
      const cl = clues && v76Clue(it);
      if (cl) { const ax = tx + Math.max(x.measureText(it.a).width + 14 * s, 150 * s), mw = bx + (cw - 18) * s - ax;
        v76Fit(x, cl, '500 ', Math.min(12 * s, h * .4), 6 * s, V76TXT, mw); x.fillStyle = GREY; x.fillText(cl, ax, by + h * .64); }
      x.strokeStyle = '#e1e5e2'; x.lineWidth = .6 * s; x.beginPath(); x.moveTo(bx, by + h); x.lineTo(bx + (cw - 14) * s, by + h); x.stroke();
    });
  }
  /* one page as a picture, s pixels to the point: the small pages on the screen, the call and caller pages of the PDF */
  function v76Paint(pg, s) {
    const [W, H] = v76WH(), cv = document.createElement('canvas'); cv.width = Math.round(W * s); cv.height = Math.round(H * s);
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); V76D++;
    try {
      if (pg.t === 'cards') {
        const per = perPage(), L = sheetLayout(per, W, H);
        for (let k = pg.a; k < pg.b; k++) { const [X, Y, w, h] = L[k - pg.a]; drawCard(x, k, X * s, Y * s, w * s, h * s, per === 1, false); }
        x.save(); x.strokeStyle = '#bebebe'; x.lineWidth = Math.max(1, .8 * s); x.setLineDash([3 * s, 3 * s]);
        cutLines(per, (a, b, c, d) => { x.beginPath(); x.moveTo(a * s, b * s); x.lineTo(c * s, d * s); x.stroke(); }, W, H); x.restore();
      } else if (pg.t === 'calls') v76CallsPaint(x, W, H, s, pg.a, pg.b);
      else v76CallerPaint(x, W, H, s, pg.a, pg.b);
    } finally { V76D--; }
    return cv;
  }
  async function v76Pdf() {
    await fontsReady();
    const doc = newDoc(), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), per = perPage(), L = sheetLayout(per, W, H), pages = v76Plan(); V76D++;
    try {
      pages.forEach((pg, i) => {
        if (i) doc.addPage();
        if (pg.t === 'cards') {   /* each card its own picture, the cut lines as lines */
          for (let k = pg.a; k < pg.b; k++) { const [X, Y, w, h] = L[k - pg.a]; doc.addImage(cardImage(k, w, h, per === 1, false), 'JPEG', X, Y, w, h); }
          doc.setDrawColor(190); doc.setLineDashPattern([3, 3], 0); cutLines(per, (a, b, c, d) => doc.line(a, b, c, d), W, H); doc.setLineDashPattern([], 0); doc.setDrawColor(0);
        } else doc.addImage(v76Paint(pg, PX).toDataURL('image/jpeg', .9), 'JPEG', 0, 0, W, H);
      });
    } finally { V76D--; }
    return {blob: doc.output('blob'), pages: pages.length};
  }
  /* Download: the page's own way to save (saveFile), then what Download of the old window did — step 2 is done, Play opens */
  async function v76Download() {
    const m = $('v76Msg'), b = $('v76Dl'), pm = $('pdfMsg'); if (!m || !b || b.disabled) return;
    if (!window.jspdf) { m.className = 'v76msg bad'; m.textContent = 'The PDF maker did not load. Check the connection and try again.'; return; }
    b.disabled = true; m.className = 'v76msg'; m.textContent = 'Making the file…';
    try {
      const r = await v76Pdf(), name = slug() + '-' + NC() + '-cards.pdf';
      pm.className = 'msg'; pm.textContent = ''; await saveFile(name, r.blob);
      const ok = pm.classList.contains('ok'), said = pm.textContent; pm.className = 'msg'; pm.textContent = '';   /* the message is ours; the old window's line stays empty */
      if (!ok) { m.className = 'v76msg' + (/not available/.test(said) ? ' bad' : ''); m.textContent = said || 'Not saved.'; }
      else {
        m.className = 'v76msg ok'; m.textContent = said + ' · ' + r.pages + (r.pages === 1 ? ' page, ' : ' pages, ') + (r.blob.size / 1048576).toFixed(1) + ' MB';
        if (S.mk === 'write') { S.mk = 'print'; S.blank = false; fresh(); }   /* printed cards are filled cards: the board checks them by number */
        markStep('print'); S.dlSig = coreSig(); S.dlN = NC(); S.dlG = gkey(); S.v57how = 'pdf'; save(); leadRender();
      }
    } catch (e) { m.className = 'v76msg bad'; m.textContent = 'That file could not be made. Try again.'; }
    b.disabled = v71Short();
  }

  /* the page: built once, then only brought up to date — a redraw of the board keeps the focus and the scroll of the pages */
  const v76Seg = (key, list, label, fn) => { const g = el('div', 'v76seg'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label);
    list.forEach(([v, t, tip]) => { const b = v57Btn(t, key + v, () => fn(v)); b.dataset.v = String(v); b.setAttribute('role', 'radio'); if (tip) b.title = tip; g.append(b); }); return g; };
  const v76Row = (name, body, cls) => { const r = el('div', 'v76row' + (cls ? ' ' + cls : '')), l = el('span', 'v76lab', name); r.append(l); [].concat(body).forEach(x => r.append(x)); return r; };
  const v76Ck = (id, label, tip, fn) => { const l = el('label', 'v76ck'), i = el('input'); i.type = 'checkbox'; i.id = id; l.title = tip; i.addEventListener('change', () => { fn(i.checked); save(); v76Pv(); }); l.append(i, el('span', '', label)); return l; };
  const v76Set = fn => { fn(); save(); v76Pv(); };
  function v76Build() {
    const w = el('div', 'v76pp'); w.id = 'v76pp';
    /* the top: back, the set, what is in the file */
    const top = el('div', 'v76top'), back = v57Btn('← Back to the set', 'v76back', v76Back, 'v76back'); back.id = 'v76Back'; back.title = 'Back to the game and its rules (Esc)';
    const h = el('h2'); h.id = 'v76H'; const sum = el('p', 'v76sum'); sum.id = 'v76Sum'; top.append(back, h, sum);
    /* the pages */
    const main = el('div', 'v76main'), pages = el('div', 'v76pages'); pages.id = 'v76Pages'; pages.setAttribute('role', 'group'); pages.setAttribute('aria-label', 'The pages of the file'); pages.tabIndex = 0;
    /* the panel: the name of a row on the left, its choices on the right */
    const pan = el('div', 'v76panel');
    const fr = el('div', 'v76fr'); fr.id = 'v76Fr'; fr.setAttribute('role', 'group'); fr.setAttribute('aria-label', 'Frame');
    const size = v76Seg('v76n', SIZES.map(([v, l]) => [v, l]), 'Card', v => v71Size(v)); size.id = 'v76N';
    const free = v57Btn('★ FREE', 'v76free', () => v71Swap(), 'v76free'); free.id = 'v76Free';
    const card = el('div', 'v76cardb'); card.append(size, free);
    const per = v76Seg('v76per', [[1, '1', 'One large card on a page — the youngest'], [2, '2'], [4, '4'], [6, '6', 'Least paper']], 'Cards per page', v => v76Set(() => { S.style = 'custom'; S.per = v; })); per.id = 'v76Per';
    const paper = v76Seg('v76pa', [['letter', 'US Letter', 'The United States and Canada'], ['a4', 'A4', 'Most of the world']], 'Paper', v => v76Set(() => { S.paper = v; S.paperSet = true; })); paper.id = 'v76Paper';
    const ink = v76Seg('v76ink', V76INK, 'Colors', v => v76Set(() => { S.v76ink = v; })); ink.id = 'v76Ink';
    const files = [v76Ck('v76OptCalls', 'Call cards to cut out', 'Twenty to a page: cut them apart and draw from a hat', v => { S.v76calls = v; }),
      v76Ck('v76OptCaller', 'Caller list', 'Everything in the set with a box to tick, A to Z', v => { S.v76caller = v; }),
      v76Ck('v76OptName', 'Name line', 'A line for the student’s name on every card', v => { S.sName = v; })];
    const dw = el('div', 'v76dlw'), dl = el('button', 'v76dl'); dl.type = 'button'; dl.id = 'v76Dl'; dl.dataset.v55 = 'v76dl';
    dl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 11l5 5l5 -5"/><path d="M12 4v12"/></svg><span>Download PDF · <span id="v76DlN">1</span> <span id="v76DlP">pages</span></span>';
    dl.addEventListener('click', e => { e.stopPropagation(); v76Download(); });
    const msg = el('p', 'v76msg'); msg.id = 'v76Msg'; msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite'); dw.append(dl, msg);
    const words = v57Btn('', 'v76words', v76Words, 'v76words'); words.id = 'v76Words'; words.title = 'The list of the set: change a word, add or take one off';
    pan.append(v76Row('Frame', fr, 'v76wide'), v76Row('Card', card), v76Row('Cards per page', per), v76Row('Paper', paper), v76Row('Colors', ink), v76Row('In the file', files), dw, words);
    main.append(pages, pan); w.append(top, main);
    return w;
  }
  function v76Shelves() {   /* the small frames, drawn by the pen of the blank cards; redrawn when the size or the colors change */
    const box = $('v76Fr'), cur = v76Fr(), L = v76Frames(), ink = v76Ink(), col = ink === 'bw' ? 'black' : ink === 'each' ? Object.keys(V73.HUES)[0] : '';
    const sig = JSON.stringify([L, col, S.n, hasFree(), v76Edge(0), lookNow()]);
    if (sig !== V76MSIG || box.children.length !== L.length) { V76MSIG = sig; box.textContent = '';
      L.forEach(id => { const nm = id === 'plain' ? 'Plain' : V73.D[id].n, b = v57Btn('', 'v76fr-' + id, () => v76Set(() => { S.v76fr = id; }));
        b.dataset.v = id; b.title = nm; b.setAttribute('aria-label', nm);
        const W = 108, H = 96, z = Math.min(3, Math.max(2, window.devicePixelRatio || 1)), cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = W * z; cv.height = H * z; x.scale(z, z); cv.setAttribute('aria-hidden', 'true');
        const o = {d: id, col, sq: lookNow() === 'grid' ? 'square' : 'round', n: S.n, free: hasFree(), t: '', l: S.n === 5, nm: false, mini: true};   /* the squares as the card draws them for this grade */
        if (id === 'plain') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.strokeStyle = v76Edge(0); x.lineWidth = 2.4; rrect(x, 3, 3, W - 6, H - 6, 6); x.stroke(); V73.card(x, 8, 8, W - 16, H - 16, o); }
        else V73.card(x, 1, 1, W - 2, H - 2, o);
        b.append(cv); box.append(b); }); }
    box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === cur)));
  }
  function v76Pv() {   /* the panel as the settings are now; the small pages again only when the file has changed */
    const w = document.querySelector('#pCenter .v76pp'); if (!w) return;
    const g = game(), P = pool(), N = NC(), per = perPage(), pages = v76Plan(), [W, H] = v76WH(), short = v71Short(), k = need();
    const nC = pages.filter(p => p.t === 'cards').length, nK = pages.filter(p => p.t === 'calls').length, nL = pages.filter(p => p.t === 'caller').length;
    $('v76H').textContent = g.title + ' · ' + N + (N === 1 ? ' card' : ' cards');
    const forW = S.cfor === 'pairs' ? ' · a card for each pair of the ' + S.cards + ' students' : S.cfor === 'teams' ? ' · a card for each team of ' + S.team + ', ' + S.cards + ' students' : '';
    $('v76Sum').textContent = pages.length + (pages.length === 1 ? ' page: ' : ' pages: ') + nC + ' of cards, ' + per + ' to a page' + (nK ? ' · ' + nK + ' of call cards' : '') + (nL ? ' · the caller list' : '') + forW;
    v76Shelves();
    $('v76N').querySelectorAll('button[data-v]').forEach(b => { const v = +b.dataset.v, m = v71M(v), no = P.length < m; b.setAttribute('aria-checked', String(v === S.n)); b.disabled = no && v !== S.n;
      b.title = no ? 'A ' + v + ' × ' + v + ' card takes ' + m + ' words, the list has ' + P.length : 'A ' + v + ' × ' + v + ' card: ' + m + ' words on each'; });
    { const f = $('v76Free'), odd = S.n % 2 === 1; f.disabled = !odd; f.setAttribute('aria-pressed', String(odd && !!S.free)); f.title = !odd ? 'A 4 × 4 card has no middle square' : S.free ? 'The middle square is FREE on every card. A click puts a word there' : 'Makes the middle square FREE on every card'; }
    const seg = (id, v) => $(id).querySelectorAll('button[data-v]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === String(v))));
    seg('v76Per', per); seg('v76Paper', S.paper === 'a4' ? 'a4' : 'letter'); seg('v76Ink', v76Ink());
    $('v76OptCalls').checked = v76On('v76calls'); $('v76OptCaller').checked = v76On('v76caller'); $('v76OptName').checked = sOn('sName');
    $('v76DlN').textContent = pages.length; $('v76DlP').textContent = pages.length === 1 ? 'page' : 'pages';
    const dl = $('v76Dl'), m = $('v76Msg'); dl.disabled = short;
    if (short) { m.className = 'v76msg bad'; m.textContent = 'A ' + S.n + ' × ' + S.n + ' card takes ' + k + ' words, the list has ' + P.length + ': pick a smaller card or add words'; }
    else if (m.classList.contains('bad') && /card takes/.test(m.textContent)) { m.className = 'v76msg'; m.textContent = ''; }
    $('v76Words').textContent = '✎ ' + P.length + (P.length === 1 ? ' word' : g.pics ? ' words and pictures' : ' words');
    /* the small pages */
    const box = $('v76Pages'), sig = JSON.stringify([pages, per, S.paper, S.n, S.free, v76Fr(), v76Ink(), N, coreSig(), g.title, sOn('sName'), sOn('sTitle'), sOn('sRule'), lookNow(), S.letters, v70Fr(0)]);
    if (sig === V76SIG && box.children.length === pages.length) return;
    V76SIG = sig; const tok = ++V76TOK, s = 300 / W; box.textContent = ''; box.style.setProperty('--par', (W / H).toFixed(4));
    const slots = pages.map((pg, i) => { const f = el('figure', 'v76pg'), ph = el('div', 'v76pgi'), c = el('figcaption'); c.textContent = (i + 1) + ' · ' + v76PgName(pg); f.append(ph, c); box.append(f); return ph; });
    let i = 0;
    const step = () => { if (tok !== V76TOK) return; const t0 = performance.now();   /* a few at a time, so the frame turns at once; a newer change stops an older drawing */
      while (i < pages.length && performance.now() - t0 < 24) { const cv = v76Paint(pages[i], s); cv.setAttribute('aria-hidden', 'true'); slots[i].append(cv); i++; }
      if (i < pages.length) setTimeout(step, 0); };
    fontsReady().then(step);
  }
  function v76Page() {   /* the third state of the board: the print page */
    v62Stop(); const c = $('pCenter'), g = game();
    $('pName').textContent = g.title; $('pMotN').innerHTML = motif(); $('pStrip').textContent = ''; $('pLbl').textContent = ''; $('pTL').textContent = '';
    if (!c.querySelector(':scope > .v76pp')) { c.textContent = ''; c.append(v76Build()); V76SIG = ''; V76MSIG = ''; }
    v76Pv();
  }
  function v76Open(from) {   /* «Make the cards →» on the cover, «Print the cards →» on the preparation screen */
    railClose(); v62Stop(); V76FROM = from === 'prep' ? 'prep' : 'cover'; V76P = true; V62ON = true; renderBoard(); v63Tray();
    const r = $('frame').getBoundingClientRect(); if (r.top < 0) $('frame').scrollIntoView({block: 'start'});
    setTimeout(() => { const b = $('v76Back'); if (b) b.focus({preventScroll: true}); }, 0);
  }
  function v76Back() {   /* back where the teacher came from: the cover or the list */
    if (V76FROM === 'prep') { v76Words(); return; }
    V76P = false; V76TOK++; renderBoard(); v63Tray(); setTimeout(() => { const x = document.querySelector('#pCenter .v62go'); if (x) x.focus({preventScroll: true}); }, 0);
  }
  function v76Words() {   /* «✎ 29 words» — the preparation screen: the list, To win, Play */
    V76P = false; V76TOK++; if (!V62ON) { renderBoard(); return; } v63Leave();
    setTimeout(() => { const x = document.querySelector('#pCenter .v59make') || document.querySelector('#pCenter #v55Go:not(:disabled)'); if (x) x.focus({preventScroll: true}); }, 0);
  }
  { const c0 = v57Cover; v57Cover = function () {
      if (V76P && !V62ON) V76P = false;   /* the board left the cover some other way: the print page is closed */
      if (V76P && !live) { v76Page(); return; }
      c0.apply(this, arguments); }; }
  /* Escape — back; ← → PageUp PageDown turn the set under the board, so on this page they do not reach the page's own keys */
  document.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented || railOpen || PANEL || !$('pvw').hidden || !v76Here()) return; e.preventDefault(); v76Back(); });
  addEventListener('keydown', e => { if (!['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(e.key) || !v76Here()) return; e.stopPropagation(); }, true);

  /* the cover: Students − 30 + and «Make the cards →» in one line; «▶ Play on the board», blank cards and the guide under them */
  function v76Kids(v) { v = Math.max(2, Math.min(60, Math.round(+v) || 0)); if (v === S.cards) return; S.cards = v; const f = $('stN'); if (f) f.value = v; save(); v76KidsShow(); }
  function v76KidsShow() { const k = document.querySelector('#pCenter .v76kids'); if (!k) return; k.querySelector('b').textContent = S.cards;
    k.querySelector('[data-v55="v76minus"]').disabled = S.cards <= 2; k.querySelector('[data-v55="v76plus"]').disabled = S.cards >= 60; }
  function v76Cover() {
    const t = document.querySelector('#pCenter .v63t'), row = t && t.querySelector('.v63go'), go = row && row.querySelector('.v62go'); if (!go) return;
    const kids = el('div', 'v76kids'), st = el('div', 'v71st'), n = el('span', 'n'), lab = el('span', 'v76kl', 'Students'); st.setAttribute('role', 'group'); st.setAttribute('aria-label', 'Students: a card for each');
    const mi = v57Btn('−', 'v76minus', () => v76Kids(S.cards - 1)), pl = v57Btn('+', 'v76plus', () => v76Kids(S.cards + 1));
    mi.setAttribute('aria-label', 'One student fewer'); pl.setAttribute('aria-label', 'One student more'); mi.title = 'One card fewer'; pl.title = 'One card more — a card for each student';
    n.append(el('b', 'v59cn', String(S.cards))); st.append(mi, n, pl); kids.append(lab, st);
    const mk = v57Btn('Make the cards →', 'v76go', () => v76Open('cover'), 'v62go'); mk.title = 'Every page of the file on one screen: the frame, the size, the paper, call cards — then Download';
    const play = v57Btn('', 'v76play', () => { markStep('play'); openProj(); }, 'v76play'); play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13 -8z"/></svg><span>Play on the board</span>';
    play.title = 'The game on the whole screen: it calls the words and checks a winning card (Esc to come back)';
    const l1 = el('div', 'v76l1'), l2 = el('div', 'v76l2'), bl = row.querySelector('#v72B'), gd = row.querySelector('a');
    l1.append(kids, mk); l2.append(play); if (bl) l2.append(bl); if (gd) l2.append(gd);
    row.textContent = ''; row.classList.add('v76go'); row.append(l1, l2); v76KidsShow(); v74Fit();
  }
  { const c0 = v62Cover; v62Cover = function () { c0.apply(this, arguments); v76Cover(); }; }
  /* the preparation screen: the one print action is the print page */
  { const p0 = v62Prep; v62Prep = function () {
      p0.apply(this, arguments);
      const mk = document.querySelector('#pCenter .v71mr .v59make'); if (!mk || v69Blank()) return;
      const few = v71Short(), b = v57Btn('', 'make', () => { if (v71Short()) v71Hit([b]); else v76Open('prep'); }, mk.className);
      b.append(el('span', '', 'Print the cards →')); if (few) { b.setAttribute('aria-disabled', 'true'); b.append(v71Tag(v71More(need() - pool().length))); }
      b.title = few ? mk.title : 'Every page of the file on one screen: the frame, the paper, call cards — then Download'; mk.replaceWith(b); }; }
