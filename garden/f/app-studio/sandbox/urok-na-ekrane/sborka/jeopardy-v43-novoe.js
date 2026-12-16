//@@ modes
  function drawTaskModes() {
    const host = $('modePick'); host.textContent = '';
    const active = isGen() ? 'math' : 'any';
    const modes = [
      ['math', 'Math problems', 'New problems from a rule; the code works out each answer.'],
      ['any', 'Review any topic', 'Science, history, reading, or anything else you teach.']
    ];
    modes.forEach(([mode, label, note]) => {
      const b = el('button', 'task-option');
      b.type = 'button'; b.dataset.mode = mode; b.setAttribute('aria-pressed', String(mode === active));
      b.append(el('strong', '', label), el('small', '', note));
      b.addEventListener('click', () => {
        const next = mode === 'math' ? 'math' : S.subj === 'english' ? 'english' : '';
        if (next === S.subj) return;
        S.subj = next; source('subj'); buildList();
      });
      host.append(b);
    });
  }
//@@ dice
  function drawDice() {
    const d = $('dice'), ai = !isGen() && !!S.ait && !!window.FunclassAI;
    if (d.dataset.ai !== String(ai)) { d.dataset.ai = String(ai); d.innerHTML = ai ? window.FunclassAI.dice : DIE_ICON; d.classList.toggle('ai', ai); }
    d.title = isGen() ? (anyKind() ? 'New numbers: every square made from a rule gets new numbers; your lines and pinned ones stay (Space)' : 'Math problems for grades ' + bandName() + ' — the code works out every answer (Space)')
      : ai ? 'A new board on “' + S.ait + '”, written for you — pinned lines and your own stay (Space)'
      : 'New questions for ' + whoName() + (S.subj ? ' · ' + subjName() : S.when !== 'any' && S.when !== 'test' ? ' · ' + WHEN_SHORT[S.when] : '') + ' — the topic stays the same (Space)';
    d.setAttribute('aria-label', d.title);
    const help = $('diceHelp');
    if (help) help.textContent = isGen() ? 'Fresh problems; every answer is worked out.' : S.ait ? 'Fresh questions on “' + S.ait + '”; your own and pinned lines stay.' : S.sample ? 'A new mix in the same categories; pinned lines stay.' : 'Try a ready board for this class; your questions can be brought back.';
  }
//@@ qbtns
  function poolFor(ci) {
    const name = (cat(ci).name || '').trim().toLowerCase(), out = [];
    if (!name) return out;
    readyPool().forEach(k => {
      const s = SAMPLES[k]; if (!s || !Array.isArray(s.cats)) return;
      s.cats.forEach(c => {
        if ((c.name || '').trim().toLowerCase() !== name) return;
        (c.tiles || []).forEach(t => { if (t && t.q && t.q.trim()) out.push({q: t.q, a: t.a || ''}); });
      });
    });
    return out;
  }
  async function rollLine(ci, r, row, d) {
    const fr = ci < 0, t = fr ? S.fin : tile(ci, r), c = fr ? null : cat(ci);
    if (t.p) { tip('This line is pinned. Unpin it before rolling a new question.'); return; }
    const rule = isGen() && (fr || c.kind);
    spin(d);
    if (rule) {
      if (fr) { genFin(); const fc = row.parentNode.querySelector('.cin'); if (fc) fc.value = S.fin.cat; } else genTile(ci, r, t);
      delete t.ai; lineDone(row, t); qbtns(ci, r, row); return;
    }
    if (S.ait && window.FunclassAI) {
      d.disabled = true;
      const avoid = (fr ? [] : c.tiles.slice(0, S.nr).filter((x, j) => j !== r && x.q.trim()).map(x => x.q)).concat(t.q ? [t.q] : []).slice(0, 6);
      const res = await aiTile(fr ? S.fin.cat : c.name, fr ? S.nr - 1 : r, avoid);
      d.disabled = false;
      if (!res.ok) { tip(res.message || AWAY); return; }
      t.q = res.q; t.a = res.a; t.ai = 1; delete t.g; lineDone(row, t); qbtns(ci, r, row); return;
    }
    const onBoard = new Set(c.tiles.slice(0, S.nr).map(x => x.q.trim()).filter(Boolean));
    let pool = poolFor(ci).filter(x => !onBoard.has(x.q.trim()));
    if (!pool.length) pool = poolFor(ci).filter(x => x.q.trim() !== t.q.trim());
    if (!pool.length) {
      tip('No other ready question for “' + (c.name || 'this category') + '”. Type a topic in ✨ or write your own question.');
      if (AI && AI.open) AI.open();
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    t.q = pick.q; t.a = pick.a; delete t.g; delete t.ai; lineDone(row, t); qbtns(ci, r, row);
  }
  function qbtns(ci, r, row) {
    const fr = ci < 0, t = fr ? S.fin : tile(ci, r), c = fr ? null : cat(ci), nm = rowName(ci, r);
    let bt = row.querySelector('.bt'); if (!bt) { bt = el('span', 'bt'); row.append(bt); } bt.textContent = '';
    const pin = el('button', 'pin', '📌'); pin.type = 'button'; pin.setAttribute('aria-pressed', String(!!t.p)); pin.setAttribute('aria-label', nm + ': pin');
    pin.title = t.p ? 'Pinned: the dice and ✨ leave this line. Click to unpin' : 'Pin this line: the dice and ✨ leave it';
    pin.addEventListener('click', () => { if (t.p) delete t.p; else t.p = 1; save(); savedFlash(); qbtns(ci, r, row); if (AI) AI.refresh(); row.querySelector('.pin').focus({preventScroll: true}); });
    bt.append(pin);
    const rule = isGen() && (fr || c.kind), byAI = !rule && !!S.ait, showDie = !fr || rule || byAI;
    if (showDie) {
      const d = el('button', 'die' + (byAI ? ' ai' : '')); d.type = 'button'; d.innerHTML = byAI && window.FunclassAI ? window.FunclassAI.dice : DIE_S;
      d.disabled = !!t.p;
      d.title = t.p ? 'Pinned: unpin this line before rolling a new question' : rule ? (fr ? 'A new two-step problem for the final — the code works out the answer' : 'New numbers for this square — the code works out the answer') : byAI ? 'Another question on “' + S.ait + '” for this category' : 'Another question from this category';
      d.setAttribute('aria-label', nm + (rule ? ': new numbers' : ': another question'));
      d.addEventListener('click', () => rollLine(ci, r, row, d));
      bt.append(d);
    } else bt.append(el('span', 'gap'));
    const x = el('button', 'clr', '×'); x.type = 'button'; x.setAttribute('aria-label', nm + ': empty the line'); x.title = 'Empty this line';
    x.addEventListener('click', () => { t.q = ''; t.a = ''; delete t.g; delete t.ai; delete t.p; lineDone(row, t); qbtns(ci, r, row); row.querySelector('.lq').focus(); });
    bt.append(x);
  }
//@@ cells
  function closeCell() {}
  function cellClick(ci, r) { if (!live) goRow(ci, r); }
