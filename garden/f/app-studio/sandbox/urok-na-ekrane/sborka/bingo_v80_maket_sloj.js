  /* ══ v80 MOCKUP (13.12): not a version — a stand of variants over v79 for the author's «задачка трёх тел»
     (dizajn/2026-12-13-bingo-v79-prohod-avtora.md, «Предложения Claude» 5 and «Его ответ на предложения»).
     ?m=0 — v79 as it is · ?m=1 «Your own is a topic» · ?m=2 «The words are the door» · ?m=3 «Editor second for everyone»;
     ?cta=orange|dark — the colour of the main button. The switcher in the corner reloads the page with the new address.
     In every variant (1–3) the cards window: «21 words ✎ Edit», and a click on a word of a card opens a small window on that square. ══ */
  const V80Q = new URLSearchParams(location.search), V80M = ['0', '1', '2', '3'].includes(V80Q.get('m')) ? +V80Q.get('m') : 1, V80CTA = V80Q.get('cta') === 'dark' ? 'dark' : 'orange';
  const V80NAMES = ['Now: v79 as it is', 'Your own is a topic', 'The words are the door', 'Editor second for everyone'];
  let V80OWN = false, V80TXT = '', V80CUR = null, V80REC = null, V80FLASH = '';
  document.documentElement.classList.add('v80m' + V80M, 'v80cta-' + V80CTA);

  /* ── the switcher: variant and button colour, a small bar in the corner ── */
  { const bar = el('div', 'v80bar'); bar.id = 'v80Bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Mockup: variants');
    const go = (m, c) => { const q = new URLSearchParams(location.search); q.set('m', m); q.set('cta', c); location.search = q.toString(); };
    const btn = (t, on, tip, fn) => { const b = el('button', '', t); b.type = 'button'; b.title = tip; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
    const g1 = el('span', 'v80g'); g1.append(el('span', 'v80l', 'Variant'));
    [0, 1, 2, 3].forEach(m => { const b = btn(m ? String(m) : 'Now', m === V80M, V80NAMES[m], () => go(m, V80CTA)); b.dataset.m = m; g1.append(b); });
    const g2 = el('span', 'v80g'); g2.append(el('span', 'v80l', 'Button'));
    [['orange', 'orange'], ['dark', 'dark']].forEach(([c, t]) => { const b = btn(t, c === V80CTA, c === 'dark' ? 'Dark green on the light board, white on the dark board' : 'Orange, as now', () => go(V80M, c)); b.dataset.cta = c; g2.append(b); });
    bar.title = 'Variant ' + (V80M || 'Now') + ': ' + V80NAMES[V80M]; bar.append(el('b', '', 'Mockup v80'), g1, g2);
    document.body.append(bar); }

  /* ── a ring with ✎ over the square under the pointer (the cover card in variant 2, the cards of the window in 1–3) ── */
  const v80Pen = () => { let p = $('v80Pen'); if (!p) { p = el('div', 'v80pen'); p.id = 'v80Pen'; p.setAttribute('aria-hidden', 'true'); p.append(el('i', '', '✎')); p.hidden = true; document.body.append(p); } return p; };
  function v80PenAt(box) { const p = v80Pen(); if (!box) { p.hidden = true; return; } p.hidden = false; Object.assign(p.style, {left: box[0] + 'px', top: box[1] + 'px', width: box[2] + 'px', height: box[3] + 'px'}); }
  function v80Ring(box) { if (!box) return; const r = el('div', 'v80ring'); r.setAttribute('aria-hidden', 'true'); Object.assign(r.style, {left: box[0] + 'px', top: box[1] + 'px', width: box[2] + 'px', height: box[3] + 'px'}); document.body.append(r); setTimeout(() => r.remove(), 1900); }

  /* ── the maker opened on one word: its tile ringed, its own window open ── */
  const v80Row = w => [...$('mkRows').children].find(r => r.querySelector('.a').value.trim().toLowerCase() === String(w).trim().toLowerCase());
  function v80ToWord(w) {
    railClose(); v80PopClose(); V76P = false; V76TOK++; if (V62ON) v63Leave(); else renderBoard();
    setTimeout(() => {
      const set = document.querySelector('#pCenter .v59set'); if (!set) return;
      if (!w) { const b = document.querySelector('#pCenter .v70bar'); v78Glow(b, performance.now()); return; }
      let r = v80Row(w); if (!r) { renderMake(); r = v80Row(w); renderBoard(); }
      const i = r ? [...$('mkRows').children].indexOf(r) : -1, q = document.querySelector('#pCenter .v59set .v59q[data-i="' + i + '"]'); if (!q) return;
      q.scrollIntoView({block: 'nearest'}); q.classList.add('v80hit'); setTimeout(() => q.classList.remove('v80hit'), 2600);
      q.click();   /* the tile's own window: the word, its clue, Keep, Remove */
    }, 0);
  }

  /* ══ variant 1: «✎ Your own» is a topic — the cover changes in place ══ */
  function v80OwnCover(t) {
    const own = $('v75OwnB'); if (!own) return; own.classList.toggle('v80on', V80OWN);
    if (!V80OWN) return;
    own.setAttribute('aria-pressed', 'true');
    t.querySelectorAll('.v74row:nth-child(2) .v74seg button').forEach(b => { if (b === own) return; if (b.getAttribute('aria-checked') === 'true') b.setAttribute('aria-checked', 'false'); if (b.getAttribute('aria-pressed') === 'true') b.setAttribute('aria-pressed', 'false'); });
    const tt = t.querySelector('.v70tt'), h2 = tt && tt.querySelector('h2'), dice = tt && tt.querySelector('.v70dice'); if (!tt || !h2) return;
    if (dice) dice.classList.add('v80gone');   /* the ready lists' ‹ 🎲 › ≡ have nothing to turn here */
    const f = el('form', 'v80own'); f.id = 'v80OwnF'; f.noValidate = true;
    const ta = el('textarea', 'v80oi'); ta.id = 'v80OwnIn'; ta.rows = 1; ta.maxLength = 4000; ta.placeholder = 'Your topic, or paste your words'; ta.value = V80TXT; ta.setAttribute('aria-label', 'Your topic, or paste your words');
    const fit = () => { ta.classList.toggle('v80list', v80Lines(ta.value).length >= 3); ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 150) + 'px'; ta.style.overflowY = ta.scrollHeight > 152 ? 'auto' : 'hidden'; };
    ta.addEventListener('input', () => { V80TXT = ta.value; fit(); v80OwnSay(); });
    ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey && !/\n/.test(ta.value)) { e.preventDefault(); v80OwnGo(false); } });
    const ai = el('button', 'v80ai', '✨ Write'); ai.type = 'button'; ai.id = 'v80OwnAi'; ai.title = '✨ writes the words of your topic, then the editor opens with them';
    ai.addEventListener('click', e => { e.stopPropagation(); v80OwnGo(true); });
    f.addEventListener('submit', e => { e.preventDefault(); v80OwnGo(false); });
    f.append(ta, ai); h2.replaceWith(f); requestAnimationFrame(fit);
    const go = t.querySelector('.v62go'); if (go) { go.textContent = 'Write the words →'; go.title = 'The word editor: your topic for ✨, or your own list'; }
    v80OwnSay(); v62Stop(); v80Empty(); v74Fit(t);
  }
  function v80OwnSay() {   /* the button says where it leads: a list pasted → «Use these words →» */
    const go = document.querySelector('#pCenter .v62go'); if (!go || !V80OWN) return; const L = v80Lines(V80TXT);
    go.textContent = L.length >= 3 ? 'Use these ' + L.length + ' words →' : 'Write the words →';
  }
  const v80Lines = v => { v = String(v || '').trim(); if (!v) return []; const L = v.split(/\n|;|\t|,(?![^()]*\))/).map(s => s.trim()).filter(Boolean); return /\n/.test(v) || L.length >= 4 ? L : []; };
  function v80Empty() {   /* the deck: empty squares, «your words here» on card 1 */
    const p = document.querySelector('#pCenter .v63p'); if (!p || !V80OWN || V80M !== 1) return;
    p.classList.add('v80ownp');
    p.querySelectorAll('.v55card').forEach((c, j) => {
      const tt = c.querySelector('.v55ch .t'); if (tt) tt.textContent = 'My bingo';
      c.querySelectorAll('.v55q').forEach(q => { if (q.classList.contains('free')) return; q.className = 'v55q v80e'; q.textContent = ''; });
      const g = c.querySelector('.v55g'); if (g && !c.closest('.v75pile') && !g.querySelector('.v80here')) { const h = el('div', 'v80here'); h.append(el('span', '', 'your words here')); g.append(h); }
    });
    const cw = p.querySelector('.v62cw'); if (cw) cw.classList.remove('won');
    const cb = p.querySelector('.v62call b'); if (cb) { cb.textContent = 'your words!'; cb.style.fontSize = '1.9em'; cb.classList.remove('fresh'); }
    const rep = p.querySelector('.v62rep'); if (rep) rep.hidden = true;
  }
  function v80OwnGo(ai) {   /* «Write the words →»: the editor, with the topic in the ✨ field or the pasted words on the list */
    const v = (($('v80OwnIn') || {}).value || V80TXT).trim(), L = v80Lines(v);
    V80OWN = false; V80TXT = ''; railClose(); V76P = false; v63Leave();
    setTimeout(() => {
      if (L.length >= 3) { const ob = $('v59OwnB'); if (!ob) return; ob.click();
        const ta = document.querySelector('#rpop textarea.yl'); if (!ta) return; ta.value = L.join('\n'); ta.dispatchEvent(new Event('input', {bubbles: true}));
        const put = document.querySelector('#rpop [data-v57="put"]'); if (put && !put.disabled) put.click(); return; }
      const inp = V57AIBOX && V57AIBOX.closest('#pCenter') && V57AIBOX.querySelector('input'); if (!inp) return;
      if (v) { inp.value = v; inp.dispatchEvent(new Event('input', {bubbles: true})); }
      inp.focus({preventScroll: true}); v78Glow(document.querySelector('#pCenter .v70bar'), performance.now());
      if (ai && v.length >= 2) { const f = inp.closest('form'); if (f && f.requestSubmit) f.requestSubmit(); else { const b = V57AIBOX.querySelector('.fcai-go'); if (b) b.click(); } }
    }, 0);
  }

  /* ══ variant 2: the words are the door — a quiet line of the set's words under the title; a word of card 1 opens the editor on it ══ */
  function v80WordsLine(t) {
    const tt = t.querySelector('.v70tt'); if (!tt || t.querySelector('.v80wl') || v55Write()) return;
    const P = pool(), box = el('div', 'v80wl'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'The words of the set: a click opens it in the word editor');
    const all = el('button', 'v80wall'); all.type = 'button'; all.title = 'All the words of the set, in the word editor'; all.addEventListener('click', e => { e.stopPropagation(); v80ToWord(''); });
    P.slice(0, 8).forEach(it => { const b = el('button', 'v80w', it.a); b.type = 'button'; b.title = 'Change “' + it.a + '” in the word editor'; b.addEventListener('click', e => { e.stopPropagation(); v80ToWord(it.a); }); box.append(b); });
    box.append(all); tt.after(box);
    const say = () => { const n = box.querySelectorAll('.v80w').length; all.textContent = (n < P.length ? '… ' : '') + P.length + ' words ✎'; };
    say(); while (box.querySelectorAll('.v80w').length > 2 && box.scrollHeight > box.clientHeight + 2) { box.querySelectorAll('.v80w')[box.querySelectorAll('.v80w').length - 1].remove(); say(); }
    v74Fit(t);
    while (box.querySelectorAll('.v80w').length > 2 && box.scrollHeight > box.clientHeight + 2) { box.querySelectorAll('.v80w')[box.querySelectorAll('.v80w').length - 1].remove(); say(); }
  }
  const v80Card1 = () => document.querySelector('#pCenter .v63p > .v62cw:not(.v75pile) .v55card');
  function v80CoverCell(e) {   /* the square of card 1 under the pointer and its word, or null */
    if (V80M !== 2 || !V62ON || V76P || live || v55Write() || V80OWN) return null;
    const q = e.target && e.target.closest && e.target.closest('.v55q'), c = v80Card1(); if (!q || !c || !c.contains(q)) return null;
    const qs = [...c.querySelectorAll('.v55g > .v55q')], i = qs.indexOf(q), cells = deal(0), P = pool(); if (i < 0 || qs.length !== cells.length) return null;
    const x = cells[i]; if (!x || x.free || x.i == null || !P[x.i]) return null;
    const b = q.getBoundingClientRect(); return {a: P[x.i].a, box: [b.left, b.top, b.width, b.height]};
  }

  /* ══ variant 3: «Make the cards →» opens the editor first; the editor only does words, its «Cards →» leads on ══ */
  function v80Maker3() {
    const m = document.querySelector('#pCenter .v69m'); if (!m || V80M !== 3) return; m.classList.add('v80m3m');
    const B = m.querySelector('.v69b.cards'); if (!B || B.querySelector('.v80nx')) return;
    const P = pool(), N = NC(), w = v79M(), how = B.querySelector('#v78How');
    if (how) how.textContent = w === 'hand' ? 'No printer: the words go on the board' : w === 'blank' ? N + ' empty grids · the students write the words' : N + ' cards from ' + P.length + ' words · ' + S.n + ' × ' + S.n;
    const nx = el('div', 'v80nx'), b = el('button', 'v80cards', 'Cards →'); b.type = 'button'; b.title = 'The cards window: the design, the size, print — or Play with no printer';
    b.addEventListener('click', e => { e.stopPropagation(); v76Open('prep'); });
    nx.append(b, el('p', 'v80nxt', 'The design, the size, print or play — on the next screen'));
    B.append(nx);
  }

  /* ── hooks: the cover, the cards behind card 1, the maker, the cards window ── */
  { const c0 = v62Cover; v62Cover = function () { c0.apply(this, arguments);
      const t = document.querySelector('#pCenter .v63t'); if (!t || !V62ON || V76P || live) return;
      if (V80M === 1) v80OwnCover(t);
      if (V80M === 2) v80WordsLine(t);
      if (V80M === 3) { const go = t.querySelector('.v62go'); if (go) go.title = 'The words first — check them or change one — then the cards'; } }; }
  { const p0 = v75Pile; v75Pile = function () { p0.apply(this, arguments); v80Empty(); }; }
  { const p0 = v62Prep; v62Prep = function () { p0.apply(this, arguments); v80Maker3(); }; }
  { const k0 = pickSet; pickSet = function () { V80OWN = false; return k0.apply(this, arguments); }; }
  { const p0 = v76Pv; v76Pv = function () { p0.apply(this, arguments);
      if (V80M < 1) return; const w = document.querySelector('#pCenter .v76pp'); if (!w) return;
      const wl = w.querySelector('.v79words .v79wl'); if (wl) wl.remove();   /* «Words · 21 words» → «21 words ✎ Edit» */
      const P = pool(), wn = $('v77Wn'); if (wn) wn.textContent = P.length + (P.length === 1 ? ' word' : ' words'); }; }

  /* clicks: the main button of 1 and 3, «✎ Your own» of 1, the squares of card 1 in 2 — before the page's own handlers */
  document.addEventListener('click', e => {
    const t = e.target; if (!t || !t.closest || t.closest('#v80Bar')) return;
    const cover = V62ON && !V76P && !live && !!document.querySelector('#pCenter .v63t');
    if (cover && t.closest('#pCenter .v62go')) {
      if (V80M === 1 && V80OWN) { e.stopPropagation(); e.preventDefault(); v80OwnGo(false); return; }
      if (V80M === 3) { e.stopPropagation(); e.preventDefault(); railClose(); v63Leave(); setTimeout(() => { const x = document.querySelector('#pCenter .v80cards'); if (x) x.focus({preventScroll: true}); }, 0); return; }
    }
    if (V80M === 1 && cover && t.closest('#v75OwnB')) { e.stopPropagation(); e.preventDefault(); V80OWN = true; railClose(); renderBoard(); setTimeout(() => { const f = $('v80OwnIn'); if (f) f.focus({preventScroll: true}); }, 0); return; }
    if (V80M === 1 && V80OWN && cover) {
      const chip = t.closest('#pCenter .v74row:nth-child(2) .v74seg button');
      if (chip && !chip.hasAttribute('aria-haspopup')) { V80OWN = false; setTimeout(() => { if ($('v80OwnF') && !railOpen) renderBoard(); }, 0); return; }
      if (t.closest('#pCenter .v63p .v62cw')) { e.stopPropagation(); e.preventDefault(); const f = $('v80OwnIn'); if (f) f.focus({preventScroll: true}); return; }
    }
    const h = v80CoverCell(e); if (h) { e.stopPropagation(); e.preventDefault(); v80PenAt(null); v80ToWord(h.a); }
  }, true);

  /* ══ the cards window (1–3): the map of the squares on every sheet drawn, a click on a word opens a small window on it ══ */
  { const p0 = v76Paint; v76Paint = function () { const o = V80REC, rec = []; V80REC = rec; let cv; try { cv = p0.apply(this, arguments); } finally { V80REC = o; } if (cv) cv.__v80 = rec; return cv; }; }
  { const d0 = drawCard; drawCard = function (x, k) {
      if (!V80REC || V80M < 1) return d0.apply(this, arguments);
      const o = V80CUR, cur = V80CUR = {x, k, cells: null, rects: [], grid: null, tbl: lookNow() === 'grid'};
      try { return d0.apply(this, arguments); } finally { V80CUR = o; v80Keep(cur); } }; }
  { const d0 = deal; deal = function (k) { const r = d0.apply(this, arguments), c = V80CUR;
      if (c && c.k === k && !(c.cells && (c.rects.length === c.cells.length || c.grid))) { c.cells = r; c.rects = []; c.grid = null; } return r; }; }
  { const r0 = rrect; rrect = function (x, X, Y, W, H) { const c = V80CUR;
      if (c && c.cells && !c.tbl && x === c.x && c.rects.length < c.cells.length) { const m = x.getTransform(); c.rects.push([m.a * X + m.c * Y + m.e, m.b * X + m.d * Y + m.f, m.a * W, m.d * H]); }
      return r0.apply(this, arguments); }; }
  { const s0 = CanvasRenderingContext2D.prototype.strokeRect; CanvasRenderingContext2D.prototype.strokeRect = function (X, Y, W, H) { const c = V80CUR;
      if (c && c.tbl && c.cells && this === c.x && !c.grid) { const m = this.getTransform(); c.grid = [m.a * X + m.e, m.d * Y + m.f, m.a * W, m.d * H]; }
      return s0.apply(this, arguments); }; }
  function v80Keep(c) {   /* the squares of one card: where each is on the sheet and which word it holds */
    if (!c.cells || !V80REC || v79M() !== 'full' || v78E()) return; const n = Math.round(Math.sqrt(c.cells.length)), P = pool();
    const R = c.tbl && c.grid ? c.cells.map((_, i) => [c.grid[0] + (i % n) * c.grid[2] / n, c.grid[1] + Math.floor(i / n) * c.grid[3] / n, c.grid[2] / n, c.grid[3] / n]) : c.rects;
    if (R.length !== c.cells.length) return;
    c.cells.forEach((x, i) => { if (x.i != null && P[x.i]) V80REC.push({k: c.k, i, r: R[i], a: P[x.i].a}); });
  }
  function v80At(e) {   /* the word square under the pointer on a sheet of the window */
    if (V80M < 1 || !v76Here()) return null;
    const cv = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.tagName === 'CANVAS' && x.__v80 && x.closest('#pCenter .v76pp')); if (!cv || !cv.__v80.length) return null;
    const b = cv.getBoundingClientRect(), sx = cv.width / b.width, sy = cv.height / b.height, X = (e.clientX - b.left) * sx, Y = (e.clientY - b.top) * sy;
    const h = cv.__v80.find(o => X >= o.r[0] && X <= o.r[0] + o.r[2] && Y >= o.r[1] && Y <= o.r[1] + o.r[3]); if (!h) return null;
    return {a: h.a, k: h.k, cv, box: [b.left + h.r[0] / sx, b.top + h.r[1] / sy, h.r[2] / sx, h.r[3] / sy]};
  }
  document.addEventListener('pointermove', e => {
    if ($('v80Pop') || e.target && e.target.closest && e.target.closest('#v80Bar')) { v80PenAt(null); return; }
    const h = v80At(e) || v80CoverCell(e); v80PenAt(h ? h.box : null);
    const cv = h && h.cv; document.querySelectorAll('#pCenter canvas.v80pt').forEach(c => { if (c !== cv) c.classList.remove('v80pt'); }); if (cv) cv.classList.add('v80pt');
  }, {passive: true});
  addEventListener('scroll', () => v80PenAt(null), true);
  document.addEventListener('click', e => {
    const pop = $('v80Pop'); if (pop && e.target && e.target.closest && e.target.closest('#v80Pop')) return;
    const h = v80At(e); if (pop && !h) { v80PopClose(); if (e.target.closest && e.target.closest('#pCenter .v76pages, #pCenter .v77hold')) { e.stopPropagation(); e.preventDefault(); } return; }
    if (!h) return; e.stopPropagation(); e.preventDefault(); v80PenAt(null); v80PopOpen(h);
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('v80Pop')) { e.preventDefault(); e.stopPropagation(); v80PopClose(); } }, true);

  function v80PopClose() { const p = $('v80Pop'); if (p) p.remove(); }
  function v80PopOpen(h) {
    v80PopClose(); const P = pool(), idx = P.findIndex(p => p.a === h.a), it = P[idx]; if (!it) return;
    const N = NC(); let on = 0; for (let k = 0; k < N; k++) if (deal(k).some(c => c.i === idx)) on++;
    const clue0 = it.cs ? it.cs[0] : it.c || '', hasClue = !!clue0 && clue0.trim().toLowerCase() !== it.a.trim().toLowerCase();
    const pop = el('div', 'v80pop'); pop.id = 'v80Pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Change this word');
    const top = el('div', 'v80pt1'), pic = picOf(it.a); if (pic) { const s = el('span', 'v80pic'); s.innerHTML = icSvg(pic); top.append(s); }
    const fa = el('input', 'v80pa'); fa.type = 'text'; fa.maxLength = 40; fa.autocomplete = 'off'; fa.value = it.a; fa.setAttribute('aria-label', 'The word on the cards'); top.append(fa);
    pop.append(top);
    let fc = null; if (hasClue) { const l = el('label', 'v80pcl'); l.append(el('span', '', 'Clue')); fc = el('input', 'v80pc'); fc.type = 'text'; fc.maxLength = 160; fc.value = clue0; l.append(fc); pop.append(l); }
    pop.append(el('p', 'v80pw', 'on ' + on + ' of ' + N + (N === 1 ? ' card' : ' cards') + ' · a change changes them all'));
    const row = el('div', 'v80pr'), sv = el('button', 'v80psave', 'Save'), del = el('button', 'v80pdel', '✕ Remove from the set'); sv.type = del.type = 'button';
    const msg = el('p', 'v80pm'); msg.setAttribute('aria-live', 'polite');
    const all = el('button', 'v80pall', 'All ' + P.length + ' words ✎'); all.type = 'button'; all.title = 'The word editor: the whole list';
    row.append(sv, del); pop.append(row, msg, all);
    const keys = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); sv.click(); } if (e.key === 'Escape') { e.preventDefault(); v80PopClose(); } };
    fa.addEventListener('keydown', keys); if (fc) fc.addEventListener('keydown', keys);
    sv.addEventListener('click', e => { e.stopPropagation(); const bad = v80Save(it.a, fa.value, fc ? fc.value : null); if (bad) { msg.textContent = bad; return; } v80PopClose(); });
    del.addEventListener('click', e => { e.stopPropagation(); const bad = v80Drop(it.a); if (bad) { msg.textContent = bad; return; } v80PopClose(); });
    all.addEventListener('click', e => { e.stopPropagation(); v80ToWord(it.a); });
    document.body.append(pop);
    /* beside the square: under it when there is room, else over it; always whole on the screen */
    const [x, y, w, hh] = h.box, pw = pop.offsetWidth, ph = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
    let L = x + w / 2 - pw / 2, T = y + hh + 8; if (T + ph > vh - 8) T = y - ph - 8; if (T < 8) { T = Math.max(8, Math.min(vh - ph - 8, y)); L = x + w + 10 > vw - pw - 8 ? x - pw - 10 : x + w + 10; }
    pop.style.left = Math.max(8, Math.min(vw - pw - 8, L)) + 'px'; pop.style.top = Math.max(8, T) + 'px';
    v80Ring(h.box); fa.focus({preventScroll: true}); fa.select();
  }
  function v80Save(old, a, c) {   /* the word changes in the set (its line of the list, as the editor does it): every card with it changes */
    a = String(a || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!a) return 'Type a word, or remove it from the set.';
    const same = a.toLowerCase() === old.toLowerCase(); if (!same && pool().some(p => p.a.toLowerCase() === a.toLowerCase())) return '“' + a + '” is in the set already.';
    let r = v80Row(old); if (!r) { renderMake(); r = v80Row(old); } if (!r) return 'This word is not on the list any more.';
    if (same && (c == null || c === r.querySelector('.c').value)) return '';
    r.querySelector('.a').value = a; if (c != null) r.querySelector('.c').value = c;
    r.querySelector('.a').dispatchEvent(new Event('input', {bubbles: true}));
    V80FLASH = a; v80Flash(0); return '';
  }
  function v80Drop(old) {
    let r = v80Row(old); if (!r) { renderMake(); r = v80Row(old); } if (!r) return 'This word is not on the list any more.';
    ensureOwn(); r = v80Row(old); if (r) r.remove(); tidyRows(); syncOwn(); return '';
  }
  function v80Flash(n) {   /* after Save: the sheet is drawn again; the new word's squares on it glow once */
    setTimeout(() => {
      if (!V80FLASH || !v76Here()) return; const a = V80FLASH;
      const cvs = [...document.querySelectorAll('#pCenter .v76pp canvas')].filter(c => c.__v80 && c.getBoundingClientRect().height > 20 && c.__v80.some(o => o.a === a));
      if (!cvs.length) { if (n < 12) v80Flash(n + 1); return; }
      V80FLASH = '';
      cvs.forEach(cv => { const b = cv.getBoundingClientRect(), sx = cv.width / b.width, sy = cv.height / b.height;
        cv.__v80.filter(o => o.a === a).forEach(o => { const box = [b.left + o.r[0] / sx, b.top + o.r[1] / sy, o.r[2] / sx, o.r[3] / sy]; if (box[1] + box[3] > 0 && box[1] < innerHeight) v80Ring(box); }); });
    }, n ? 160 : 450);
  }
