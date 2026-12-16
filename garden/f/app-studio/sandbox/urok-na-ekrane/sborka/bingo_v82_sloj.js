
  /* ══ v82 (14.12): the projector keeps every called word in sight — Dot's letter of 14.12 (garden-meta/AGENTY.md), passed on by the author.
     He saw the called words run off the edge of the screen and expects the class to see the whole list.
     1. The words wrap into rows in the order they were called, the last one marked. Two rows are kept from the first call,
        so the big word does not jump; a third row and the next ones open only when needed.
     2. Nothing is cut silently: if the rows would squeeze the big call, the type gets one step smaller, then the first words fold into
        «+8 earlier» — a button that opens the whole list.
     3. The word on the board now is never in the list: with a clue on the board the list would give the answer away. ══ */
  let V82ALL = false;   /* the whole list is open — opened from «+N earlier», not from Check a card */
  function v82Past() { const P = pool(), O = order(); return O.slice(0, BV === 'end' ? calledN() : Math.max(0, Math.min(S.cur, P.length))).map(ix => P[ix].a); }
  function v82Open() { V82ALL = true; BV = 'called'; renderBoard(); const b = $('v82Back'); if (b) b.focus({preventScroll: true}); }
  function v82All() {   /* the whole list: the words before the one on the board now, and a way back */
    const box = $('pCenter').querySelector('.called'); if (!box) return;
    const L = v82Past(), ws = el('div', 'ws'), r = el('div', 'bbs'), b = bb('‹ Back to the call', '', 'Back to the word on the board now (Esc)', toCall); b.id = 'v82Back';
    box.textContent = ''; wsGrid(ws, L); r.append(b); box.append(el('p', 'q', 'Called so far · ' + L.length), ws, r);
  }
  function v82Fit() {   /* the whole list (also «Check a card» without a printer) always ends above the buttons: the type steps down until it does */
    const pj = $('proj'), ctr = $('pCenter'), box = ctr.querySelector('.called'), ws = box && box.querySelector('.ws'), tb = $('pTL').querySelector('button'); if (!ws) return;
    if (tb) ctr.style.bottom = (pj.getBoundingClientRect().bottom - tb.getBoundingClientRect().top + 14) + 'px';
    const end = () => box.lastElementChild.getBoundingClientRect().bottom, lim = ctr.getBoundingClientRect().bottom + 1;
    let f = parseFloat(ws.style.getPropertyValue('--bf')) || 3.6;
    while (end() > lim && f > 1.6) { f -= .1; ws.style.setProperty('--bf', f.toFixed(2)); }
  }
  function v82Hist() {
    const pj = $('proj'), st = $('pStrip'), foot = st.parentNode, ctr = $('pCenter');
    foot.style.height = foot.style.bottom = ctr.style.bottom = ''; pj.classList.remove('v82h', 'v82s');
    if (live && BV === 'called') { v82Fit(); return; }
    if (!live || S.cur < 0 || (BV !== 'call' && BV !== 'end')) return;
    const L = v82Past(), last = BV === 'end' ? -1 : L.length - 1;
    pj.classList.add('v82h'); st.textContent = ''; $('pLbl').textContent = L.length ? 'Called so far' : '';
    const chips = L.map((t, i) => { const s = el('span', i === last ? 'prev' : '', t); st.append(s); return s; });
    /* the board's unit and the room left for the rows: the big call comes first */
    const pr = el('i'); pr.style.cssText = 'position:absolute;visibility:hidden;height:0;width:calc(var(--u)*100)'; foot.append(pr); const u = pr.offsetWidth / 100; pr.remove();
    const probe = el('span', '', 'A'); st.append(probe); const row = probe.offsetHeight; probe.remove();
    const gap = parseFloat(getComputedStyle(foot).rowGap) || 0, tb = $('pTL').querySelector('button'), over = tb ? pj.getBoundingClientRect().bottom - tb.getBoundingClientRect().top + Math.max(12, 2.4 * u) : 0;
    const base = Math.max(parseFloat(getComputedStyle(foot).bottom) || 0, over);   /* above the buttons, however many rows they take */
    const kids = [...(ctr.firstElementChild || ctr).children].filter(x => x.offsetHeight), a = kids[0], z = kids[kids.length - 1];
    const need = Math.max(BV === 'end' ? 0 : 36 * u, a ? z.offsetTop + z.offsetHeight - a.offsetTop + 3 * u : 0);
    const max = Math.max(row, pj.clientHeight - ctr.offsetTop - base - 2 * u - need), two = row * 2 + gap;
    const tall = () => { const t = foot.getBoundingClientRect().top; return [...st.children].reduce((m, x) => Math.max(m, x.getBoundingClientRect().bottom - t), 0); };
    let h = tall(), hid = 0;
    if (h > max + 1) { pj.classList.add('v82s'); h = tall(); }
    if (h > max + 1) {
      const m = el('button', 'more'); m.type = 'button'; m.title = 'Show every word called so far'; m.addEventListener('click', e => { e.stopPropagation(); v82Open(); }); st.prepend(m);
      while (h > max + 1 && hid < chips.length - 1) { chips[hid++].remove(); m.textContent = '+' + hid + ' earlier'; h = tall(); }
    }
    const H = Math.min(max, Math.max(h, two));
    foot.style.height = H + 'px'; foot.style.bottom = base + 'px'; ctr.style.bottom = (base + H + 2 * u) + 'px';
  }
  { const r0 = renderBoard; renderBoard = function () { if (BV !== 'called') V82ALL = false; r0.apply(this, arguments); if (live && BV === 'called' && V82ALL) v82All(); v82Hist(); }; }
  { const t0 = toAsk; toAsk = function () { V82ALL = false; t0(); }; }
  addEventListener('resize', () => { if (live) v82Hist(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (live) v82Hist(); });

