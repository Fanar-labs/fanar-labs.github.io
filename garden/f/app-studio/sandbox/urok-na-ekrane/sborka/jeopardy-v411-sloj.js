  /* ══ v4.11 (30.11, night, the author's word over the published v3.10: «справа появляется окошко ввода… оно удобное»):
       one panel per category on the right — its name, ✨ and 🎲 for the whole column, every square with its own ✨ and 🎲;
       the board itself carries no tools: a column lights up under the pointer, a click opens its panel ══ */
  const cpan = el('div', 'cellpop catpan'); cpan.id = 'catPan'; cpan.hidden = true; cpan.setAttribute('role', 'dialog'); $('wall').append(cpan);
  const panOn = () => !!(POP && POP.pan);
  const ciOfNode = n => { if (!n || !n.closest) return -1; const h = n.closest('#gv .ch'); if (h) return +h.dataset.ci; const t = n.closest('#gv .tile'); return t && t.dataset.k ? +t.dataset.k.split('-')[0] : -1; };
  /* the column under the pointer, and the column in the panel, are outlined on the board */
  function colMark() {
    const on = panOn() ? POP.ci : -1;
    document.querySelectorAll('#gv .ch, #gv .tile').forEach(n => n.classList.toggle('colon', ciOfNode(n) === on));
  }
  $('gv').addEventListener('pointerover', e => {
    if (live) return; const ci = ciOfNode(e.target);
    document.querySelectorAll('#gv .ch, #gv .tile').forEach(n => n.classList.toggle('colhot', ci >= 0 && ciOfNode(n) === ci));
  });
  $('gv').addEventListener('pointerleave', () => document.querySelectorAll('#gv .colhot').forEach(n => n.classList.remove('colhot')));
  const renderGrid410 = renderGrid;
  renderGrid = function () {
    renderGrid410();
    if (live) return;
    document.querySelectorAll('#gv .ch.edh').forEach(h => { h.title = 'Click: this category in the panel — its name, its questions, ✨ and 🎲'; });
    colMark();
  };

  /* the panel: where it stands — beside the board on a computer, from the bottom on a phone */
  const narrow = () => innerWidth <= 900;
  function placeCat() {
    if (cpan.hidden) return;
    if (narrow()) { cpan.style.top = cpan.style.height = ''; return; }
    const w = $('wall'), s = $('stage');
    cpan.style.top = (s.offsetTop + 6) + 'px'; cpan.style.height = Math.max(240, s.offsetHeight - 12) + 'px';
  }
  addEventListener('resize', () => { if (panOn()) placeCat(); });

  /* a line into sight inside the panel only — the page itself never moves */
  function into(n) {
    const box = cpan.querySelector('.qcat'); if (!box || !n) return;
    const hd = box.querySelector('.chd'), top = box.getBoundingClientRect().top + (hd && n !== hd && !hd.contains(n) ? hd.offsetHeight : 0), bot = box.getBoundingClientRect().bottom, r = n.getBoundingClientRect();
    if (r.top < top) box.scrollTop -= top - r.top + 4; else if (r.bottom > bot) box.scrollTop += r.bottom - bot + 4;
  }
  function focusRow(r) {
    cpan.querySelectorAll('.qr.cur').forEach(x => x.classList.remove('cur'));
    const f = r < 0 ? cpan.querySelector('.cin') : cpan.querySelectorAll('.qr')[r];
    if (!f) return;
    if (r < 0) { f.focus({preventScroll: true}); try { f.select(); } catch (e) {} { const bx = cpan.querySelector('.qcat'); if (bx) bx.scrollTop = 0; } return; }
    f.classList.add('cur'); into(f);
    const q = f.querySelector('.lq'); q.focus({preventScroll: true}); const n = q.value.length; try { q.setSelectionRange(n, n); } catch (e) {}
  }
  function catOpen(ci, r, again) {
    if (panOn() && POP.ci === ci && !again) { POP.r = r; focusRow(r); return; }
    if (POP) popClose();
    buildList();
    const g = document.querySelectorAll('#qlist .qcat:not(.fin)')[ci]; if (!g) return;
    POP = {ci, r, pan: 1}; cpan.textContent = '';
    const c = cat(ci), name = String(c.name || '').trim(), busy = COLBUSY.has(ci);
    const hd = el('div', 'cph'), bx = el('span', 'cpx');
    hd.append(el('span', '', 'Category ' + (ci + 1) + ' · ' + val(0) + '–' + val(S.nr - 1)));
    const mk = (cls, html, title, fn) => {
      const b = el('button', 'cpb ' + cls); b.type = 'button'; b.innerHTML = html; b.title = title; b.setAttribute('aria-label', (name || 'Category ' + (ci + 1)) + ': ' + title);
      b.addEventListener('click', () => { if (!b.disabled) fn(b); }); return b;
    };
    const ai = mk('cpai', '✨', name ? 'Write this whole column for me: ' + S.nr + ' questions on “' + name + '”, easy to hard. 📌 lines stay'
      : colTopic() ? 'Write this whole column for me: a new category on “' + colTopic() + '”. 📌 lines stay' : 'Name the category first — then ✨ writes its questions', async () => {
      const nm = String(cat(ci).name || '').trim();
      if (!nm && !colTopic()) { focusRow(-1); return; }
      const at = POP ? POP.r : r, p = colWrite(ci, nm || colTopic(), !nm, false);
      catOpen(ci, at, 1); await p;
      if (panOn() && POP.ci === ci) catOpen(ci, POP.r, 1);
    });
    const die = mk('cpdie', DIE_S, diceTip(ci), b => {
      const at = POP ? POP.r : r; colDice(ci, b);
      catOpen(ci, at, 1); const d = cpan.querySelector('.cpdie'); if (d) spin(d);
    });
    if (busy) { ai.disabled = die.disabled = true; ai.classList.add('busy'); }
    const ok = el('button', 'cpb', '✓'); ok.type = 'button'; ok.title = 'Done — Esc or a click outside does the same'; ok.setAttribute('aria-label', 'Done'); ok.addEventListener('click', () => popClose());
    bx.append(ai, die, ok); hd.append(bx); cpan.append(hd, g);
    g.querySelectorAll('.qr').forEach((row, rr) => sparkle(ci, rr, row));
    cpan.setAttribute('aria-label', name || 'Category ' + (ci + 1));
    cpan.hidden = false; $('wall').classList.add('catopen'); placeCat(); cpan.querySelectorAll('.lq').forEach(fit);
    requestAnimationFrame(() => { cpan.querySelectorAll('.lq').forEach(fit); placeCat(); });
    colMark(); focusRow(r);
  }
  const popOpen410 = popOpen;
  popOpen = function (ci, r) { if (ci < 0) { if (panOn()) popClose(); popOpen410(ci, r); return; } catOpen(ci, r); };
  const popClose410 = popClose;
  popClose = function () {
    if (panOn()) { cpan.hidden = true; cpan.textContent = ''; $('wall').classList.remove('catopen'); }
    popClose410();
  };
  /* a click inside the panel or on its own column keeps it; anywhere else shuts it */
  const popAnchor410 = popAnchor;
  popAnchor = function () {
    if (!panOn()) return popAnchor410();
    const ci = POP.ci; return {contains: n => cpan.contains(n) || ciOfNode(n) === ci, getBoundingClientRect: () => cpan.getBoundingClientRect(), classList: {add() {}, remove() {}}};
  };
  /* Enter goes down the panel: the name → the first question; an answer → the next question; the last one — done */
  cpan.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.shiftKey || !panOn()) return;
    const tg = e.target, isA = tg.classList.contains('la'), isN = tg.classList.contains('cin');
    if (!isA && !isN) return;
    e.preventDefault(); e.stopPropagation();
    const rows = [...cpan.querySelectorAll('.qr')], i = isN ? -1 : rows.indexOf(tg.closest('.qr'));
    if (i + 1 < rows.length) { POP.r = i + 1; focusRow(i + 1); } else popClose();
  }, true);
  cpan.addEventListener('focusin', e => { const row = e.target.closest && e.target.closest('.qr'); if (!row || !panOn()) return; const i = [...cpan.querySelectorAll('.qr')].indexOf(row); if (i >= 0) { POP.r = i; cpan.querySelectorAll('.qr.cur').forEach(x => x.classList.toggle('cur', x === row)); row.classList.add('cur'); } });
  cpan.addEventListener('click', e => { if (e.target.closest('.kchips button') && panOn()) { const k = POP; setTimeout(() => catOpen(k.ci, k.r, 1), 0); } });
