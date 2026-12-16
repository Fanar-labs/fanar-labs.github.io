  /* ══ v77 (12.12): by the author's walk of v76 — dizajn/2026-12-12-bingo-v76-prohod-avtora.md, «Решения Claude для v77».
     His words: «всегда, когда есть какое-то изменение… я должен его видеть на экране»; «как мы можем играть, если мы еще ничего не
     распечатали?»; «seven lists… Какие 7 листов?»; «этот выпадающий список должен отлично нам демонстрировать содержимое»;
     «я ничего не могу здесь разобрать… мне тут нужно 2 режима… я не могу нажать ни на один из них».
     1. Students on the cover: the cards behind card 1 follow the number, «Card 1 of 30», «30 cards — all different».
     2. «▶ Play on the board» only once the cards are made: beside «Make the cards», and under Download on the print page.
     3. «≡ 7 sets»: a wide window — your own topic at the top (the ✨ field itself), every set of the topic as a tile with its words.
     4. The print page: one page large, ‹ › and the arrow keys; «All pages» — the pages large enough to see, a click opens one;
        Words — the first row of the panel; call cards and the caller list say what they are for. ══ */

  /* ── 1. Students on the cover ── */
  const V77BK = ['a', 'b', 'c'];   /* how cards 2, 3 and 4 lean behind card 1 */
  const v77Backs = () => Math.min(3, Math.max(0, NC() - 1));   /* 1 card — none behind; 4 and more — three, the label says the number */
  const v77Cov = () => { const p = document.querySelector('#pCenter .v63p'), cw = p && p.querySelector(':scope > .v62cw:not(.v75pile)'); return {p, cw, card: cw && cw.querySelector('.v55card')}; };
  function v77Back(k, W, H, u, cf) {   /* card k + 1 with its own words, as big as card 1 */
    const c0 = CK; let b; CK = k; try { b = v55CardEl(deal(k), v55Write() ? 'hand' : 'cover', -1, null); } finally { CK = c0; }
    b.classList.add('v75bk', V77BK[k - 1]); const no = b.querySelector('.v55ch .no'); if (no) no.textContent = 'Card ' + (k + 1);
    if (u) b.style.setProperty('--u', u); b.style.width = W + 'px'; b.style.height = H + 'px';
    const g = b.querySelector('.v55g'); if (g && cf) g.style.setProperty('--cf', cf); return b;
  }
  function v77Say() {   /* the number said twice: on card 1 and under the pile */
    const {p, card} = v77Cov(); if (!p) return; const N = NC();
    const no = card && card.querySelector('.v55ch .no'); if (no) no.textContent = 'Card 1 of ' + N;
    let t = p.querySelector(':scope > .v77n'); if (!t) { t = el('p', 'v77n'); t.setAttribute('aria-live', 'polite'); p.append(t); }
    t.textContent = ''; t.append(el('b', '', String(N)), N === 1 ? 'card' : v55Write() ? 'cards to fill in' : 'cards — all different');
    t.title = S.cfor === 'pairs' ? 'A card for each pair of the ' + S.cards + ' students' : S.cfor === 'teams' ? 'A card for each team of ' + S.team + ', ' + S.cards + ' students'
      : 'A card for each student: no two cards are the same';
  }
  /* the pile: built again whenever the cover is fitted (v75 did it for K–5 only; now every grade, and as many cards as there are) */
  v75Pile = function () {
    const {p, cw, card} = v77Cov(); if (!p) return;
    p.querySelectorAll('.v75pile').forEach(x => x.remove()); if (!card) return;
    cw.querySelectorAll('.v64bk').forEach(x => x.remove());   /* v64's empty frames: the real cards stand there */
    v77Say();   /* the label first: it moves card 1 a little */
    cw.style.width = card.offsetWidth + 'px';
    const P = p.getBoundingClientRect(), R = card.getBoundingClientRect(), u = card.style.getPropertyValue('--u'), g0 = card.querySelector('.v55g'), cf = g0 ? g0.style.getPropertyValue('--cf') : '';
    const pile = el('div', 'v62cw v75pile v77pile'); pile.setAttribute('aria-hidden', 'true'); pile.inert = true;
    const W = card.offsetWidth, H = card.offsetHeight;   /* card 1 leans a little: its box without the lean, by its middle */
    pile.style.left = ((R.left + R.right - W) / 2 - P.left - p.clientLeft).toFixed(1) + 'px'; pile.style.top = ((R.top + R.bottom - H) / 2 - P.top - p.clientTop).toFixed(1) + 'px';
    pile.style.width = W + 'px'; pile.style.height = H + 'px';
    for (let k = v77Backs(); k >= 1; k--) pile.append(v77Back(k, W, H, u, cf));   /* the deepest first */
    cw.after(pile);
  };
  /* − / +: the pile answers at once — a card slides in or out; the demo on card 1 goes on, nothing is drawn again */
  const v77Live = pile => [...pile.children].filter(x => !x.classList.contains('v77go'));
  const v77Gone = b => { b.classList.add('v77go'); if (reduce) { b.remove(); return; } b.classList.add('v77out'); setTimeout(() => b.remove(), 400); };
  function v77Grow(dir) {
    v77Say(); const {p, card} = v77Cov(); if (!p) return;
    const t = p.querySelector(':scope > .v77n'); if (t && !reduce) { t.classList.remove('v77pop'); void t.offsetWidth; t.classList.add('v77pop'); }
    const pile = p.querySelector(':scope > .v77pile'); if (!pile || !card) return;
    const L = v77Live(pile), want = v77Backs(), have = L.length, W = card.offsetWidth, H = card.offsetHeight, u = card.style.getPropertyValue('--u'), g0 = card.querySelector('.v55g'), cf = g0 ? g0.style.getPropertyValue('--cf') : '';
    if (want > have) { for (let k = have + 1; k <= want; k++) { const b = v77Back(k, W, H, u, cf); pile.prepend(b); if (!reduce) b.classList.add('v77in'); } return; }
    if (want < have) { L.slice(0, have - want).forEach(v77Gone); return; }
    if (!have || reduce) return;
    const g = L[0].cloneNode(true); g.classList.add('v77go', dir > 0 ? 'v77in' : 'v77out'); g.classList.remove(dir > 0 ? 'v77out' : 'v77in'); pile.prepend(g); setTimeout(() => g.remove(), 400);   /* the pile is full: one more slides in under it, or one slides out */
  }
  { const k0 = v76Kids; v76Kids = function () { const n0 = NC(); k0.apply(this, arguments); const n1 = NC(); if (n1 !== n0) v77Grow(n1 > n0 ? 1 : -1); }; }
  /* the room for the label under the pile: card 1 is a little smaller */
  { const f0 = v63Fit; v63Fit = function (box, call, cw) {
      f0.apply(this, arguments); const card = cw && cw.querySelector('.v55card');
      if (!card || !box || !box.isConnected || !box.classList.contains('v63p') || matchMedia('(max-width:640px)').matches) return;
      const fs = parseFloat(getComputedStyle(box).fontSize) || 16, H = box.clientHeight - call.offsetHeight - 22 - fs * 2.5, h = card.getBoundingClientRect().height, u = parseFloat(card.style.getPropertyValue('--u'));
      if (u && h > H && H > 40) card.style.setProperty('--u', Math.max(3, u * H / h).toFixed(2) + 'px'); }; }

  /* ── 2. «▶ Play on the board» once the cards are made ── */
  function v77PlayCover() {   /* the cover: hidden until the PDF of this set is downloaded; then beside «Make the cards», Students above the two */
    const row = document.querySelector('#pCenter .v63go.v76go'), pl = row && row.querySelector('.v76play'), l1 = row && row.querySelector('.v76l1'), mk = l1 && l1.querySelector('.v62go'), kids = row && row.querySelector('.v76kids');
    if (!pl || !mk || !kids) return false;
    const on = cardsInHand(), was = !pl.hidden && pl.classList.contains('v77play'); pl.hidden = !on; pl.classList.toggle('v77play', on);
    if (on && mk.nextElementSibling !== pl) mk.after(pl);
    if (on && kids.parentElement === l1) { const k0 = el('div', 'v77l0'); l1.before(k0); k0.append(kids); }   /* the three do not fit one line: Students goes over the two buttons */
    if (!on && kids.parentElement !== l1) { const k0 = kids.parentElement; l1.prepend(kids); if (k0 && k0.classList.contains('v77l0')) k0.remove(); }
    pl.title = 'The cards are made: the game on the whole screen — it calls the words and checks a winning card (Esc to come back)';
    return was !== on;
  }
  { const s0 = v76KidsShow; v76KidsShow = function () { s0.apply(this, arguments); if (v77PlayCover()) v74Fit(); }; }   /* more students than cards printed: Play waits for the new cards */
  { const c0 = v62Cover; v62Cover = function () { c0.apply(this, arguments); v77Say(); if (v77PlayCover()) v74Fit(); }; }
  const v77PlayBtn = (key, cls) => { const b = v57Btn('', key, () => { markStep('play'); openProj(); }, cls);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13 -8z"/></svg><span>Play on the board</span>';
    b.title = 'The game on the whole screen: it calls the words and checks a winning card (Esc to come back)'; return b; };
  function v77PrintPlay() { const r = $('v77Pr'); if (r) r.hidden = !cardsInHand(); }
  { const d0 = v76Download; v76Download = async function () {   /* the line after Download — one line, so Play under it stays in sight */
      await d0.apply(this, arguments); const m = $('v76Msg'), r = m && /^(?:Downloading|Saved): .+? · (\d+ pages?, [\d.]+ MB)$/.exec(m.textContent);
      if (r && m.classList.contains('ok')) { m.title = m.textContent; m.textContent = '✓ Downloaded · ' + r[1]; }
      v77PrintPlay(); }; }

  /* ── 3. ≡ 7 sets: a wide window ── */
  { const a0 = v74Ready; v74Ready = function () {
      const b = a0.apply(this, arguments), sp = b.querySelector('span'), n = parseInt(sp && sp.textContent, 10) || 0;
      if (sp) sp.textContent = n + (n === 1 ? ' set' : ' sets'); b.title = 'Every ready set of this topic, with its words — or a topic of your own'; return b; }; }
  let V77AIH = null;   /* where the ✨ field stood before the window took it: a stand-in of its size keeps that place */
  function v77AiTake(box) {
    if (!V57AIBOX) return; if (!V57AIBOX.closest('#rpop')) { const r = V57AIBOX.getBoundingClientRect(), ph = el('span', 'v77ph');
      ph.style.width = r.width + 'px'; ph.style.height = r.height + 'px'; ph.setAttribute('aria-hidden', 'true'); V57AIBOX.before(ph); V77AIH = ph; }
    box.append(V57AIBOX); const m = V57AIBOX.querySelector('.fcai-m'), inp = V57AIBOX.querySelector('input'); if (m && inp && !inp.disabled && !m.classList.contains('bad')) { m.textContent = ''; m.className = 'fcai-m'; }
  }
  function v77AiGive() {   /* the window is closed: the field goes back where it was */
    const ph = V77AIH; V77AIH = null;
    if (V57AIBOX && V57AIBOX.closest('#rpop') && !railOpen) { if (ph && ph.isConnected) ph.replaceWith(V57AIBOX); else { const sl = $('v69Ai'); if (sl) sl.append(V57AIBOX); } }
    if (ph && ph.isConnected) ph.remove();
  }
  { const c0 = railClose; railClose = function () {
      c0.apply(this, arguments); const p = $('rpop'); if (!p || !p.hidden) return;
      if (p.classList.contains('v77sets')) { p.classList.remove('v77sets'); ['width', 'max-height', 'left', 'top'].forEach(k => p.style.removeProperty(k)); }
      v77AiGive(); }; }
  { const t0 = v63Tray; v63Tray = function () {   /* the tray takes the field back to its slot; while the window is open the field stays in it */
      t0.apply(this, arguments); const a = document.querySelector('#rpop.v77sets:not([hidden]) .v77ai');
      if (a && railOpen === 'v59ready' && V57AIBOX && V57AIBOX.parentElement !== a) a.append(V57AIBOX); }; }
  const v77Four = L => { const n = L.length, at = [0, Math.floor(n / 4), Math.floor(n / 2), Math.floor(n * 3 / 4)], seen = new Set();   /* four from across the list, not the first four */
    return at.map(i => L[i]).filter(x => x && x.a && !seen.has(x.a.toLowerCase()) && seen.add(x.a.toLowerCase())); };
  function v77Tile(g, cur) {
    const on = g.id === cur, b = el('button', 'v77tile'); b.type = 'button'; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(on)); b.dataset.id = g.id;
    const tn = el('span', 'v77tn'); tn.append(el('b', '', g.name)); if (on) tn.append(el('i', 'v77on', '✓ on the cards'));
    const sm = el('span', 'v77sm'); v77Four(g.items).forEach(it => { const w = el('span', 'v77w'), ic = g.pics ? PIC[String(it.a).trim().toLowerCase()] : '';
      if (ic && (ic[0] === '#' || ICO[ic])) w.insertAdjacentHTML('beforeend', icSvg(ic)); w.append(el('span', '', it.a)); sm.append(w); });
    const n = new Set(g.items.map(x => String(x.a).toLowerCase())).size;
    b.append(tn, sm, el('small', '', /\d+ words/.test(g.sub || '') ? g.sub : (g.sub ? g.sub + ' · ' : '') + n + (n === 1 ? ' word' : g.pics ? ' pictures' : ' words')));
    b.title = on ? 'On the cards now' : 'Put ' + g.name + ' on the cards';
    b.addEventListener('click', e => { e.stopPropagation(); railClose(); if (!on) pickSet(g.id); }); return b;
  }
  function v77SetsPlace(pop) {   /* over the board, its width; on a phone — the width of the screen, under the button */
    const pr = pop.parentElement.getBoundingClientRect(), B = $('proj').getBoundingClientRect(), phone = innerWidth <= 640, m = phone ? 6 : 14, ref = popFor && $(popFor);
    let L, Wd, T, Bt;
    if (phone) { const r = ref ? ref.getBoundingClientRect() : B; L = m; Wd = innerWidth - 2 * m; T = Math.max(8, Math.min(r.bottom + 6, innerHeight - 440)); Bt = innerHeight - 8; }
    else { L = Math.max(B.left, 0) + m; Wd = Math.min(B.right, innerWidth) - m - L; T = Math.max(8, B.top + m); Bt = Math.min(innerHeight - 8, B.bottom - m); }
    pop.style.setProperty('width', Math.round(Wd) + 'px', 'important'); pop.style.setProperty('max-height', Math.round(Math.max(260, Bt - T)) + 'px', 'important');
    pop.style.left = Math.round(L - pr.left) + 'px'; pop.style.top = Math.round(T - pr.top) + 'px';
  }
  function v77Sets(pop) {
    const hol = S.game === 'hol', cur = v54Cur(), k = v59SubjNow(), base = g => ({id: g.id, name: baseName(g.name), sub: g.sub, items: g.items, pics: !!g.pics});
    const L = hol ? holOrder().map(h => ({id: 'hol:' + h, name: baseName(HOL[h].name), sub: (WHEN.find(x => x[0] === h) || [])[2] || '', items: HOL[h].items, pics: false}))
      : (k ? v57Ready(k) : gamesFor(S.who)).map(base);
    const nReady = L.length;
    if (!hol && ownItems().length) L.push({id: 'own', name: v57OwnName().replace(/^✎\s*/, '✎ '), sub: 'your own list', items: ownItems(), pics: false});
    pop.textContent = ''; pop.classList.add('v77sets'); pop.setAttribute('aria-label', 'Ready sets');
    /* the head: what these are, and a way out */
    const hd = el('div', 'v77hd'), x = el('button', 'v77x', '×');
    hd.append(el('b', '', hol ? 'Holidays · any grade, any subject' : (k ? v57SubjName(k) || subjName(k) : 'Ready sets') + ' · grades ' + whoShort()), el('small', '', nReady + (nReady === 1 ? ' ready set' : ' ready sets')), x);
    x.type = 'button'; x.title = 'Close (Esc)'; x.setAttribute('aria-label', 'Close');
    x.addEventListener('click', e => { e.stopPropagation(); const id = popFor; railClose(); if (id && $(id)) $(id).focus({preventScroll: true}); });
    /* the top strip: your own topic — the ✨ field itself, and your own words */
    const own = el('div', 'v77own'), ai = el('div', 'v77ai');
    own.append(el('b', 'v77ownl', '✎ Not here? Your own topic'), ai);
    if (V57AIBOX) v77AiTake(ai); else ai.append(el('p', 'v77noai', '✨ has stepped away for a while — your own list works as always.'));
    const ob = el('button', 'v77ownb', '✎ Type or paste my words'); ob.type = 'button'; ob.dataset.v55 = 'v77own-list'; ob.title = 'One word a line; «cat = a pet that purrs» — a word and its clue';
    ob.addEventListener('mousedown', e => e.preventDefault());   /* the field keeps its focus: its examples do not fold up under the pointer */
    ob.addEventListener('click', e => { e.stopPropagation(); railClose(); const o = $('v63OwnB'); if (o) o.click(); });
    own.append(el('span', 'v77or', 'or'), ob);
    /* every set as a tile: its name, four of its words, how it is called */
    const grid = el('div', 'v77grid'); grid.setAttribute('role', 'listbox'); grid.setAttribute('aria-label', 'Ready sets');
    L.forEach(g => grid.append(v77Tile(g, cur)));
    if (!nReady) grid.append(el('p', 'v77none', 'No ready ' + (v57SubjName(k) || '') + ' sets for grades ' + whoShort() + ' yet — type your own topic above.'));
    pop.append(hd, own, grid); pop.hidden = false; v77SetsPlace(pop);
    const f = grid.querySelector('[aria-selected="true"]') || grid.querySelector('button'); if (f) f.focus({preventScroll: true});
  }
  { const r0 = v59Ready; v59Ready = function (btn) { r0.apply(this, arguments); const pop = $('rpop'); if (railOpen !== 'v59ready' || !pop) return; v77Sets(pop); }; }
  addEventListener('resize', () => { const p = $('rpop'); if (p && !p.hidden && p.classList.contains('v77sets')) v77SetsPlace(p); });

  /* ── 4. the print page: one page large, or all pages; Words first; what call cards and the caller list are for ── */
  let V77V = 'one', V77PG = 0, V77TOK = 0, V77TTOK = 0, V77THD = true, V77RO = null, V77RT = 0;
  { const b0 = v76Build; v76Build = function () {
      const w = b0.apply(this, arguments), main = w.querySelector('.v76main'), pages = w.querySelector('.v76pages'), pan = w.querySelector('.v76panel');
      /* the left: one page / all pages, the page number; then the page with ‹ › — or the grid of pages */
      const left = el('div', 'v77left'), bar = el('div', 'v77bar');
      const vw = v76Seg('v77v', [['one', 'One page', 'One page large: ‹ › or the arrow keys turn the pages'], ['all', 'All pages', 'Every page of the file: a click opens one large']], 'Show', v => v77View(v)); vw.id = 'v77View';
      const no = el('p', 'v77no'); no.id = 'v77No'; no.setAttribute('aria-live', 'polite'); bar.append(vw, no);
      const one = el('div', 'v77one'); one.id = 'v77One';
      const pv = v57Btn('‹', 'v77prev', () => v77Go(-1), 'v77arr'), nx = v57Btn('›', 'v77next', () => v77Go(1), 'v77arr');
      pv.id = 'v77Prev'; nx.id = 'v77Next'; pv.setAttribute('aria-label', 'The page before (←)'); nx.setAttribute('aria-label', 'The next page (→)'); pv.title = 'The page before (←)'; nx.title = 'The next page (→)';
      const hold = el('div', 'v77hold'), pap = el('div', 'v77pap'); pap.id = 'v77Pap'; pap.setAttribute('role', 'img'); hold.append(pap); one.append(pv, hold, nx);
      pages.before(left); left.append(bar, one, pages); left.dataset.v = V77V;
      if (V77RO) V77RO.disconnect();
      V77RO = new ResizeObserver(() => { if (!hold.isConnected || V77V !== 'one') return; if (v77Fit()) { clearTimeout(V77RT); V77RT = setTimeout(v77Sheet, 140); } }); V77RO.observe(hold);
      /* the panel: Words is the first row, as a setting */
      const wr = el('div', 'v77words'), wn = el('span', 'v77wn'); wn.id = 'v77Wn';
      const ed = v57Btn('✎ Edit', 'v77edit', () => v76Words(), 'v77edit'); ed.id = 'v77Edit'; ed.title = 'The list of the set: change a word, add or take one off';
      wr.append(wn, ed); pan.prepend(v76Row('Words', wr, 'v77wrow'));
      const lk = pan.querySelector('#v76Words'); if (lk) lk.hidden = true;   /* the small link is this row now */
      [['v76OptCalls', 'A card per word — draw them from a bag'], ['v76OptCaller', 'The teacher ticks off each word called']].forEach(([id, t]) => {
        const l = pan.querySelector('#' + id), lab = l && l.closest('label'), sp = lab && lab.querySelector(':scope > span'); if (!sp) return;
        const col = el('span', 'v77ckt'); sp.replaceWith(col); col.append(sp, el('small', 'v77why', t)); lab.classList.add('v77ck'); });
      /* under Download: once the cards are printed, Play */
      const dw = pan.querySelector('.v76dlw'), pr = el('p', 'v77pr'); pr.id = 'v77Pr'; pr.hidden = true;
      pr.append(el('span', '', 'Cards printed?'), v77PlayBtn('v77play2', 'v77pb')); if (dw) dw.append(pr);
      return w; }; }
  function v77Fit() {   /* the page as large as the room between the arrows, in its own proportion */
    const pap = $('v77Pap'), hold = pap && pap.parentElement; if (!hold || V77V !== 'one') return false;
    const [W, H] = v76WH(), aw = hold.clientWidth, ah = hold.clientHeight; if (aw < 20 || ah < 20) return false;
    const z = Math.min(aw / W, ah / H), w = Math.floor(W * z) + 'px', h = Math.floor(H * z) + 'px';
    if (pap.style.width === w && pap.style.height === h) return false; pap.style.width = w; pap.style.height = h; return true;
  }
  function v77Nav() {
    const P = v76Plan(), n = P.length, no = $('v77No'), pv = $('v77Prev'), nx = $('v77Next'), pap = $('v77Pap'); if (!no) return;
    V77PG = Math.max(0, Math.min(n - 1, V77PG));
    if (V77V === 'one') no.textContent = 'Page ' + (V77PG + 1) + ' of ' + n + ' · ' + v76PgName(P[V77PG]);
    else no.textContent = n + (n === 1 ? ' page' : ' pages') + ' · click one to see it large';
    if (pv) pv.disabled = V77PG <= 0; if (nx) nx.disabled = V77PG >= n - 1;
    if (pap) pap.setAttribute('aria-label', 'Page ' + (V77PG + 1) + ' of ' + n + ': ' + v76PgName(P[V77PG]));
  }
  function v77Sheet() {   /* the one page, drawn for the size it is shown at */
    if (V77V !== 'one') return; const pap = $('v77Pap'); if (!pap) return;
    v77Fit(); v77Nav(); const P = v76Plan(), pg = P[V77PG], [W] = v76WH(), w = parseFloat(pap.style.width) || 0, dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    const key = JSON.stringify([V76SIG, V77PG, w, dpr]); if (!w || !pg || pap.dataset.k === key) return; pap.dataset.k = key;
    const tok = ++V77TOK;
    fontsReady().then(() => { if (tok !== V77TOK || !pap.isConnected) return; const cv = v76Paint(pg, w * dpr / W); cv.setAttribute('aria-hidden', 'true'); pap.textContent = ''; pap.append(cv); });
  }
  function v77Thumbs() {   /* all pages: each a button; drawn for the size they are shown at */
    const box = $('v76Pages'); if (!box || V77V !== 'all') return;
    const figs = [...box.querySelectorAll('.v76pg')], P = v76Plan(); if (figs.length !== P.length) return;
    figs.forEach((f, i) => { if (f.dataset.v77) return; f.dataset.v77 = '1'; f.tabIndex = 0; f.setAttribute('role', 'button');
      f.setAttribute('aria-label', 'Page ' + (i + 1) + ': ' + v76PgName(P[i]) + ' — open it large'); f.title = 'Page ' + (i + 1) + ' large';
      const go = () => { V77PG = i; v77View('one', true); };
      f.addEventListener('click', e => { e.stopPropagation(); go(); }); f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
    figs.forEach((f, i) => f.classList.toggle('v77cur', i === V77PG));
    if (!V77THD) return; const s0 = figs[0] && figs[0].querySelector('.v76pgi'), cw = s0 ? s0.clientWidth : 0; if (!cw) return;
    V77THD = false; const [W] = v76WH(), dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), s = Math.min(3, Math.max(300 / W, cw * dpr / W)), tok = ++V77TTOK; let i = 0;
    const step = () => { if (tok !== V77TTOK) return; const t0 = performance.now();
      while (i < P.length && performance.now() - t0 < 24) { const sl = figs[i].querySelector('.v76pgi'), cv = v76Paint(P[i], s); cv.setAttribute('aria-hidden', 'true'); sl.textContent = ''; sl.append(cv); i++; }
      if (i < P.length) setTimeout(step, 0); };
    fontsReady().then(step);
  }
  function v77Show() {
    const L = document.querySelector('#pCenter .v77left'); if (!L) return; L.dataset.v = V77V;
    const seg = $('v77View'); if (seg) seg.querySelectorAll('button[data-v]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === V77V)));
    if (V77V === 'one') v77Sheet(); else v77Thumbs(); v77Nav();
  }
  function v77View(v, focus) {
    if (v !== V77V) { V77V = v; v77Show(); }
    if (v === 'all') { const box = $('v76Pages'), f = box && box.querySelectorAll('.v76pg')[V77PG];
      if (f) { box.scrollTop += f.getBoundingClientRect().top - box.getBoundingClientRect().top - 12; if (focus) f.focus({preventScroll: true}); } }
    else if (focus) { const b = $('v77Next'); if (b && !b.disabled) b.focus({preventScroll: true}); else { const p = $('v77Prev'); if (p) p.focus({preventScroll: true}); } }
  }
  function v77Go(d) { const n = v76Plan().length, k = Math.max(0, Math.min(n - 1, V77PG + d)); if (k === V77PG) return; V77PG = k; v77Sheet(); }
  { const p0 = v76Pv; v76Pv = function () {
      const b0 = $('v76Pages'), f0 = b0 && b0.firstElementChild; p0.apply(this, arguments);
      const box = $('v76Pages'); if (!box || !document.querySelector('#pCenter .v76pp')) return;
      if (box.firstElementChild !== f0) { V76TOK++; V77THD = true; V77TTOK++; }   /* new small pages laid out: v76's drawing is stopped — these views draw, at their size */
      const [W, H] = v76WH(), L = document.querySelector('#pCenter .v77left'); if (L) L.style.setProperty('--par', (W / H).toFixed(4));
      const P = pool(), wn = $('v77Wn'); if (wn) wn.textContent = P.length + (P.length === 1 ? ' word' : game().pics ? ' words and pictures' : ' words');
      v77PrintPlay(); v77Show(); }; }
  /* ← → turn the pages of the one-page view (v76 keeps them off the set under the board); PageUp / PageDown too */
  addEventListener('keydown', e => {
    if (!v76Here() || V77V !== 'one' || railOpen || PANEL || !$('pvw').hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const d = {ArrowLeft: -1, ArrowRight: 1, PageUp: -1, PageDown: 1}[e.key]; if (!d) return;
    const t = e.target; if (t && t.closest && t.closest('input:not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable="true"]')) return;
    e.preventDefault(); v77Go(d);
  }, true);
