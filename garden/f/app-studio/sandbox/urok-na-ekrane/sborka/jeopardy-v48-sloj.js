  /* ══ v4.8 (30.11, the author's pass over v4.7): a category has its own ✨ and 🎲; the big dice is gone; no prose on the working screen ══ */

  /* ── the tools under a category's name: ✎ the name · ✨ write its column · 🎲 another category ── */
  const COLBUSY = new Set();
  const plainTitle = () => { const t = String(S.title || '').trim(); return t && t !== 'Review game' && !Object.values(SAMPLES).some(x => x && x.title === t) ? t : ''; };
  const colTopic = () => S.ait || plainTitle();
  function colTools(h, ci) {
    const c = cat(ci), name = String(c.name || '').trim(), nm = el('span', 'chn', h.textContent); h.textContent = '';
    const tb = el('span', 'cht'), busy = COLBUSY.has(ci);
    const mk = (cls, txt, title, fn) => {
      const b = el('button', 'chb ' + cls, txt); b.type = 'button'; b.title = title; b.setAttribute('aria-label', (name || 'Category ' + (ci + 1)) + ': ' + title);
      b.addEventListener('click', e => { e.stopPropagation(); if (b.disabled) return; touch(); fn(b); });
      b.addEventListener('keydown', e => e.stopPropagation());
      return b;
    };
    tb.append(mk('ed', '✎', 'Name this category', () => popOpen(ci, -1)));
    const ai = mk('ai', '✨', name ? 'Write this column for me: ' + S.nr + ' questions on “' + name + '”, easy to hard. 📌 lines stay'
      : colTopic() ? 'Write this column for me: a new category on “' + colTopic() + '”. 📌 lines stay' : 'Name the category first — then ✨ writes its questions', () => colAI(ci));
    const rule = isGen() && c.kind, dt = rule ? 'Another kind of problems in this column — new numbers, the code works out the answers'
      : S.ait ? 'Another category on “' + S.ait + '”, written for you. 📌 lines stay' : 'Another ready category for ' + whoName() + ' — facts you can check. 📌 lines stay';
    const die = mk('die', '', dt, b => colDice(ci, b)); die.innerHTML = DIE_S;
    if (busy) { ai.disabled = die.disabled = true; ai.classList.add('busy'); }
    tb.append(ai, die); h.append(tb, nm);
  }
  /* ✨ for a column: with a name — its questions, each square from another side of it; without — a new category on the board's topic */
  function colAI(ci) {
    const name = String(cat(ci).name || '').trim();
    if (!name && !colTopic()) { popOpen(ci, -1); return; }
    colWrite(ci, name || colTopic(), !name, false);
  }
  async function colWrite(ci, topic, newName, again) {
    if (COLBUSY.has(ci)) return;
    if (POP) popClose();
    COLBUSY.add(ci); renderGrid();
    const d = await post('/api/board', {topic: String(topic).slice(0, 60), grade: aiGrade(), again: !!again});
    COLBUSY.delete(ci);
    const cats = d && d.ok && Array.isArray(d.cats) ? d.cats.filter(x => x && x.name && Array.isArray(x.tiles) && x.tiles.length) : [];
    if (!cats.length) { renderGrid(); tip((d && d.message) || AWAY); return; }
    const u = snap(), c = cat(ci);
    let at;
    if (newName) {
      const have = new Set(S.cats.slice(0, S.nc).map(x => String(x.name || '').trim().toLowerCase()));
      const w = cats.find(x => !have.has(String(x.name).trim().toLowerCase())) || cats[0];
      c.name = String(w.name).slice(0, 40); at = r => pick(w.tiles, r);
    } else at = r => pick(cats[r % cats.length].tiles, r);   /* a square from each part of the topic, the levels still grow */
    delete c.kind; c.auto = 0;
    let n = 0;
    c.tiles.slice(0, S.nr).forEach((t, r) => { if (t.p) return; const x = at(r); t.q = String(x.q || ''); t.a = String(x.a || ''); t.ai = 1; delete t.g; n++; });
    mine(); buildList(); afterChange();
    tip('✨ “' + c.name + '” — ' + n + ' new', u);
  }
  /* 🎲 for a column: again from the same place — another kind under Math, another category on the topic, another ready category */
  function colDice(ci, b) {
    spin(b); if (POP) popClose();
    const c = cat(ci), u = snap();
    if (isGen() && c.kind) {
      const used = new Set(S.cats.slice(0, S.nc).map(x => x.kind).filter(Boolean)), ks = FM.kinds(S.band), i = ks.findIndex(k => k.id === c.kind);
      const k = ks.slice(i + 1).concat(ks.slice(0, i + 1)).find(x => !used.has(x.id)) || ks[(i + 1) % ks.length];
      setKind(c, k.id); c.name = FM.title(k.id, S.band, dressOf()); c.auto = 1;
      c.tiles.slice(0, S.nr).forEach((t, r) => { if (free(t)) genTile(ci, r, t); });
      mine(); buildList(); afterChange(); tip('🎲 ' + k.name, u); return;
    }
    if (S.ait) { colWrite(ci, S.ait, true, true); return; }
    const have = new Set(S.cats.slice(0, S.nc).map(x => String(x.name || '').trim().toLowerCase())), pool = [];
    readyOf(S.who).forEach(k => SAMPLES[k].cats.forEach(x => { if (!have.has(x.name.toLowerCase()) && !pool.some(y => y.name === x.name)) pool.push(x); }));
    const w = pool[Math.floor(Math.random() * pool.length)]; if (!w) return;
    c.name = w.name; delete c.kind; delete c.auto;
    c.tiles.slice(0, S.nr).forEach((t, r) => { if (t.p) return; const x = pick(w.tiles, r); t.q = x.q; t.a = x.a; delete t.g; delete t.ai; });
    mine(); buildList(); afterChange(); tip('🎲 “' + w.name + '”', u);
  }

  /* ── the line under the board: a number you can click, not a sentence ── */
  function emptyChip(k) {
    const b = el('button', 'lnk emp', k + ' empty'); b.type = 'button';
    b.title = k + ' square' + (k > 1 ? 's have' : ' has') + ' no question — the class can’t pick ' + (k > 1 ? 'them' : 'it') + '. Click: the first one opens';
    b.addEventListener('click', () => {
      for (let r = 0; r < S.nr; r++) for (let ci = 0; ci < S.nc; ci++) if (!tile(ci, r).q.trim()) { popOpen(ci, r); return; }
    });
    return b;
  }
  /* ── the final round: off with one click; ★ Final + brings it back ── */
  function finOff() { const u = snap(); S.fin = NOFIN(); popClose(); tip('No final round', u); }
  $('dice').hidden = true;
