  /* ══ v4.7 (30.11, the author's scheme): the board is where the questions are written, the column says where they come from ══ */

  /* ── the column: four sources, one open at a time; the one on the board carries «on the board» ── */
  var SRC_OPEN = '', POP = null;
  const READY = {kids: ['kids', 'englishK', 'winter', 'halloween', 'thanks', 'val'], teens: ['teens', 'englishT', 'winter', 'halloween', 'thanks', 'val'],
    adults: ['adults', 'englishT', 'winter', 'halloween', 'thanks', 'val']};
  const READY_IC = {englishK: 'English', englishT: 'English', winter: '❄️', halloween: '🎃', thanks: '🍂', val: '❤️'};
  const srcNow = () => S.ait ? 'ai' : isGen() ? 'math' : S.sample ? 'ready' : 'own';
  const readyOf = who => READY[who] || READY.teens;
  /* the same kind of board for another age: the age board, English, or the same holiday */
  const twin = (k, who) => /^(kids|teens|adults)$/.test(k) ? who : /^english/.test(k) ? (who === 'kids' ? 'englishK' : 'englishT') : k;
  function drawSrcs() {
    const now = srcNow(), on = SRC_OPEN || now;
    document.querySelectorAll('#srcs .src').forEach(s => {
      const k = s.dataset.src; s.classList.toggle('now', k === now); s.classList.toggle('open', k === on);
      s.querySelector('.srch').setAttribute('aria-expanded', String(k === on));
    });
    seg('aiWho', WHO.map(([v, l, sub]) => [v, l, sub + ' — ✨ writes for this age']), S.who, v => { S.who = v; if (FM && !isGen()) S.band = v === 'kids' ? '35' : '68'; afterChange(); });
    if (FM) seg('mathSeg', BANDS.map(([v, l, sub]) => [v, l, sub + ' — the problems follow the grade']), isGen() ? S.band : '', v => {
      S.subj = 'math'; S.band = v; S.who = BAND_WHO[v] || S.who; SRC_OPEN = ''; renew('who');
    });
    seg('readyWho', WHO.map(([v, l, sub]) => [v, l, sub]), S.who, v => {
      const was = now === 'ready' ? S.sample : ''; S.who = v; if (FM && !isGen()) S.band = v === 'kids' ? '35' : '68';
      if (was) putReady(twin(was, v)); else afterChange();
    });
    const L = $('readyList'); L.textContent = '';
    readyOf(S.who).forEach(k => {
      const b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(S.sample === k));
      b.append(el('span', '', SAMPLES[k].title)); if (READY_IC[k]) b.append(el('small', '', READY_IC[k]));
      b.title = S.sample === k ? 'On the board now' : 'Put this board on — your pinned lines stay';
      b.addEventListener('click', () => { touch(); if (S.sample !== k) putReady(k); });
      L.append(b);
    });
  }
  document.querySelectorAll('#srcs .srch').forEach(b => b.addEventListener('click', () => {
    touch(); const k = b.parentNode.dataset.src, on = SRC_OPEN || srcNow();
    SRC_OPEN = on === k ? (k === srcNow() ? k : '') : k; drawSrcs();
    if (SRC_OPEN === 'ai' && $('aiTopic')) $('aiTopic').focus({preventScroll: true});
  }));
  if (!FM) document.querySelector('#srcs .src[data-src="math"]').hidden = true;
  /* a ready board on: the one picked, the holiday paint with a holiday board; pinned lines stay; yours come back with one click */
  function putReady(k) {
    const u = filled() || hasFin() ? snap() : null, pins = pinned(), fp = S.fin.p ? clone(S.fin) : null;
    if (open) closeQ(); if (fin) { fin = null; $('qv').hidden = true; }
    const hw = Object.keys(HOLB).find(w => HOLB[w] === k);
    S.subj = /^english/.test(k) ? 'english' : ''; if (hw) S.when = hw; else if (HOLB[S.when]) S.when = 'any';
    useSample(k); SRC_OPEN = '';
    pins.forEach(([ci, r, t]) => { if (S.cats[ci]) S.cats[ci].tiles[r] = t; }); if (fp) S.fin = fp; if (pins.length || fp) S.sample = '';
    buildList(); afterChange();
    tip('The ready board “' + S.title + '”.' + (pins.length ? ' Your pinned lines stay.' : '') + ' The dice brings the next one.', u && !u.sample ? u : null);
  }
  /* the big dice: again from the same source — on a ready board, the next ready board for this age */
  function rollReady() { const L = readyOf(S.who), i = L.indexOf(S.sample); putReady(L[(i + 1) % L.length]); }   /* not in the list (i = −1): the first one */

  /* ── the board writes: a click on a square opens a light field by it; a click anywhere else or Esc shuts it (the author: «щелкнул и все, и ушел») ── */
  const pop = el('div', 'cellpop'); pop.id = 'cellPop'; pop.hidden = true; pop.setAttribute('role', 'dialog'); document.body.append(pop);
  const fe = el('button', 'fined'); fe.type = 'button'; fe.id = 'finEd'; $('pInfo').before(fe);
  fe.addEventListener('click', e => { e.stopPropagation(); if (POP && POP.ci < 0) popClose(); else popOpen(-1, 0); });
  function finEdDraw() {
    fe.hidden = live; fe.textContent = '★ Final' + (hasFin() ? '' : ' +');
    fe.title = hasFin() ? 'The final round: one last question, every team bets — click to change it' : 'Add a final round: one last question, every team bets (optional)';
    if (live && POP) setTimeout(popClose);
  }
  function popAnchor() {
    if (!POP) return null;
    return POP.ci < 0 ? fe : POP.r < 0 ? document.querySelector('#gv .ch[data-ci="' + POP.ci + '"]') : tileOf(POP.ci, POP.r);
  }
  function placePop() {
    const a = popAnchor(); if (!a || pop.hidden) return;
    const r = a.getBoundingClientRect(), W = Math.min(380, innerWidth - 16);
    pop.style.width = W + 'px';
    const H = pop.offsetHeight, left = Math.max(8, Math.min(r.left + r.width / 2 - W / 2, innerWidth - W - 8));
    let top = r.bottom + 8; if (top + H > innerHeight - 8 && r.top - 8 - H > 8) top = r.top - 8 - H;
    pop.style.left = left + 'px'; pop.style.top = Math.max(8, Math.min(top, innerHeight - H - 8)) + 'px';
  }
  function popOpen(ci, r) {   /* ci < 0 — the final round; r < 0 — the name of the category */
    if (POP) popClose(); buildList();
    const groups = document.querySelectorAll('#qlist .qcat');
    const node = ci < 0 ? document.querySelector('#qlist .qcat.fin') : r < 0 ? groups[ci] && groups[ci].firstElementChild : rowOf(ci, r);
    if (!node) return;
    POP = {ci, r}; pop.textContent = '';
    if (ci >= 0) {
      const hd = el('div', 'cph'); hd.append(el('span', '', r < 0 ? 'Category ' + (ci + 1) + (isGen() ? ' · its kind' : '') : (cat(ci).name || 'Category ' + (ci + 1)) + ' · ' + val(r)));
      hd.append(el('small', '', 'Esc or a click outside — done')); pop.append(hd);
    }
    pop.append(node);
    if (r < 0 && ci >= 0 && isGen()) { const ch = node.parentNode === pop && pop.querySelector('.kchips'), kb = pop.querySelector('.kbtn'); if (ch) ch.hidden = false; if (kb) kb.hidden = true; }
    if (ci >= 0 && r >= 0) sparkle(ci, r, node);
    pop.setAttribute('aria-label', ci < 0 ? 'The final round' : r < 0 ? 'Category ' + (ci + 1) : rowName(ci, r));
    pop.hidden = false; placePop();
    pop.querySelectorAll('.lq').forEach(fit); placePop();
    if (ci >= 0 && r >= 0) selTile(ci, r);
    const h = popAnchor(); if (h && r < 0) h.classList.add('sel');
    const f = ci < 0 ? pop.querySelector('.lq') : r < 0 ? pop.querySelector('.cin') : pop.querySelector('.lq');
    if (f) { f.focus({preventScroll: true}); const n = f.value.length; try { if (r < 0 && ci >= 0) f.select(); else f.setSelectionRange(n, n); } catch (e) {} }   /* a name is renamed whole, a question goes on */
  }
  function popClose() {
    if (!POP) return; POP = null; pop.hidden = true; pop.textContent = ''; selTile(-1, 0);
    document.querySelectorAll('#gv .ch.sel').forEach(x => x.classList.remove('sel'));
    clearTimeout(edT); save(); buildList(); renderGrid(); renderSrc(); renderPath(); renderEst();
  }
  /* ✨ for one square: a question on the category, at the square's level — beside the dice when the line has none */
  function sparkle(ci, r, row) {
    const bt = row.querySelector('.bt'), t = tile(ci, r); if (!bt || bt.querySelector('.die')) return;   /* a line with its dice (new numbers, another ✨ question) needs no second button */
    const b = el('button', 'spk', '✨'); b.type = 'button'; b.setAttribute('aria-label', rowName(ci, r) + ': write it for me');
    const name = () => String(cat(ci).name || '').trim();
    b.title = name() ? 'Write this square for me: a ' + val(r) + ' question on “' + name() + '”' : 'Name the category first — ✨ writes a question on it';
    b.addEventListener('click', async () => {
      if (!name()) { popOpen(ci, -1); return; }
      b.disabled = true; b.classList.add('busy');
      const avoid = cat(ci).tiles.slice(0, S.nr).filter((x, j) => j !== r && x.q.trim()).map(x => x.q).concat(t.q ? [t.q] : []).slice(0, 6);
      const d = await post('/api/tile', {topic: S.ait || name(), grade: aiGrade(), category: name().slice(0, 40), level: Math.round(1 + r * 4 / Math.max(1, S.nr - 1)), avoid});
      b.disabled = false; b.classList.remove('busy');
      if (!d.ok || !d.q) { tip(d.message || AWAY); return; }
      t.q = String(d.q); t.a = String(d.a || ''); t.ai = 1; delete t.g; mine();
      if (POP && POP.ci === ci && POP.r === r) { setRow(row, t); save(); renderGrid(); renderSrc(); renderPath(); savedFlash(); placePop(); }
      else { save(); renderGrid(); renderSrc(); }
    });
    bt.prepend(b);
  }
  /* a click outside shuts the field — the square that opened it shuts it too (its own click) */
  addEventListener('pointerdown', e => { if (!POP) return; const a = popAnchor(); if (pop.contains(e.target) || (a && a.contains(e.target))) return; popClose(); }, true);
  addEventListener('keydown', e => {
    if (!POP) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const k = POP; popClose(); const a = k.ci < 0 ? fe : k.r < 0 ? null : tileOf(k.ci, k.r); if (a) a.focus({preventScroll: true}); return; }
    if (e.key === 'Enter' && pop.contains(e.target) && (e.target.classList.contains('la') || (e.target.classList.contains('cin') && POP.r < 0))) { e.preventDefault(); e.stopPropagation(); popClose(); }
  }, true);
  pop.addEventListener('click', e => { if (e.target.closest('.kchips button') && POP) { const k = POP; setTimeout(() => popOpen(k.ci, k.r), 0); } });
  addEventListener('scroll', () => { if (POP) placePop(); }, true);
  addEventListener('resize', () => { if (POP) placePop(); });
