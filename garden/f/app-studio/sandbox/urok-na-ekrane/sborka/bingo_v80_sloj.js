  /* ══ v80 (13.12): by the author's choice of the mockups — dizajn/2026-12-13-bingo-v79-prohod-avtora.md, «Его выбор по макетам (13.12) → v80».
     His words: «Вариант 2 офигенный вариант. Он переводит сразу в редактор… навел мышкой на элемент слева, и сразу понял, что это редактируемо»;
     «Это слово заменилось везде, где был банан»; «я хочу батат. Save. И вот он мне дал слово. Не картинку, а слово. А у меня выбраны картинки, эх»;
     «хорошо, что внизу осталась панель… Я бы ее поставил даже в Make the Cards… чтобы можно было поменять те же настройки».
     1. The cover: a quiet line of the set's words under the title; a word of the line or of card 1 opens the maker on it (✎ on hover).
     2. The cards window: a click on a word of a sheet opens a small window on that square — the word, its picture, on how many cards, Save, Remove.
        Students write: the words to copy under each grid answer a click the same way.
     3. A word with no picture in a picture set: said before Save, with six of our pictures closest by name to choose from (the maker's tile too).
     4. Grade · Topic · Set under the cards window too; the mode, the design, the size and the pages stay.
     5. A color each shows all pages.  6. «21 words ✎ Edit».  7. An edited set keeps its name — «Things that go · edited» — and «Reset to the set».
     The ported parts come from the approved mockup, sborka/bingo_v80_maket_sloj.js (variant 2 and the window on a square). ══ */
  let V80CUR = null, V80REC = null, V80FLASH = '', V80KEEPN = 0, V80PAPER = 0, V80BANK = null;
  const v80Win = () => V76P && V62ON && !live;

  /* ── a ring with ✎ over the word under the pointer; a glow on the squares after a change ── */
  const v80Pen = () => { let p = $('v80Pen'); if (!p) { p = el('div', 'v80pen'); p.id = 'v80Pen'; p.setAttribute('aria-hidden', 'true'); p.append(el('i', '', '✎')); p.hidden = true; document.body.append(p); } return p; };
  function v80PenAt(box) { const p = v80Pen(); if (!box) { p.hidden = true; return; } p.hidden = false; Object.assign(p.style, {left: box[0] + 'px', top: box[1] + 'px', width: box[2] + 'px', height: box[3] + 'px'}); }
  function v80Ring(box) { if (!box) return; const r = el('div', 'v80ring'); r.setAttribute('aria-hidden', 'true'); Object.assign(r.style, {left: box[0] + 'px', top: box[1] + 'px', width: box[2] + 'px', height: box[3] + 'px'}); document.body.append(r); setTimeout(() => r.remove(), 1900); }

  /* ── 7. the ready set an edited list came from; its name stays, with «edited» ── */
  function v80From() {   /* {id, nm, g} of the ready set, or null: a list typed or written by ✨ came from no set */
    if (S.game !== 'own' || !S.ownFrom || aiList() || !S.ownKey) return null;
    const [id, wh] = String(S.ownKey).split(':');
    if (id === 'hol') return HOL[wh] && HOL[wh].name === S.ownFrom ? {id: 'hol:' + wh, nm: baseName(S.ownFrom), g: null} : null;
    const g = GAMES.find(x => x.id === id && x.name === S.ownFrom); return g ? {id, nm: baseName(g.name), g} : null;
  }
  const v80Edited = () => !!v80From() && !ownPristine();
  const v80CanReset = () => { const f = v80From(); return !!f && !ownPristine() && (!f.g || f.g.who.includes(S.who)); };
  function v80Reset() {   /* the ready set as it was; the changed list stays in ✎ My word list → The last list */
    const f = v80From(); if (!f || (f.g && !f.g.who.includes(S.who))) return; v80PopClose(); pickSet(f.id);
  }
  { const n0 = v57OwnName; v57OwnName = function () { return v80Edited() ? v80From().nm + ' · edited' : n0.apply(this, arguments); }; }
  /* on paper the foot of a card names the set, as the ready set does — not «My word list» */
  { const g0 = game; game = function () { const g = g0.apply(this, arguments); if (!V80PAPER || g.id !== 'own' || !v80From()) return g; return Object.assign({}, g, {name: S.ownFrom}); }; }
  /* the sign of the set over the title stays the set's (it turned into the ☆ of a list of one's own) */
  { const s0 = v60Sign; v60Sign = function () { const f = v80From(), g = f && f.g; if (!g) return s0.apply(this, arguments);
      if (g.pics) { const a = g.items[0] && g.items[0].a, k = a && PIC[String(a).toLowerCase()]; if (k && k[0] !== '#' && ICO[k]) return k; }
      return V60ID[g.id] || V60SUBJ[g.subj] || 'star'; }; }
  /* the topic of the set stays chosen; «✎ Your own» is for lists of one's own */
  function v80SubjFix(box) {
    if (!box || !v80Edited()) return; const k = curSubj(); if (!k || k === 'hol') return;
    const keys = V57SUBJ.filter(([x]) => v57Ready(x).length).map(([x]) => x), i = keys.indexOf(k); if (i < 0) return;
    [...box.querySelectorAll(':scope > button')].forEach((b, j) => { if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(j === i && b.id !== 'v75OwnB')); });
  }
  /* a click on the topic the edited set stands under keeps the set (it used to put the topic's first ready list on the cards) */
  { const s0 = v57Subj; v57Subj = function (k) { if (v80Edited() && k === curSubj()) { railClose(); render(); return; } return s0.apply(this, arguments); }; }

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
      q.click();   /* the tile's own window: the word, its clue, Remove */
    }, 0);
  }

  /* ══ 1. the cover: the words are the door ══ */
  function v80WordsLine(t) {   /* «bus · car · bike · … 21 words ✎» — quiet text under the title; an edited set says so and can go back */
    const tt = t.querySelector('.v70tt'); if (!tt || t.querySelector('.v80wl')) return;
    const P = pool(); if (!P.length) return;
    const box = el('div', 'v80wl'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'The words of the set: a click on one opens the word editor on it');
    const ws = el('span', 'v80ws');
    P.slice(0, 12).forEach((it, i) => { if (i) ws.append(el('span', 'v80sep', '·'));
      const b = el('button', 'v80w', it.a); b.type = 'button'; b.title = 'Change “' + it.a + '” in the word editor'; b.addEventListener('click', e => { e.stopPropagation(); v80ToWord(it.a); }); ws.append(b); });
    const all = el('button', 'v80wall'); all.type = 'button'; all.title = 'All the words of the set, in the word editor'; all.addEventListener('click', e => { e.stopPropagation(); v80ToWord(''); });
    box.append(ws, all);
    if (v80Edited()) { box.append(el('span', 'v80ed', '· edited'));
      if (v80CanReset()) { const rs = el('button', 'v80rs', 'Reset to the set'); rs.type = 'button'; rs.title = '“' + v80From().nm + '” as it was. Your changed list stays in ✎ My word list → The last list'; rs.addEventListener('click', e => { e.stopPropagation(); v80Reset(); }); box.append(rs); } }
    tt.after(box);
    const say = () => { const n = ws.querySelectorAll('.v80w').length; all.textContent = (n < P.length ? '… ' : '') + P.length + ' words ✎'; };
    const trim = () => { while (ws.querySelectorAll('.v80w').length > 2 && box.scrollHeight > box.clientHeight + 2) { const L = ws.querySelectorAll('.v80w'), last = L[L.length - 1], sep = last.previousElementSibling; last.remove(); if (sep && sep.classList.contains('v80sep')) sep.remove(); say(); } };
    say(); trim(); v74Fit(t); trim();
  }
  const v80Card1 = () => document.querySelector('#pCenter .v63p > .v62cw:not(.v75pile) .v55card');
  function v80CoverCell(e) {   /* the square of card 1 under the pointer and its word, or null */
    if (!V62ON || V76P || live || v55Write()) return null;
    const q = e.target && e.target.closest && e.target.closest('.v55q'), c = v80Card1(); if (!q || !c || !c.contains(q)) return null;
    const qs = [...c.querySelectorAll('.v55g > .v55q')], i = qs.indexOf(q), cells = deal(0), P = pool(); if (i < 0 || qs.length !== cells.length) return null;
    const x = cells[i]; if (!x || x.free || x.i == null || !P[x.i]) return null;
    const b = q.getBoundingClientRect(); return {a: P[x.i].a, box: [b.left, b.top, b.width, b.height]};
  }
  { const c0 = v62Cover; v62Cover = function () { c0.apply(this, arguments);
      const t = document.querySelector('#pCenter .v63t'); if (!t || !V62ON || V76P || live) return;
      if (v80Edited()) { const ob = t.querySelector('#v75OwnB'); if (ob) ob.setAttribute('aria-pressed', 'false'); v80SubjFix(t.querySelector('.v74row:nth-child(2) .v74seg')); }
      v80WordsLine(t); }; }
  document.addEventListener('click', e => {   /* a word of card 1 → the maker on it; the frame of the card still opens it large */
    const h = v80CoverCell(e); if (!h) return; e.stopPropagation(); e.preventDefault(); v80PenAt(null); v80ToWord(h.a);
  }, true);

  /* ══ 2. the cards window: where every word is on every sheet drawn; a click on one opens a small window on it ══ */
  { const p0 = v76Paint; v76Paint = function () { const o = V80REC, rec = []; V80REC = rec; let cv; try { cv = p0.apply(this, arguments); } finally { V80REC = o; } if (cv) cv.__v80 = rec; return cv; }; }
  { const d0 = drawCard; drawCard = function (x, k) {
      if (!V80REC) { V80PAPER++; try { return d0.apply(this, arguments); } finally { V80PAPER--; } }
      const o = V80CUR, P = pool(), bl = v78E(), cur = V80CUR = {x, k, cells: null, rects: [], grid: null, tbl: lookNow() === 'grid', blank: bl, bt: bl ? P.map(p => p.a).join(' · ') : '', bp: 0, bank: []};
      V80PAPER++; try { return d0.apply(this, arguments); } finally { V80PAPER--; V80CUR = o; v80Keep(cur); } }; }
  { const d0 = deal; deal = function (k) { const r = d0.apply(this, arguments), c = V80CUR;
      if (c && c.k === k && !c.blank && !(c.cells && (c.rects.length === c.cells.length || c.grid))) { c.cells = r; c.rects = []; c.grid = null; } return r; }; }
  { const r0 = rrect; rrect = function (x, X, Y, W, H) { const c = V80CUR;
      if (c && c.cells && !c.tbl && x === c.x && c.rects.length < c.cells.length) { const m = x.getTransform(); c.rects.push([m.a * X + m.c * Y + m.e, m.b * X + m.d * Y + m.f, m.a * W, m.d * H]); }
      return r0.apply(this, arguments); }; }
  { const s0 = CanvasRenderingContext2D.prototype.strokeRect; CanvasRenderingContext2D.prototype.strokeRect = function (X, Y, W, H) { const c = V80CUR;
      if (c && c.tbl && c.cells && this === c.x && !c.grid) { const m = this.getTransform(); c.grid = [m.a * X + m.e, m.d * Y + m.f, m.a * W, m.d * H]; }
      return s0.apply(this, arguments); }; }
  /* Students write: the words to copy are drawn line by line; each line is the next piece of «bus · car · bike…», so each word's place is measured on it */
  { const f0 = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, X, Y) { const c = V80CUR;
      if (c && c.blank && this === c.x && typeof t === 'string' && t && c.bt.startsWith(t, c.bp) && (c.bp === 0 || c.bt[c.bp - 1] === ' ') && (c.bp + t.length === c.bt.length || c.bt[c.bp + t.length] === ' ')) {
        const m = this.getTransform(), fs = parseFloat((/([\d.]+)px/.exec(this.font) || [])[1]) || 10, P = pool(), p0 = c.bp, p1 = p0 + t.length; let at = 0;
        P.forEach((it, i) => { const a = at, b = at + it.a.length; at = b + 3; if (b <= p0 || a >= p1) return;
          const x0 = X + this.measureText(t.slice(0, Math.max(a, p0) - p0)).width, x1 = X + this.measureText(t.slice(0, Math.min(b, p1) - p0)).width, y0 = Y - fs * .95, h = fs * 1.3;
          c.bank.push({i, r: [m.a * x0 + m.c * y0 + m.e - 2 * m.a, m.b * x0 + m.d * y0 + m.f, m.a * (x1 - x0) + 4 * m.a, m.d * h]}); });
        c.bp = p1 + (c.bt[p1] === ' ' ? 1 : 0); }
      return f0.apply(this, arguments); }; }
  function v80Keep(c) {   /* the words of one card: where each is on the sheet and which word it is */
    if (!V80REC) return; const P = pool();
    if (c.blank) { c.bank.forEach(o => { if (P[o.i]) V80REC.push({k: c.k, i: o.i, r: o.r, a: P[o.i].a, bank: true}); }); return; }
    if (!c.cells || v79M() !== 'full') return; const n = Math.round(Math.sqrt(c.cells.length));
    const R = c.tbl && c.grid ? c.cells.map((_, i) => [c.grid[0] + (i % n) * c.grid[2] / n, c.grid[1] + Math.floor(i / n) * c.grid[3] / n, c.grid[2] / n, c.grid[3] / n]) : c.rects;
    if (R.length !== c.cells.length) return;
    c.cells.forEach((x, i) => { if (x.i != null && P[x.i]) V80REC.push({k: c.k, i, r: R[i], a: P[x.i].a}); });
  }
  function v80At(e) {   /* the word under the pointer on a sheet of the window */
    if (!v76Here()) return null;
    const cv = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.tagName === 'CANVAS' && x.__v80 && x.closest('#pCenter .v76pp')); if (!cv || !cv.__v80.length) return null;
    const b = cv.getBoundingClientRect(), sx = cv.width / b.width, sy = cv.height / b.height, X = (e.clientX - b.left) * sx, Y = (e.clientY - b.top) * sy;
    const h = cv.__v80.find(o => X >= o.r[0] && X <= o.r[0] + o.r[2] && Y >= o.r[1] && Y <= o.r[1] + o.r[3]); if (!h) return null;
    return {a: h.a, k: h.k, bank: !!h.bank, cv, box: [b.left + h.r[0] / sx, b.top + h.r[1] / sy, h.r[2] / sx, h.r[3] / sy]};
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || $('v80Pop')) { v80PenAt(null); return; }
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

  /* ── 3. our pictures closest by name to a word ── */
  /* other plain words for our pictures, so a search finds them (only pictures we have) */
  const V80SYN = {cat: 'kitty,kitten', dog: 'puppy,doggy', car: 'automobile,auto', bike: 'bicycle', motorbike: 'motorcycle', plane: 'airplane,aeroplane,jet',
    ship: 'boat', truck: 'lorry', home: 'house', sofa: 'couch', bug: 'insect,beetle,ladybug', flower: 'rose,tulip,daisy', tree: 'oak,pine',
    candy: 'sweet,sweets', cookie: 'biscuit', burger: 'hamburger', sausage: 'hot dog', 'ice-cream': 'ice cream,gelato', grape: 'grapes', nut: 'peanut,walnut',
    phone: 'telephone,mobile', 'device-laptop': 'laptop,computer', world: 'globe,earth', bulb: 'light,idea', flame: 'fire', droplet: 'water,drop,rain drop',
    bolt: 'lightning,thunder', 'cloud-rain': 'rain,rainy', snowflake: 'snow', pencil: 'pen', backpack: 'bag,schoolbag', shoe: 'boot,sneaker', shirt: 't-shirt,top',
    eyeglass: 'glasses', 'mood-happy': 'happy,smile', 'mood-sad': 'sad', 'mood-angry': 'angry,mad', gift: 'present', crown: 'king,queen', heart: 'love'};
  const V80SYNS = new Set();   /* these words only find a picture by name, never «by spelling» (boat must not bring a ship for batat) */
  function v80Bank() {   /* every picture of ours with the names it answers to */
    if (V80BANK) return V80BANK; const B = {};
    Object.keys(PIC).forEach(n => { const k = PIC[n]; if (k && k[0] !== '#' && ICO[k]) (B[k] = B[k] || []).push(n); });
    Object.keys(ICO).forEach(k => { const n = k.replace(/-/g, ' '); B[k] = B[k] || []; if (!B[k].includes(n)) B[k].push(n); });
    Object.keys(V80SYN).forEach(k => { if (B[k]) V80SYN[k].split(',').forEach(n => { if (!B[k].includes(n)) { B[k].push(n); V80SYNS.add(n); } }); });
    return V80BANK = B;
  }
  function v80Lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
  function v80Near(w, n) {   /* the name itself; a name that starts so; a word of a name; then by spelling. s < 3 — a match by name */
    const t = String(w || '').toLowerCase().replace(/[^a-z0-9 \-]+/g, ' ').replace(/\s+/g, ' ').trim(); if (!t) return [];
    const own = v79Icon(t), B = v80Bank();
    const sc = nm => nm === t ? 0 : nm.startsWith(t) ? 1 + (nm.length - t.length) / 50 : t.length > 2 && nm.length > 2 && t.startsWith(nm) ? 1.5 + (t.length - nm.length) / 50
      : nm.split(/[\s-]+/).some(x => x.startsWith(t) || (x.length > 2 && t.startsWith(x))) ? 2 : t.length > 2 && nm.includes(t) ? 2.5 : 3 + v80Lev(t, nm) / Math.max(t.length, nm.length);
    const sc2 = nm => { const v = sc(nm); return V80SYNS.has(nm) && v >= 3 ? 9 : v; };
    return Object.keys(B).map(k => ({k, s: k === own ? -1 : Math.min(...B[k].map(sc2))})).sort((a, b) => a.s - b.s || (a.k < b.k ? -1 : 1)).slice(0, n || 6);
  }
  function v80NoPic(word, cur, onPick) {   /* «No picture for “batat” — the card will show the word», a search and six of our pictures */
    const box = el('div', 'v80np'), say = el('p', 'v80nps'), q = el('input', 'v80npq'), gr = el('div', 'v80npg'), no = el('p', 'v80npn'); box.setAttribute('aria-live', 'polite');
    q.type = 'search'; q.placeholder = 'Find one of ours: sun, cat, bus…'; q.autocomplete = 'off'; q.spellcheck = false; q.setAttribute('aria-label', 'Find one of our pictures');
    q.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter') e.preventDefault(); });
    gr.setAttribute('role', 'group'); gr.setAttribute('aria-label', 'Our pictures');
    const draw = () => { const w = word(), c = cur(), s = q.value.trim(); say.textContent = '';
      if (c) { const back = el('button', 'v80npw', 'word only'); back.type = 'button'; back.title = 'No picture: the card shows the word'; back.addEventListener('click', e => { e.stopPropagation(); onPick(''); });
        say.append(el('b', '', '“' + w + '”'), ' will show this picture · ', back); }
      else say.append('No picture for ', el('b', '', '“' + w + '”'), ' — the card will show the word. Or pick one of ours:');
      let L = v80Near(s || w, 6); if (s) L = L.filter(o => o.s < 3); if (c && !L.some(o => o.k === c)) L = [{k: c}].concat(L).slice(0, 6);
      gr.textContent = ''; L.forEach(o => { const b = el('button'); b.type = 'button'; b.innerHTML = icSvg(o.k); const nm = v80Bank()[o.k][0]; b.title = o.k === c ? nm + ' — chosen; a click: the word only' : nm; b.setAttribute('aria-label', nm); b.setAttribute('aria-pressed', String(o.k === c));
        b.addEventListener('click', e => { e.stopPropagation(); onPick(o.k === c ? '' : o.k); }); gr.append(b); });
      no.textContent = s && !L.length ? 'Nothing called “' + s + '” among our pictures. The word stays a word.' : ''; no.hidden = !no.textContent; };
    q.addEventListener('input', draw);
    box.append(say, q, gr, no); box.v80draw = draw; return box;
  }

  /* ── the small window on a word of a sheet ── */
  function v80PopClose() { const p = $('v80Pop'); if (p) p.remove(); }
  function v80PopOpen(h) {
    v80PopClose(); const P = pool(), idx = P.findIndex(p => p.a === h.a), it = P[idx]; if (!it) return;
    const N = NC(); let on = 0; if (!h.bank) for (let k = 0; k < N; k++) if (deal(k).some(c => c.i === idx)) on++;
    const clue0 = it.cs ? it.cs[0] : it.c || '', hasClue = !!clue0 && clue0.trim().toLowerCase() !== it.a.trim().toLowerCase(), pics = !!game().pics && !h.bank;
    const pop = el('div', 'v80pop'); pop.id = 'v80Pop'; pop.dataset.a = it.a; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Change this word');
    const top = el('div', 'v80pt1'), pb = el('span', 'v80pic'); if (pics) top.append(pb);
    const fa = el('input', 'v80pa'); fa.type = 'text'; fa.maxLength = 40; fa.autocomplete = 'off'; fa.spellcheck = false; fa.value = it.a; fa.setAttribute('aria-label', h.bank ? 'The word to copy' : 'The word on the cards'); top.append(fa);
    pop.append(top);
    let fc = null; if (hasClue) { const l = el('label', 'v80pcl'); l.append(el('span', '', 'Clue')); fc = el('input', 'v80pc'); fc.type = 'text'; fc.maxLength = 160; fc.value = clue0; l.append(fc); pop.append(l); }
    /* a picture set: what the card will show, said before Save */
    let pick = '';
    const own = w => { const k = String(w).trim().toLowerCase(); return !!k && !!picOf(k); };
    const np = pics ? v80NoPic(() => fa.value.trim(), () => pick, k => { pick = k; show(); }) : null;
    const show = () => { if (!pics) return; const w = fa.value.trim(), ic = pick || (w && picOf(w)) || '';
      pb.innerHTML = ic ? icSvg(ic) : V71PI; pb.classList.toggle('none', !ic); pb.title = ic ? '' : 'No picture: the card shows the word';
      np.hidden = !w || (!pick && own(w)); if (!np.hidden) np.v80draw(); };
    if (np) pop.append(np);
    pop.append(el('p', 'v80pw', h.bank ? 'in the words to copy on every grid · a change changes them all' : 'on ' + on + ' of ' + N + (N === 1 ? ' card' : ' cards') + ' · a change changes them all'));
    const row = el('div', 'v80pr'), sv = el('button', 'v80psave', 'Save'), del = el('button', 'v80pdel', '✕ Remove from the set'); sv.type = del.type = 'button';
    const msg = el('p', 'v80pm'); msg.setAttribute('aria-live', 'polite');
    const all = el('button', 'v80pall', 'All ' + P.length + ' words ✎'); all.type = 'button'; all.title = 'The word editor: the whole list';
    row.append(sv, del); pop.append(row, msg, all);
    const keys = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); sv.click(); } if (e.key === 'Escape') { e.preventDefault(); v80PopClose(); } };
    fa.addEventListener('keydown', keys); if (fc) fc.addEventListener('keydown', keys);
    fa.addEventListener('input', () => { pick = ''; msg.textContent = ''; show(); place(); });
    sv.addEventListener('click', e => { e.stopPropagation(); const bad = v80Save(it.a, fa.value, fc ? fc.value : null, pick); if (bad) { msg.textContent = bad; return; } v80PopClose(); });
    del.addEventListener('click', e => { e.stopPropagation(); const bad = v80Drop(it.a); if (bad) { msg.textContent = bad; return; } v80PopClose(); });
    all.addEventListener('click', e => { e.stopPropagation(); v80ToWord(it.a); });
    document.body.append(pop); show();
    /* beside the square: under it when there is room, else over it; always whole on the screen */
    function place() { const [x, y, w, hh] = h.box, pw = pop.offsetWidth, ph = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
      let L = x + w / 2 - pw / 2, T = y + hh + 8; if (T + ph > vh - 8) T = y - ph - 8; if (T < 8) { T = Math.max(8, Math.min(vh - ph - 8, y)); L = x + w + 10 > vw - pw - 8 ? x - pw - 10 : x + w + 10; }
      pop.style.left = Math.max(8, Math.min(vw - pw - 8, L)) + 'px'; pop.style.top = Math.max(8, Math.min(vh - ph - 8, T)) + 'px'; }
    place(); v80Ring(h.box); if (!matchMedia('(pointer:coarse)').matches) { fa.focus({preventScroll: true}); fa.select(); }
  }
  function v80Redraw() { V76SIG = ''; const pap = $('v77Pap'); if (pap) delete pap.dataset.k; renderBoard(); }
  function v80Save(old, a, c, pick) {   /* the word changes in the set (its line of the list, as the editor does it): every card with it changes */
    a = String(a || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!a) return 'Type a word, or remove it from the set.';
    const same = a.toLowerCase() === old.toLowerCase(); if (!same && pool().some(p => p.a.toLowerCase() === a.toLowerCase())) return '“' + a + '” is in the set already.';
    if (pick && !v71Keep(a, pick)) return 'No room for more pictures in this browser.';
    let r = v80Row(old); if (!r) { renderMake(); r = v80Row(old); } if (!r) return 'This word is not on the list any more.';
    if (same && (c == null || c === r.querySelector('.c').value)) { if (pick) { V80FLASH = a; v80Redraw(); v80Flash(0); } return ''; }
    r.querySelector('.a').value = a; if (c != null) r.querySelector('.c').value = c;
    r.querySelector('.a').dispatchEvent(new Event('input', {bubbles: true}));
    V80FLASH = a; v80Flash(0); return '';
  }
  function v80Drop(old) {
    let r = v80Row(old); if (!r) { renderMake(); r = v80Row(old); } if (!r) return 'This word is not on the list any more.';
    ensureOwn(); r = v80Row(old); if (r) r.remove(); tidyRows(); syncOwn(); return '';
  }
  function v80Flash(n) {   /* after Save: the sheet is drawn again; the new word's places on it glow once */
    setTimeout(() => {
      if (!V80FLASH || !v76Here()) return; const a = V80FLASH;
      const cvs = [...document.querySelectorAll('#pCenter .v76pp canvas')].filter(c => c.__v80 && c.getBoundingClientRect().height > 20 && c.__v80.some(o => o.a === a));
      if (!cvs.length) { if (n < 12) v80Flash(n + 1); return; }
      V80FLASH = '';
      cvs.forEach(cv => { const b = cv.getBoundingClientRect(), sx = cv.width / b.width, sy = cv.height / b.height;
        cv.__v80.filter(o => o.a === a).forEach(o => { const box = [b.left + o.r[0] / sx, b.top + o.r[1] / sy, o.r[2] / sx, o.r[3] / sy]; if (box[1] + box[3] > 0 && box[1] < innerHeight) v80Ring(box); }); });
    }, n ? 160 : 450);
  }

  /* ── 3, the maker: the tile's window of a word with no picture says it, with the same six pictures ── */
  { const o0 = v59Open; v59Open = function (i, q) { o0.apply(this, arguments); if (railOpen !== 'tile' || TILE !== i || !game().pics) return;
      const pop = $('rpop'), fa = pop.querySelector('input.pa'), wp = pop.querySelector('.v71wp'), pb = pop.querySelector('.v71pic'); if (!fa || !wp || pop.querySelector('.v80np')) return;
      let mine = '';   /* the picture chosen in this window */
      const word = () => fa.value.trim(), lw = () => word().toLowerCase();
      const cur = () => { const v = V71P[lw()]; return v && v === mine && ICO[v] ? v : ''; };
      const np = v80NoPic(word, cur, k => { const w = word(); if (!w) return; if (!v71Keep(w, k)) { const m = pop.querySelector('.pm'); if (m) { m.className = 'pm bad'; m.textContent = 'No room for more pictures in this browser.'; } return; }
        mine = k; if (pb) { pb.innerHTML = k ? icSvg(k) : V71PI; pb.classList.toggle('none', !k); } renderBoard(); show(); });
      np.classList.add('v80npm'); wp.after(np);
      const show = () => { const w = word(), v = V71P[lw()], was = np.hidden; np.hidden = !w || !!PIC[lw()] || (!!v && !(v === mine && ICO[v])); if (!np.hidden) np.v80draw();
        if (was !== np.hidden) { const t = document.querySelector('#pCenter .v59q[data-i="' + TILE + '"]'); if (t) placeBy(pop, t); } };   /* the window grew: whole on the screen again */
      fa.addEventListener('input', () => { mine = ''; show(); }); show();
      placeBy(pop, document.contains(q) ? q : document.querySelector('#pCenter .v59q[data-i="' + i + '"]') || q); }; }

  /* ══ 4. Grade · Topic · Set under the cards window ══ */
  { const r1 = document.querySelector('#v63Tray .v63r1'), th = r1 && r1.querySelector(':scope > .v54right');
    if (r1) { const f = el('div', 'v54f v80setf'), l = el('span', 'rh', 'Set'), b = el('button', 'v80setb'), rs = el('button', 'v80rst', 'Reset to the set');
      b.type = rs.type = 'button'; b.id = 'v80SetB'; rs.id = 'v80Rst'; b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<span aria-hidden="true">≡</span><span class="nm"></span><span aria-hidden="true">▾</span>';
      b.addEventListener('click', e => { e.stopPropagation(); v59Ready(b); });
      rs.addEventListener('click', e => { e.stopPropagation(); v80Reset(); });
      f.append(l, b, rs); if (th) th.before(f); else r1.append(f); } }
  { const t0 = v63Tray; v63Tray = function () { t0.apply(this, arguments); const t = $('v63Tray'), mid = $('v54mid'); if (!t) return;
      const on = v80Win(); t.classList.toggle('v80win', on); if (!on) return;
      t.classList.remove('v75off', 'v74c'); t.classList.add('v69one');
      const b = $('v80SetB'), rb = $('v63ReadyB'); if (b) { b.querySelector('.nm').textContent = rb ? rb.querySelector('.nm').textContent : v57SetName(); b.title = 'Another ready list of the topic, or a holiday — the cards change, the settings stay'; }
      const rs = $('v80Rst'); if (rs) { rs.hidden = !v80CanReset(); if (!rs.hidden) rs.title = '“' + v80From().nm + '” as it was. Your changed list stays in ✎ My word list → The last list'; }
      v80SubjFix($('v63Subj'));
      const hgt = t.offsetHeight; if (hgt && mid) { V63TH = hgt; mid.style.setProperty('--tr', (hgt + 10) + 'px'); } }; }
  /* a new grade from the window keeps the card's size (on the cover a grade brings its own size) */
  document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('#v63Tray #segWho button'); if (!b || !v80Win() || b.getAttribute('aria-checked') === 'true') return;
    V80KEEPN = S.n; setTimeout(() => { V80KEEPN = 0; }, 0); }, true);
  { const f0 = fixGame; fixGame = function () { if (V80KEEPN) { S.n = V80KEEPN; V80KEEPN = 0; } return f0.apply(this, arguments); }; }

  /* ══ 5, 6: the window ══ */
  { const b0 = v76Build; v76Build = function () { const w = b0.apply(this, arguments), wl = w.querySelector('.v79words .v79wl'); if (wl) wl.remove();   /* «Words · 21 words» → «21 words ✎ Edit» */
      const pan = w.querySelector('.v76panel');
      if (pan) pan.addEventListener('click', e => { if (e.target.closest && e.target.closest('#v79Each')) V77V = 'all'; }, true);   /* a color each: every card differs — all pages show it */
      return w; }; }
  { const p0 = v76Pv; v76Pv = function () { p0.apply(this, arguments); const w = document.querySelector('#pCenter .v76pp'); if (!w) return;
      const P = pool(), wn = $('v77Wn'); if (wn) wn.textContent = P.length + (P.length === 1 ? ' word' : ' words');
      const ed = $('v77Edit'); if (ed) ed.title = 'The word editor: change a word, add or take one off. A click on a word of a page changes it right here';
      const pop = $('v80Pop'); if (pop && !pool().some(p => p.a === pop.dataset.a)) v80PopClose();
      v63Tray(); }; }   /* the strip under the window says what is on the cards now (a word changed here does not go through render) */
