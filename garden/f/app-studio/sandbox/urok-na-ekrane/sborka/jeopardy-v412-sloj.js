  /* ══ v4.12 (30.11, night, the author over v4.10 — v4.11 taken back): the column's ✎ ✨ 🎲 show under the pointer;
       ✨ hears the teacher's own words on every level — the board, the category, the square (the topic first, the words second);
       a 📌 square shows its pin on the board; ★ Final off is grey, not struck through ══ */

  /* ── ✨ + your words. The server takes 60 letters of topic: the topic and the words share them ── */
  let ASK = null;   /* the words of the ✨ that runs now; null — the board's own words */
  const askJoin = (base, note) => {
    base = String(base || '').replace(/\s+/g, ' ').trim(); note = String(note || '').replace(/\s+/g, ' ').trim();
    if (!note) return base.slice(0, 60);
    note = note.slice(0, 40);
    return (base.slice(0, Math.max(12, 57 - note.length)).trim() + ' — ' + note).slice(0, 60);
  };
  const post410 = post;
  post = function (path, body) {
    if (path === '/api/board' || path === '/api/tile') {
      const n = ASK !== null ? ASK : String(S.note || '').trim();
      if (n) body = Object.assign({}, body, {topic: askJoin(body.topic, n)});
    }
    return post410(path, body);
  };
  /* the request leaves before the first await, so the words are set only while it is being sent */
  const withAsk = (note, fn) => { ASK = String(note || '').trim() || String(S.note || '').trim(); try { return fn(); } finally { ASK = null; } };
  const colAI410 = colAI;
  colAI = function (ci) { return withAsk(cat(ci).note, () => colAI410(ci)); };

  /* the board's words: beside the topic, always there */
  {
    const lb = el('label', 'tin tnote'), inp = el('input'); inp.id = 'topicNote'; inp.type = 'text'; inp.maxLength = 40; inp.autocomplete = 'off';
    inp.placeholder = '+ tell ✨ more: only Africa…';
    inp.setAttribute('aria-label', 'Your words for ✨ — it writes on the topic and listens to them');
    inp.title = 'Your words for ✨ on the whole board, every column and every square: what to keep to, what to leave out';
    inp.value = String(S.note || '');
    inp.addEventListener('input', () => { S.note = inp.value; save(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('topicAI').click(); } });
    lb.append(inp); $('topicAI').before(lb);
  }

  /* ✨ for one square, with the words of the square (or of its column, or of the board) */
  async function tileAI(ci, r, b) {
    const t = tile(ci, r), name = String(cat(ci).name || '').trim();
    if (!name) { popOpen(ci, -1); return; }
    b.disabled = true; b.classList.add('busy');
    const avoid = cat(ci).tiles.slice(0, S.nr).filter((x, j) => j !== r && x.q.trim()).map(x => x.q).concat(t.q ? [t.q] : []).slice(0, 6);
    const p = withAsk(t.note || cat(ci).note, () => post('/api/tile', {topic: S.ait || name, grade: aiGrade(), category: name.slice(0, 40), level: Math.round(1 + r * 4 / Math.max(1, S.nr - 1)), avoid}));
    const d = await p;
    b.disabled = false; b.classList.remove('busy');
    if (!d.ok || !d.q) { tip(d.message || AWAY); return; }
    t.q = String(d.q); t.a = String(d.a || ''); t.ai = 1; delete t.g; delete t.s; mine();
    const row = POP && POP.ci === ci && POP.r === r ? pop.querySelector('.qr') : null;
    if (row) { setRow(row, t); save(); renderGrid(); renderSrc(); renderPath(); savedFlash(); placePop(); }
    else { save(); renderGrid(); renderSrc(); }
  }
  /* the line «✨ + your words» at the foot of the field of a category and of a square */
  function askRow(ci, r) {
    const c = cat(ci), t = r >= 0 ? tile(ci, r) : null, own = r >= 0 ? t : c;
    const box = el('div', 'ask'), inp = el('input', 'askin'), b = el('button', 'askb', '✨');
    inp.type = 'text'; inp.maxLength = 40; inp.autocomplete = 'off'; inp.value = String(own.note || '');
    inp.placeholder = r >= 0 ? '+ tell ✨ more about this question…' : '+ tell ✨ more about this column…';
    inp.setAttribute('aria-label', 'Your words for ✨ — ' + (r >= 0 ? 'this square' : 'this column'));
    inp.addEventListener('input', () => { if (inp.value.trim()) own.note = inp.value; else delete own.note; save(); });
    b.type = 'button';
    const name = String(c.name || '').trim();
    b.title = r >= 0 ? (name ? 'Write this square for me: a ' + val(r) + ' question on “' + name + '” — with your words, if you wrote any' : 'Name the category first — ✨ writes a question on it')
      : name ? 'Write this whole column for me: ' + S.nr + ' questions on “' + name + '”, easy to hard. 📌 lines stay'
      : colTopic() ? 'Write this column for me: a new category on “' + colTopic() + '”. 📌 lines stay' : 'Name the category first — then ✨ writes its questions';
    b.setAttribute('aria-label', r >= 0 ? rowName(ci, r) + ': write it for me' : (name || 'Category ' + (ci + 1)) + ': write the column for me');
    if (COLBUSY.has(ci)) { b.disabled = true; b.classList.add('busy'); }
    const go = () => { if (b.disabled) return; touch(); if (r >= 0) tileAI(ci, r, b); else colAI(ci); };
    b.addEventListener('click', go);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } });
    box.append(inp, b); return box;
  }
  const popOpen410 = popOpen;
  popOpen = function (ci, r) {
    popOpen410(ci, r);
    if (!POP || ci < 0) return;
    pop.querySelectorAll('.spk').forEach(x => x.remove());   /* the square's ✨ moves down, beside its words */
    if (r < 0 && isGen() && cat(ci).kind) return;   /* a kind of problems: the code writes it, ✨ has nothing to hear */
    pop.append(askRow(ci, r)); placePop();
  };

  /* ── the board: the tools of a column show while the pointer is on it; a 📌 square shows its pin ── */
  let HOTCI = -1;
  const ciOfNode = n => { if (!n || !n.closest) return -1; const h = n.closest('#gv .ch'); if (h) return +h.dataset.ci; const t = n.closest('#gv .tile'); return t && t.dataset.k ? +t.dataset.k.split('-')[0] : -1; };
  const markHot = () => document.querySelectorAll('#gv .ch').forEach(h => h.classList.toggle('colhot', HOTCI >= 0 && +h.dataset.ci === HOTCI));
  $('gv').addEventListener('pointerover', e => { if (live) return; const ci = ciOfNode(e.target); if (ci !== HOTCI) { HOTCI = ci; markHot(); } });
  $('gv').addEventListener('pointerleave', () => { HOTCI = -1; markHot(); });
  const renderGrid410 = renderGrid;
  renderGrid = function () {
    renderGrid410();
    if (live) return;
    markHot();
    document.querySelectorAll('#gv .tile').forEach(b => {
      const [ci, r] = String(b.dataset.k || '').split('-').map(Number); if (!(ci >= 0) || !(r >= 0)) return;
      if (!tile(ci, r).p) return;
      b.classList.add('pinned'); b.append(el('span', 'pinm', '📌'));
      b.title += ' · 📌 pinned: the dice and ✨ leave it';
    });
  };
  /* a pin set in the field shows on the board at once */
  pop.addEventListener('click', e => { if (e.target.closest('.pin, .clr') && POP) setTimeout(() => { renderGrid(); placePop(); }, 0); });
