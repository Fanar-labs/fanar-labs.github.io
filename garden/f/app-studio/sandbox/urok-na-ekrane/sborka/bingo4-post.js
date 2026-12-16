
  /* ── v4: the look follows who plays and the day (dizajn/KONCEPCIYA.md, accepted by the author 19.11) ── */
  let FMT = 'light'; try { if (localStorage.getItem(FKEY) === 'dark') FMT = 'dark'; } catch (e) {}
  const AGE = {kids: 'a35', teens: 'ahs', adults: 'aad'};
  /* bingo occasions without a holiday wear the brand board; the December ones wear the winter set — a snowflake, no religious signs */
  const BOARD_OCC = {holidays: 'xmas', party: 'xmas'};
  const boardOcc = () => BOARD_OCC[S.when] || 'any';
  const occLabel = () => (occOf(S.who, S.learn).find(x => x[0] === S.when) || ['', ''])[1];
  const SNOW = 'M50 50L50 10M50 25L42 16.1M50 25L58 16.1M50 50L84.6 30M71.7 37.5L75.4 26.1M71.7 37.5L83.4 40M50 50L84.6 70M71.7 62.5L83.4 60M71.7 62.5L75.4 73.9M50 50L50 90M50 75L58 83.9M50 75L42 83.9M50 50L15.4 70M28.3 62.5L24.6 73.9M28.3 62.5L16.6 60M50 50L15.4 30M28.3 37.5L16.6 40M28.3 37.5L24.6 26.1';
  const MOTIF = {xmas: SNOW};
  const motif = o => MOTIF[o] ? `<svg class="mot" viewBox="0 0 100 100" aria-hidden="true"><path d="${MOTIF[o]}"/></svg>` : '';
  /* young kids: 3 × 3 or 4 × 4 suits them best */
  const bestFor = students => S.who === 'kids' ? Math.min(4, best(students)) : best(students);
  /* the marker underlines the action word on the board */
  const VERB = /\b(ask|clap|draw|find|jump|listen|look|shout|walk|write)\b/i;
  const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function mark(t) {
    t = String(t); const cut = t.lastIndexOf(' — ');
    let m = cut >= 0 ? VERB.exec(t.slice(cut + 3)) : null, at = m ? cut + 3 + m.index : -1;
    if (!m) { m = VERB.exec(t); at = m ? m.index : -1; }
    if (!m) return escH(t);
    return escH(t.slice(0, at)) + '<span class="w">' + escH(m[0]) + '</span>' + escH(t.slice(at + m[0].length));
  }

  /* settings */
  function opts(box, list, cur, onPick, extra) {
    box.textContent = '';
    /* v4.4: on a laptop the small line under a choice hides to keep the settings on one screen — it stays as the hover text */
    list.forEach(([v, label, sub]) => { const b = el('button', 'opt'); b.type = 'button'; b.append(el('span', '', label)); if (sub) { b.append(el('small', '', sub)); b.title = sub; }
      if (extra) extra(b, v); b.setAttribute('aria-pressed', String(v === cur)); b.addEventListener('click', () => onPick(v)); box.append(b); });
  }
  /* v4.5 (author 23.11): a topic gives every square one theme; Mixed is the age set with the day's squares, as before (TOPICS — dannye/bingo-topics.js) */
  const baseSet = () => (TOPICS[S.topic] ? TOPICS[S.topic][S.who] : SETS[S.who]);
  if (!TOPICS[S.topic]) S.topic = 'mixed';
  const cardLabel = () => occLabel() + (TOPICS[S.topic] ? ' · ' + TOPICS[S.topic].name : '');
  /* v4.6 (author 23.11: «блок управления… нажимаешь на это и попадаешь в выбор, а само выбранное значение демонстрируется, но одно») — the
     rail: a shared engine part. A game gives its list of settings; the rail shows each choice in one line and opens the options next to it */
  const RAIL = () => ({
    who: {name: 'Who is playing', list: WHO, cur: S.who, again: 'Pick it again for new squares — the ones you keep stay',
      pick: v => { if (v === S.who) { roll(); return; } S.who = v; if (!okWhen(v, S.when, S.learn)) S.when = occOf(v, S.learn)[1][0]; fill(false); render(); }},
    when: {name: 'When', list: occOf(S.who, S.learn), cur: S.when, again: 'Pick it again for new squares — the ones you keep stay',
      pick: v => { if (v === S.when) { roll(); return; } S.when = v; fill(false); render(); }},
    topic: {name: 'Topic', list: [['mixed', 'Mixed', 'squares about everything, for this age and day'], ...Object.keys(TOPICS).map(k => [k, TOPICS[k].name])], cur: S.topic,
      pick: v => { S.topic = TOPICS[v] ? v : 'mixed'; fill(false); render(true); }},
    size: {name: 'Card size', list: SIZES.map(([v, l, sub]) => [v, l, (v === bestFor(S.cards) ? 'fits your class · ' : '') + sub]), cur: S.n,
      pick: v => { S.n = v; fill(true); render(); }}
  });
  let railOpen = '';
  function renderRail() {
    const R = RAIL();
    Object.keys(R).forEach(id => {
      const it = R[id], v = it.list.find(x => x[0] === it.cur) || it.list[0], b = $('r-' + id);
      $('rv-' + id).textContent = v[1]; b.setAttribute('aria-expanded', String(railOpen === id));
      b.title = it.name + ': ' + v[1] + (v[2] ? ' — ' + v[2] : '') + '. Click to change.';
    });
  }
  function railPop(id) {
    if (railOpen === id) { railClose(); return; }
    const it = RAIL()[id], pop = $('rpop'), btn = $('r-' + id);
    railOpen = id; renderRail(); pop.textContent = ''; pop.setAttribute('aria-label', it.name);
    pop.append(el('div', 'rh', it.name)); if (it.hint) pop.append(el('p', 'rhint', it.hint));
    it.list.forEach(([v, l, sub]) => {
      const o = el('button'); o.type = 'button'; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', String(v === it.cur));
      o.append(el('b', '', l)); if (sub) o.append(el('small', '', sub)); if (v === it.cur && it.again) o.title = it.again;
      o.addEventListener('click', e => { e.stopPropagation(); railClose(); it.pick(v); }); pop.append(o);
    });
    pop.hidden = false;
    const u = btn.closest('.unit').getBoundingClientRect(), r = btn.getBoundingClientRect(), wide = innerWidth > 900;
    pop.style.left = (wide ? r.right - u.left + 8 : Math.max(0, Math.min(r.left - u.left, u.width - pop.offsetWidth))) + 'px';
    pop.style.top = (wide ? r.top - u.top - 6 : r.bottom - u.top + 6) + 'px';
    (pop.querySelector('[aria-selected="true"]') || pop.querySelector('button')).focus({preventScroll: true});
  }
  function railClose() { if (!railOpen) return; railOpen = ''; $('rpop').hidden = true; renderRail(); }
  ['who', 'when', 'topic', 'size'].forEach(id => $('r-' + id).addEventListener('click', e => { e.stopPropagation(); railPop(id); }));
  document.addEventListener('click', e => { if (railOpen && !e.target.closest('#rpop')) railClose(); });
  document.addEventListener('keydown', e => { if (railOpen && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); const id = railOpen; railClose(); $('r-' + id).focus(); } }, true);
  function renderCtrl() {
    renderRail();
    $('learn').setAttribute('aria-checked', String(S.learn)); $('rv-learn').textContent = S.learn ? 'On' : 'Off';
    $('cards').value = S.cards;
    const b = bestFor(S.cards), w = $('sizeWhy'), ok = fits(S.n, S.cards);
    $('r-size').title += ' Every square needs a different classmate, so a bigger card needs a bigger class. The middle square is FREE on 3 × 3 and 5 × 5.';
    w.className = 'why' + (ok ? '' : ' warn');   /* a warning shows under “Card size”; the plain note is its hover text */
    w.textContent = ok ? '' : 'Too big for ' + S.cards + ' students. Try ' + b + ' × ' + b + '.';
    w.title = ok ? '' : 'A ' + S.n + ' × ' + S.n + ' card needs ' + squaresOf(S.n) + ' different classmates — every square a different one.';
  }
  function cardBar() {   /* v4.7 (author 24.11: «Да, убрать карусель») — no card-by-card preview: the note says the cards differ, the download says how many */
    const bar = $('cardbar'); bar.textContent = '';
    const kept = S.squares.filter(x => x.pin).length;
    const nt = el('span', 'note', kept ? '· ' + kept + ' kept' : '· on every card, shuffled');   /* v4.3: short, so the projector button stays on this line */
    nt.title = 'Every student gets these squares, each card in a different order, so no two lines finish at once.' + (kept ? ' The kept ones stay when you roll.' : '');
    bar.append(el('span', 'lbl', 'Your squares'), nt);
  }
  /* the paper card: the face of who plays; FREE gets a ring, and on a December card the picture of the day */
  const RING = '<svg class="ring" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M60 8C34 2 8 12 8 31C8 50 36 57 60 53C82 49 94 38 91 24C88 12 72 6 52 8"/></svg>';
  function renderCard(anim) {
    const g = $('grid'); g.textContent = ''; g.style.gridTemplateColumns = 'repeat(' + S.n + ', minmax(0, 1fr))';
    $('sheet').className = 'paper k-' + S.who;
    const o = boardOcc(); $('cMot').innerHTML = motif(o);
    const editable = S.card === 0;
    layout(S.card).forEach((c, i) => {
      const d = el('div', 'sq' + (c.free ? ' free' : '') + (c.pin && editable ? ' pinned' : '') + (editable ? '' : ' ro'));
      if (c.free) { d.innerHTML = RING + '<span class="fm">' + motif(o) + '</span>'; d.append(el('div', 't', 'FREE'));
        d.title = 'Free square, as in classic bingo — lines through the middle are one square shorter.' + (MOTIF[o] ? ' The picture of the day lives here, in ink, so it prints well.' : ''); g.append(d); return; }
      const t = el('div', 't', c.t); d.append(t);
      if (showQ() && c.q) d.append(el('div', 'q', c.q));
      d.append(el('div', 'line'));
      if (editable) {
        const idx = S.squares.indexOf(c);
        const toggle = () => { c.pin = !c.pin; save(); d.classList.toggle('pinned', c.pin); tk.setAttribute('aria-pressed', String(c.pin)); tk.title = c.pin ? 'Kept — click to let it change' : 'Keep this square when you roll'; cardBar(); };
        const edit = () => {
          t.contentEditable = 'true'; t.focus(); document.getSelection().selectAllChildren(t);
          const done = () => { t.contentEditable = 'false'; const v = t.textContent.replace(/\s+/g, ' ').trim().slice(0, 60); if (v && v !== c.t) { c.t = v; c.q = ''; c.pin = true; } save(); renderCard(); plDraw(); };
          t.addEventListener('blur', done, {once: true});
          t.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); t.blur(); } if (e.key === 'Escape') { t.textContent = c.t; t.blur(); } });
        };
        const tools = el('div', 'tools');
        const tk = ibtn('tk', c.pin ? 'Kept — click to let it change' : 'Keep this square when you roll', SVG_PIN, toggle); tk.setAttribute('aria-pressed', String(!!c.pin));
        tools.append(tk, ibtn('', 'Write your own', SVG_PEN, edit), ibtn('', 'New square here', SVG_DIE, () => rerollOne(idx)));
        d.append(tools);
        d.tabIndex = 0; d.title = 'Click to keep this square when you roll. Double-click or the pencil to write your own.';
        d.addEventListener('click', () => { if (!t.isContentEditable) toggle(); });
        d.addEventListener('dblclick', edit);
        d.addEventListener('keydown', e => { if (t.isContentEditable) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
      } else d.title = 'Student card ' + (S.card + 1) + ': the same squares in a different order';
      if (anim && !c.pin) { d.classList.add('flip'); setTimeout(() => d.classList.remove('flip'), 30 + i * 12); }
      g.append(d);
    });
    $('instr').textContent = instrText();
    $('cFoot').textContent = cardLabel() + ' · Card ' + (S.card + 1) + ' of ' + S.cards;
    dlLabel();
    cardBar();
    fitSquares();
  }
  function render(anim) { renderCtrl(); renderCard(anim); costume(); iRender(); plDraw(); }

  $('cards').addEventListener('change', () => { const v = Math.round(+$('cards').value); S.cards = v >= 2 && v <= 60 ? v : 30; S.card = 0; save(); render(); });
  function roll() { const d = $('dice'); d.classList.remove('roll'); void d.offsetWidth; d.classList.add('roll'); S.card = 0; fill(true); render(true); }
  $('dice').addEventListener('click', roll);
  $('learn').addEventListener('click', () => { S.learn = !S.learn; if (!okWhen(S.who, S.when, S.learn)) S.when = occOf(S.who, S.learn)[1][0]; S.card = 0; fill(true); render(true); });
  document.addEventListener('keydown', e => { if (live) return; if (e.code === 'Space' && !/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable && !document.activeElement.classList.contains('sq')) { e.preventDefault(); roll(); } });

  /* ── the board: the costume — format, the day, who plays ── */
  function costume() {
    const o = boardOcc(), big = S.who === 'kids', pj = $('proj');
    const keep = ['live', 'tl-on'].filter(k => pj.classList.contains(k));
    pj.className = ['board', 'proj', FMT, 'occ-' + o, AGE[S.who] || 'ahs', big && MOTIF[o] ? 'mot-big' : '', live ? '' : 'pv', ...keep].filter(Boolean).join(' ');
    $('pCorner').innerHTML = big ? motif(o) : ''; $('pMotN').innerHTML = big ? '' : motif(o);
    $('pOcc').textContent = occLabel();
  }
  function renderFmt() { document.querySelectorAll('.fmt button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.f === FMT))); }
  document.querySelectorAll('.fmt button').forEach(btn => btn.addEventListener('click', () => {
    FMT = btn.dataset.f; try { localStorage.setItem(FKEY, FMT); } catch (e) {} renderFmt(); costume();
  }));

  /* ── how to play: one player for the back of the card and for the projector — the board is one element, small or full screen.
     The card on the board is a picture with no words in its squares; the names are written in the teacher's hand. ── */
  const STEPS = () => ['Everyone gets a different card.', 'Walk around. Ask ' + peer() + ' about a square.', 'They say yes? Write their name in it.', 'One name per square — no one twice.', 'A full line? Shout “Bingo!”'];
  const CELL = i => ({x: 2 + (i % 3) * 32.3, y: 2 + Math.floor(i / 3) * 32.3, w: 31.4});
  const LINES = [[20, 13], [17, 21], [22, 9], [14, 19], null, [21, 15], [12, 20], [19, 11], [16, 22]];
  const ALT = [7, 2, 5, 0, 4, 8, 1, 6, 3];
  function cardSvg(st, cls, tf) {
    let s = `<g class="${cls}"${tf ? ` transform="${tf}"` : ''}>`;
    for (let i = 0; i < 9; i++) {
      const {x, y, w} = CELL(i), nm = (st.names || []).find(n => n[0] === i);
      s += `<rect class="cell${(st.done || []).includes(i) ? ' done' : ''}${st.focus === i ? ' focus' : ''}" x="${x}" y="${y}" width="${w}" height="${w}" rx="2.4"/>`;
      if (i === 4) { s += `<path class="free" d="M${x + 19} ${y + 7}C${x + 7} ${y + 4} ${x + 3} ${y + 11} ${x + 4} ${y + 17}C${x + 5} ${y + 25} ${x + 16} ${y + 28} ${x + 23} ${y + 24}C${x + 29} ${y + 21} ${x + 29} ${y + 12} ${x + 24} ${y + 8}C${x + 22} ${y + 6.5} ${x + 18} ${y + 6} ${x + 15} ${y + 7}"/>`; continue; }
      if (nm) {
        const cx = x + w / 2, cy = y + w / 2 + 2.6, crossed = nm[2] === 'x';
        s += `<text class="nmw${nm[2] === 'new' ? ' new' : ''}" x="${cx}" y="${cy}" text-anchor="middle"${crossed ? ' opacity=".5"' : ''}>${escH(nm[1])}</text>`;
        if (crossed) s += `<line class="x new" x1="${cx - 11}" y1="${cy - 2.6}" x2="${cx + 11}" y2="${cy - 2.6}"/>`;
      } else { const L = LINES[st.alt ? ALT[i] : i]; s += `<path class="tx" d="M${x + 5} ${y + 11}h${L[0]}M${x + 5} ${y + 18}h${L[1]}"/>`; }
    }
    return s + '</g>';
  }
  function bubble([i, txt, kind, isNew]) {
    const {x, y, w} = CELL(i), cx = x + w / 2, bw = 7 + txt.length * 4.3, bx = Math.max(-4, Math.min(104 - bw, cx - bw / 2)), by = y - 14;
    return `<g class="bub${kind ? ' ' + kind : ''}${isNew ? ' new' : ''}"><rect x="${bx}" y="${by}" width="${bw}" height="11" rx="5.5"/><path d="M${cx - 3} ${by + 10.5}L${cx} ${by + 14}L${cx + 3} ${by + 10.5}Z"/>`
      + `<text x="${bx + bw / 2}" y="${by + 8}" text-anchor="middle">${escH(txt)}</text></g>`;
  }
  function picState(st) {
    $('pPic').innerHTML = (st.fan ? cardSvg({}, 'fan', 'rotate(-9 50 55) translate(-8 7)') + cardSvg({alt: true}, 'fan', 'rotate(7 50 55) translate(9 5)') : '')
      + cardSvg(st, 'front') + (st.row ? `<rect class="rowl${st.row === 'new' ? ' new' : ''}" x="0" y="0" width="100" height="35.4" rx="4.4"/>` : '') + (st.bub ? bubble(st.bub) : '')
      + (st.bingo ? `<text class="bingo${st.bingo === 'new' ? ' new' : ''}" x="50" y="61" text-anchor="middle">Bingo!</text>` : '');
  }
  const NM = (i, n, f) => [i, n, f || ''];
  /* what the picture does in each step, slowly: [ms, state] */
  function frames(n) {
    const M = NM(0, 'Maya'), L = NM(1, 'Leo');
    if (n === 1) return [[0, {}], [900, {fan: true}], [2200, {fan: true, alt: true}]];
    if (n === 2) return [[0, {focus: 0}], [800, {focus: 0, bub: [0, '?', '', 1]}]];
    if (n === 3) return [[0, {focus: 0, bub: [0, '?']}], [1000, {focus: 0, bub: [0, 'Yes!', '', 1]}], [2100, {names: [NM(0, 'Maya', 'new')], done: [0]}]];
    if (n === 4) return [[0, {names: [M], done: [0], focus: 1, bub: [1, '?', '', 1]}], [1000, {names: [M], done: [0], focus: 1, bub: [1, 'Yes!', '', 1]}],
      [2100, {names: [M, NM(1, 'Maya', 'new')], done: [0], focus: 1}], [3500, {names: [M, NM(1, 'Maya', 'x')], done: [0], focus: 1, bub: [1, 'Maya again?', 'warn', 1]}],
      [5300, {names: [M, NM(1, 'Leo', 'new')], done: [0, 1]}]];
    return [[0, {names: [M, L], done: [0, 1], focus: 2, bub: [2, '?', '', 1]}], [1000, {names: [M, L], done: [0, 1], focus: 2, bub: [2, 'Yes!', '', 1]}],
      [2100, {names: [M, L, NM(2, 'Sam', 'new')], done: [0, 1, 2]}], [3300, {names: [M, L, NM(2, 'Sam')], done: [0, 1, 2], row: 'new'}],
      [3900, {names: [M, L, NM(2, 'Sam')], done: [0, 1, 2], row: 1, bingo: 'new'}]];
  }
  /* the state at the end of a step, drawn at once: nothing new, nothing moves */
  function settled(n) {
    const f = frames(n), st = JSON.parse(JSON.stringify(f[f.length - 1][1]));
    (st.names || []).forEach(x => { if (x[2] === 'new') x[2] = ''; });
    if (st.bub) st.bub[3] = 0; if (st.row) st.row = 1; if (st.bingo) st.bingo = 1;
    return st;
  }
  const PL = {at: 1, timers: []};
  function plClear() { PL.timers.forEach(clearTimeout); PL.timers = []; }
  function plGo(n, animate) {
    n = Math.max(1, Math.min(5, n)); plClear(); PL.at = n;
    const steps = STEPS(), say = $('pSay'), t = steps[n - 1];
    say.innerHTML = mark(t); say.className = 'say' + (t.length > 40 ? ' long' : '');
    if (animate && !reduce) { void say.offsetWidth; say.classList.add('in'); }
    $('pHint').textContent = S.learn && n === 2 ? 'Ask the question under the square.' : '';
    [...$('pDots').children].forEach((d, i) => { d.className = i + 1 === n ? 'on' : i + 1 < n ? 'done' : ''; });
    $('stepNote').textContent = 'Rules · step ' + n + ' of ' + steps.length + (AP.on ? ' · plays by itself' : '');
    [...$('iSteps').children].forEach((li, i) => li.classList.toggle('on', i + 1 === n));
    $('tBack').disabled = n === 1; $('tNext').disabled = n === steps.length;
    if (animate && !reduce) { const f = frames(n); picState(f[0][1]); f.slice(1).forEach(([ms, st]) => PL.timers.push(setTimeout(() => picState(st), ms))); }
    else picState(settled(n));
  }
  function plDraw() { plGo(PL.at, false); }
  /* v4.1 — the board plays the rules by itself, step after step, in a loop. An arrow, a key or a swipe takes over: from then on the
     teacher goes step by step. v4.3 — it plays only while the card is turned to how to play */
  const AP = {on: !reduce, t: 0};
  const STEP_MS = [3400, 2400, 3600, 6800, 5800];
  function apNext() {
    clearTimeout(AP.t); if (!AP.on || live || document.hidden || !flipped) return;
    AP.t = setTimeout(() => { if (!AP.on || live || !flipped) return; plGo(PL.at % 5 + 1, true); apNext(); }, STEP_MS[PL.at - 1] + 1500);
  }
  function apStop() { if (!AP.on) return; AP.on = false; clearTimeout(AP.t); $('stepNote').textContent = 'Rules · step ' + PL.at + ' of 5'; }
  const byHand = d => { apStop(); plGo((PL.at - 1 + d + 5) % 5 + 1, true); };
  /* the back of the card, under the board: the same steps in words; a step there shows itself on the board */
  function iRender() {
    const ol = $('iSteps'); ol.textContent = '';
    STEPS().forEach((t, i) => { const li = el('li', i + 1 === PL.at ? 'on' : ''), b = el('button', '', t); b.type = 'button'; b.title = 'Show this step on the board';
      b.addEventListener('click', () => { apStop(); plGo(i + 1, true); }); li.append(b); ol.append(li); });
    $('iNote').textContent = 'Before class: download a card for every student — the same squares in a different order, so no two lines finish at once.'
      + (S.learn ? ' Learning English: they ask the question under each square.' : '');
  }
  /* v4.3 (author 20.11) — one card, two sides: the bingo card in front, how to play on the back (the board the class sees and the steps).
     The plate under it turns it over; the line above the card follows the side: the card's own bar, or the board's Light · Dark */
  let flipped = false;
  /* v4.7 — the picture on the button is the side it opens: numbered steps on the card's side, the card's grid on the back */
  const ICO_STEPS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6h11M10 12h11M10 18h11"/><path d="M4 6h1v4M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>';
  const ICO_GRID = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>';
  function faces(on) {
    flipped = on; $('flipper').classList.toggle('on', on);
    const fb = $('flipBtn'); fb.setAttribute('aria-pressed', String(on)); $('flipLbl').textContent = on ? 'The card' : 'Instructions'; $('flipIco').innerHTML = on ? ICO_GRID : ICO_STEPS;
    fb.title = on ? 'Turn the card back: the bingo card your students get' : 'Turn the card over: how the game goes — the board the class sees, step by step';
    const fr = $('faceFront'), bk = $('faceBack'); fr.inert = on; bk.inert = !on; fr.setAttribute('aria-hidden', String(on)); bk.setAttribute('aria-hidden', String(!on));
    $('cardbar').hidden = on; $('capBack').hidden = !on; $('stepNote').hidden = !on;
    $('projBtn').title = on ? 'Show the rules on the projector, one step at a time' : 'Show this card on the projector, big — as it will print';
  }
  /* v4.4 (author 22.11): on a laptop the whole tool fits the first screen — the squares take the height that is left under the header,
     between the card's own lines and the plate (50–110 px a row) */
  function fitSquares() {
    const sh = $('sheet'), g = $('grid'), fr = $('faceFront');
    sh.style.transform = ''; fr.style.height = '';
    if (innerWidth <= 900) { sh.style.removeProperty('--sqh'); return; }
    const rows = S.n, gap = parseFloat(getComputedStyle(g).rowGap) || 0;
    const top = $('acard').getBoundingClientRect().top + scrollY, plate = document.querySelector('.plate').offsetHeight;
    const avail = innerHeight - top - plate - 34, chrome = sh.offsetHeight - g.offsetHeight;   /* v4.9: the oak frame (10 px) and the tray's gap (8 px) */
    sh.style.setProperty('--sqh', Math.max(50, Math.min(110, Math.floor((avail - chrome - gap * (rows - 1)) / rows))) + 'px');
    /* squares that need more room than that (5 × 5 with a question under each) — the whole sheet gets smaller, like paper on a smaller desk */
    const nat = sh.offsetHeight;
    if (nat > avail + 4 && avail > 240) {   /* a few pixels over is not worth a blur */
      const k = Math.max(.72, avail / nat);
      sh.style.transformOrigin = '50% 0'; sh.style.transform = 'scale(' + k.toFixed(3) + ')'; fr.style.height = Math.ceil(nat * k) + 'px';
    }
  }
  window.addEventListener('resize', fitSquares);
  /* the card is as tall as the side in front: the paper card, or the board with the steps */
  const narrow = matchMedia('(max-width: 640px)');
  function fitHeight() {
    const fl = $('flipper');
    if (narrow.matches) { fl.style.height = ''; return; }
    fl.style.height = $('faceFront').offsetHeight + 'px';   /* v4.4: how to play lays the board and the steps side by side in the paper's height */
  }
  function setFlip(on) {
    faces(on); fitHeight();
    if (on) { plGo(PL.at, true); apNext(); } else clearTimeout(AP.t);   /* the board plays while it is in sight */
  }
  $('flipBtn').addEventListener('click', () => setFlip(!flipped));
  faces(false);
  if (window.ResizeObserver) { const ro = new ResizeObserver(fitHeight); ro.observe($('faceFront')); ro.observe($('howto')); }
  window.addEventListener('resize', fitHeight); narrow.addEventListener && narrow.addEventListener('change', fitHeight);
  $('pvPrev').addEventListener('click', () => byHand(-1));
  $('pvNext').addEventListener('click', () => byHand(1));
  let sw0 = null, swiped = false;
  $('frame').addEventListener('pointerdown', e => { sw0 = live || e.target.closest('button') ? null : {x: e.clientX, y: e.clientY}; });
  $('frame').addEventListener('pointerup', e => { if (!sw0) return; const dx = e.clientX - sw0.x, dy = e.clientY - sw0.y; sw0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; byHand(dx < 0 ? 1 : -1); } });
  $('frame').addEventListener('pointercancel', () => { sw0 = null; });
  document.addEventListener('keydown', e => {
    if (live || !flipped || e.altKey || e.ctrlKey || e.metaKey ) return;
    const a = document.activeElement; if (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); byHand(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); byHand(-1); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden || !flipped) clearTimeout(AP.t); else apNext(); });
  /* the board, like a video (author 20.11): a click plays or pauses the rules, a double click puts them on the whole screen */
  let clickT = 0;
  $('proj').addEventListener('click', e => {
    if (live || e.target.closest('button')) return;
    if (swiped) { swiped = false; return; }
    clearTimeout(clickT);
    clickT = setTimeout(() => { if (AP.on) apStop(); else { AP.on = !reduce; plGo(PL.at, true); apNext(); } }, 260);
  });
  $('proj').addEventListener('dblclick', e => { if (live || e.target.closest('button')) return; clearTimeout(clickT); openProj(); });


  /* ── the projector: the same board, lifted onto the whole screen. The teacher's buttons hide until the mouse moves or the screen is touched ── */
  let live = false, tlT = 0, tlHover = false;
  function tlShow() {
    if (!live) return; const pj = $('proj'); pj.classList.add('tl-on'); clearTimeout(tlT);
    tlT = setTimeout(function hide() { if (!live) return; if (tlHover) { tlT = setTimeout(hide, 1200); return; } pj.classList.remove('tl-on'); }, 2600);
  }
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function fsOn(el) { try { const f = el.requestFullscreen || el.webkitRequestFullscreen; const r = f && f.call(el); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
  function fsOff() { try { if (!fsEl()) return; const f = document.exitFullscreen || document.webkitExitFullscreen; const r = f && f.call(document); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, () => { if (!fsEl() && live) closeProj(); }));
  function openProj() {
    live = true; const pj = $('proj'); document.body.append(pj); pj.classList.add('live'); costume(); pj.setAttribute('role', 'dialog'); pj.setAttribute('aria-modal', 'true');
    document.body.classList.add('projecting'); apStop(); plGo(PL.at, true); tlShow(); pj.focus({preventScroll: true}); fsOn(pj);
  }
  function closeProj() {
    live = false; tlHover = false; clearTimeout(tlT); const pj = $('proj'); pj.classList.remove('live', 'tl-on'); costume(); pj.removeAttribute('role'); pj.removeAttribute('aria-modal');
    $('frame').append(pj); document.body.classList.remove('projecting'); plDraw(); $('projBtn').focus({preventScroll: true}); fsOff();
  }
  $('proj').addEventListener('pointermove', tlShow); $('proj').addEventListener('pointerdown', tlShow);
  $('pTL').addEventListener('pointerenter', () => { tlHover = true; }); $('pTL').addEventListener('pointerleave', () => { tlHover = false; });
  /* v4.6 (author 23.11: «что у нас на экране, то и на проекторе. Какая сторона здесь, такая и на проекторе») — with the card up, the
     projector shows the card itself, drawn as for print; with how to play up — the rules board, as before */
  let cardLive = false, cpT = 0;
  function cpShow() { const o = $('cardProj'); o.classList.add('tl-on'); clearTimeout(cpT); cpT = setTimeout(() => o.classList.remove('tl-on'), 2600); }
  function openCardProj() {
    const o = $('cardProj'); cardLive = true; o.hidden = false; document.body.classList.add('projecting'); fsOn(o); o.focus({preventScroll: true}); cpShow();
    fontsReady().then(() => {
      if (!cardLive) return;
      const cv = $('cpCanvas'), W = 2000, M = 70, Wc = W - 2 * M, Hc = Math.round(Wc * (S.n === 3 ? .66 : S.n === 4 ? .74 : .8));
      cv.width = W; cv.height = Hc + 2 * M; const x = cv.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, cv.width, cv.height);
      drawCard(x, S.card, M, M, Wc, Hc, false);
    });
  }
  function closeCardProj() { if (!cardLive) return; cardLive = false; clearTimeout(cpT); $('cardProj').hidden = true; document.body.classList.remove('projecting'); fsOff(); $('projBtn').focus({preventScroll: true}); }
  $('cardProj').addEventListener('pointermove', cpShow); $('cardProj').addEventListener('pointerdown', cpShow);
  $('cpClose').addEventListener('click', closeCardProj);
  document.addEventListener('keydown', e => { if (cardLive && e.key === 'Escape') { e.preventDefault(); closeCardProj(); } });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, () => { if (!fsEl() && cardLive) closeCardProj(); }));
  $('projBtn').addEventListener('click', () => (flipped ? openProj() : openCardProj()));
  $('tClose').addEventListener('click', closeProj);
  $('tBack').addEventListener('click', () => plGo(PL.at - 1, true));
  $('tNext').addEventListener('click', () => plGo(PL.at + 1, true));
  $('tAgain').addEventListener('click', () => plGo(PL.at, true));
  document.addEventListener('keydown', e => {
    if (!live) return; tlShow();
    const onBtn = document.activeElement && document.activeElement.tagName === 'BUTTON';
    if (e.key === 'Escape') { e.preventDefault(); closeProj(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.code === 'Space' && !onBtn)) { e.preventDefault(); plGo(PL.at + 1, true); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); plGo(PL.at - 1, true); }
  });

  /* v4.4 (author 22.11): the tour is gone; “How it works” takes you to the four steps at the bottom of the page */
  $('howBtn').addEventListener('click', () => $('how').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'}));

  /* ── downloads (v4.7, author 24.11: «в вариантах download дать пиктограммки… сначала увидел, а потом уже прочитал пояснение»): the formats stand
     in sight as small pictures, the chosen one lit, its name and use on hover; the paper rides on the button. The cards are drawn in the page's own
     fonts — ink only, as paper wants ── */
  const FORMATS = [
    {id: 'pdf2', title: 'PDF · 2 cards per page', sub: 'Print and cut in half — saves paper', what: n => n + (n === 1 ? ' card' : ' cards')},
    {id: 'pdf1', title: 'PDF · 1 big card per page', sub: 'Large print for little kids', what: n => n + (n === 1 ? ' card' : ' cards')},
    {id: 'list', title: 'PDF · “Find someone who” list', sub: 'The same squares as a list on a page — the classic worksheet form', what: n => n + (n === 1 ? ' list' : ' lists')},
    {id: 'pptx', title: 'PowerPoint · 1 card per slide', sub: 'Edit it, or open it in Google Slides', what: n => n + (n === 1 ? ' slide' : ' slides')},
    {id: 'png', title: 'Image (PNG) · this card', sub: 'For Google Classroom, a chat or a slide', what: () => 'this card'}];
  const FI = {   /* a page with two cards · a page with one big card · a page with a list · a slide on its stand · a picture */
    pdf2: '<rect x="5" y="2" width="14" height="20" rx="1.5"/><rect x="7.5" y="4.5" width="9" height="5.5" rx=".8"/><rect x="7.5" y="14" width="9" height="5.5" rx=".8"/><path d="M5 12h14" stroke-dasharray="1.4 1.6"/>',
    pdf1: '<rect x="5" y="2" width="14" height="20" rx="1.5"/><path d="M8 5.5h8v13H8zM12 5.5v13M8 12h8" stroke-width="1.5"/>',
    list: '<rect x="5" y="2" width="14" height="20" rx="1.5"/><path d="M8.2 7h.01M8.2 11h.01M8.2 15h.01M8.2 19h.01" stroke-width="2.4"/><path d="M10.5 7h5.5M10.5 11h5.5M10.5 15h5.5M10.5 19h3.5"/>',
    pptx: '<rect x="2.5" y="4" width="19" height="13" rx="1.5"/><path d="M12 17v3M8.5 21h7"/><path d="M6 8.5h8M6 12h5"/>',
    png: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.6"/><path d="M3.5 17.5l5-5 4 4 3-3 5.5 5.5"/>'};
  if (!FORMATS.some(f => f.id === S.fmt)) S.fmt = 'pdf2';
  /* v4.6 (author 23.11: «А4 — Европа, letter — Америка… можно ли по стране, или VPN всё искажает?») — the paper follows the computer's
     own time zone, not the address it comes from, so a VPN does not change it; once the teacher picks a paper, that choice stays */
  const LETTER_TZ = /^America\/(?!Sao_Paulo|Bahia|Fortaleza|Recife|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Maceio|Santarem|Noronha|Argentina|Buenos_Aires|Montevideo|Asuncion|Lima|Guayaquil|Paramaribo|Cayenne|Guyana)/;
  const guessPaper = () => { try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; return LETTER_TZ.test(tz) || tz === 'Asia/Manila' ? 'letter' : 'a4'; } catch (e) { return 'letter'; } };
  if (!S.paperSet || (S.paper !== 'a4' && S.paper !== 'letter')) S.paper = guessPaper();
  const onPaper = () => S.fmt !== 'pptx' && S.fmt !== 'png';
  function dlLabel() {   /* the button says what comes out; on a phone the count hides */
    const f = FORMATS.find(x => x.id === S.fmt), L = $('pdfLbl'); L.textContent = 'Download';
    L.append(el('span', 'cnt', ' ' + f.what(S.cards)));
    const pp = S.paper === 'a4' ? 'A4' : 'US Letter';
    $('pdf').title = 'Download ' + (f.id === 'png' ? 'this card' : 'one for each of ' + S.cards + ' students') + ' — ' + f.title + (onPaper() ? ', on ' + pp + ' paper' : '');
    const pb = $('paperBtn'); pb.hidden = !onPaper(); $('dlBtns').classList.toggle('solo', !onPaper());
    pb.textContent = S.paper === 'a4' ? 'A4' : 'Letter';
    pb.title = 'Paper: ' + pp + (S.paperSet ? '' : ' — picked for your region') + '. Click for ' + (S.paper === 'a4' ? 'US Letter' : 'A4') + '.';
    pb.setAttribute('aria-label', 'Paper: ' + pp + '. Click to change');
  }
  function fmtsRender() {
    const box = $('fmts'); box.textContent = '';
    FORMATS.forEach(f => {
      const b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(f.id === S.fmt));
      b.setAttribute('aria-label', f.title); b.title = f.title + ' — ' + f.sub;
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + FI[f.id] + '</svg>';
      b.addEventListener('click', () => { S.fmt = f.id; save(); fmtsRender(); });
      box.append(b);
    });
    dlLabel();
  }
  $('fmts').addEventListener('keydown', e => {   /* arrows move along the formats, as in any group of choices */
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const i = (FORMATS.findIndex(f => f.id === S.fmt) + d + FORMATS.length) % FORMATS.length; S.fmt = FORMATS[i].id; save(); fmtsRender();
    $('fmts').children[i].focus();
  });
  $('paperBtn').addEventListener('click', () => { S.paper = S.paper === 'a4' ? 'letter' : 'a4'; S.paperSet = true; save(); dlLabel(); });

  let dl = null;
  (async () => { try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; } })();
  const plain = s => String(s).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-');
  const newDoc = () => new window.jspdf.jsPDF({unit: 'pt', format: S.paper === 'a4' ? 'a4' : 'letter'});
  const INK = '#16201c', GREY = '#55625c';
  const FONTS = ['800 40px "Bricolage Grotesque"', '600 40px Fraunces', '700 40px Lexend', '500 40px Lexend', '400 40px Inter', '500 40px Inter', '600 40px Inter', 'italic 400 40px Inter', '800 40px "Playpen Sans"'];
  const fontsReady = () => Promise.all(FONTS.map(f => document.fonts.load(f).catch(() => null)));
  function wrapLines(x, txt, maxW) { const words = String(txt).split(/\s+/), out = []; let line = ''; words.forEach(w => { const tt = line ? line + ' ' + w : w; if (x.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; }); if (line) out.push(line); return out; }
  function rrect(x, X, Y, W, H, r) { x.beginPath(); if (r > 0 && x.roundRect) x.roundRect(X, Y, W, H, r); else x.rect(X, Y, W, H); }
  function inkMotif(x, o, X, Y, size, lw) {
    if (!MOTIF[o]) return; x.save(); x.translate(X, Y); x.scale(size / 100, size / 100); x.lineWidth = lw * 100 / size; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = INK;
    x.stroke(new Path2D(MOTIF[o])); x.restore();
  }
  const FS = {small: {3: 12, 4: 10, 5: 8.5}, big: {3: 16, 4: 13, 5: 11}};
  /* one card into a box. Sizes are in points of a 540-point-wide card, times s */
  function drawCard(x, k, X, Y, W, H, big) {
    const s = W / 540, who = S.who, n = S.n, o = boardOcc();
    const fam = who === 'kids' ? 'Lexend, Arial, sans-serif' : who === 'adults' ? 'Fraunces, Georgia, serif' : '"Bricolage Grotesque", Arial, sans-serif';
    const tw8 = who === 'kids' ? '700 ' : who === 'adults' ? '600 ' : '800 ', cellFam = who === 'kids' ? 'Lexend, Arial, sans-serif' : 'Inter, Arial, sans-serif';
    x.save(); x.fillStyle = '#ffffff'; x.fillRect(X, Y, W, H); x.textBaseline = 'alphabetic';
    const tSize = (big ? 26 : 18) * s, ty = Y + tSize; x.fillStyle = INK; x.textAlign = 'left'; x.font = tw8 + tSize + 'px ' + fam;
    const title = 'Get to know you bingo'; x.fillText(title, X, ty);
    inkMotif(x, o, X + x.measureText(title).width + tSize * .3, ty - tSize * .82, tSize * .95, 1.6 * s);
    const nmS = (big ? 12 : 9.5) * s; x.font = '500 ' + nmS + 'px Inter, Arial, sans-serif'; x.fillStyle = GREY; x.textAlign = 'right';
    const lineW = (big ? 150 : 120) * s; x.fillText('Name', X + W - lineW - 6 * s, ty); x.strokeStyle = '#9aa59f'; x.lineWidth = .8 * s; x.beginPath(); x.moveTo(X + W - lineW, ty + 2 * s); x.lineTo(X + W, ty + 2 * s); x.stroke();
    x.textAlign = 'left'; x.fillStyle = '#3b4641'; const rS = (big ? 12 : 9) * s; x.font = (who === 'kids' ? '500 ' : '400 ') + rS + 'px ' + cellFam;
    const rl = wrapLines(x, instrText(), W).slice(0, 2); rl.forEach((l, i) => x.fillText(l, X, ty + rS * 1.9 + i * rS * 1.35));
    const footS = 7.5 * s, gTop = ty + rS * 1.9 + (rl.length - 1) * rS * 1.35 + rS * .9, gH = Y + H - footS * 2.2 - gTop;
    const gap = (who === 'kids' ? 6 : who === 'adults' ? 0 : 4) * s, cw = (W - gap * (n - 1)) / n, ch = (gH - gap * (n - 1)) / n;
    const lw = (who === 'kids' ? 1.6 : who === 'adults' ? .7 : 1.1) * s, rad = (who === 'kids' ? 9 : who === 'adults' ? 0 : 4) * s;
    const fs = FS[big ? 'big' : 'small'][n] * s, pad = (who === 'adults' ? 7 : 5) * s;
    layout(k).forEach((c, i) => {
      const cx = X + (i % n) * (cw + gap), cy = gTop + Math.floor(i / n) * (ch + gap);
      if (who !== 'adults') { x.strokeStyle = INK; x.lineWidth = lw; rrect(x, cx, cy, cw, ch, rad); x.stroke(); }
      if (c.free) {
        const sc = Math.min(cw * .72 / 100, ch * .6 / 60), rx = cx + cw / 2 - 50 * sc, ry = cy + ch / 2 - 30 * sc;
        x.save(); x.translate(rx, ry); x.scale(sc, sc); x.lineWidth = 1.6 * s / sc; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(new Path2D('M60 8C34 2 8 12 8 31C8 50 36 57 60 53C82 49 94 38 91 24C88 12 72 6 52 8')); x.restore();
        x.fillStyle = INK; x.textAlign = 'center'; x.font = '800 ' + fs * 1.7 + 'px "Playpen Sans", "Comic Sans MS", sans-serif'; x.fillText('FREE', cx + cw / 2, cy + ch / 2 + fs * .6); x.textAlign = 'left';
        const ms = Math.min(cw, ch) * .22; inkMotif(x, o, cx + cw - ms - pad * .8, cy + pad * .8, ms, 1.3 * s);
        return;
      }
      x.fillStyle = INK; x.font = (who === 'kids' ? '500 ' : who === 'adults' ? '500 ' : '600 ') + fs + 'px ' + cellFam;
      const q = showQ() && c.q, tl = wrapLines(x, c.t, cw - pad * 2).slice(0, q ? 3 : 4);
      tl.forEach((l, j) => x.fillText(l, cx + pad, cy + pad + fs + j * fs * 1.2));
      if (q) { x.fillStyle = GREY; x.font = 'italic 400 ' + (fs * .85) + 'px Inter, Arial, sans-serif'; wrapLines(x, c.q, cw - pad * 2).slice(0, 2).forEach((l, j) => x.fillText(l, cx + pad, cy + pad + fs + tl.length * fs * 1.2 + fs * .2 + j * fs)); }
      x.strokeStyle = '#a7b0aa'; x.lineWidth = .7 * s; x.setLineDash([2.2 * s, 2.2 * s]); x.beginPath(); x.moveTo(cx + pad, cy + ch - pad); x.lineTo(cx + cw - pad, cy + ch - pad); x.stroke(); x.setLineDash([]);
    });
    if (who === 'adults') { x.strokeStyle = INK; x.lineWidth = lw; x.strokeRect(X, gTop, W, gH); x.beginPath(); for (let j = 1; j < n; j++) { x.moveTo(X + j * cw, gTop); x.lineTo(X + j * cw, gTop + gH); x.moveTo(X, gTop + j * ch); x.lineTo(X + W, gTop + j * ch); } x.stroke(); }
    x.font = '500 ' + footS + 'px Inter, Arial, sans-serif'; x.fillStyle = '#6c7772'; x.textAlign = 'left'; x.fillText(cardLabel() + ' · Card ' + (k + 1) + ' of ' + S.cards, X, Y + H - footS * .4);
    x.textAlign = 'right'; x.fillText('funclass.games', X + W, Y + H - footS * .4);
    x.restore();
  }
  const PX = 2.6; /* canvas pixels per point: about 190 dpi on paper */
  function cardImage(k, Wpt, Hpt, big) {
    const cv = document.createElement('canvas'); cv.width = Math.round(Wpt * PX); cv.height = Math.round(Hpt * PX);
    drawCard(cv.getContext('2d'), k, 0, 0, cv.width, cv.height, big); return cv.toDataURL('image/jpeg', .92);
  }
  async function buildPdf() {               // two cards on a page
    await fontsReady();
    const doc = newDoc(), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 36, half = H / 2;
    for (let k = 0; k < S.cards; k++) {
      if (k > 0 && k % 2 === 0) doc.addPage();
      const top = (k % 2) * half + (k % 2 ? 22 : M), h = half - (k % 2 ? 22 + M : M + 22);
      doc.addImage(cardImage(k, W - 2 * M, h, false), 'JPEG', M, top, W - 2 * M, h);
      if (k % 2 === 0 && k + 1 < S.cards) { doc.setDrawColor(190); doc.setLineDashPattern([3, 3], 0); doc.line(M / 2, half, W - M / 2, half); doc.setLineDashPattern([], 0); doc.setDrawColor(0); }
    }
    return doc.output('blob');
  }
  async function buildPdf1() {              // one big card on a page
    await fontsReady();
    const doc = newDoc(), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 40;
    for (let k = 0; k < S.cards; k++) { if (k > 0) doc.addPage(); doc.addImage(cardImage(k, W - 2 * M, H - 2 * M, true), 'JPEG', M, M, W - 2 * M, H - 2 * M); }
    return doc.output('blob');
  }
  function buildList() {              // the same squares as a "find someone who" list
    const doc = newDoc(), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 44, titleFace = S.who === 'adults' ? 'times' : 'helvetica';
    for (let k = 0; k < S.cards; k++) {
      if (k > 0) doc.addPage();
      doc.setFont(titleFace, 'bold'); doc.setFontSize(22); doc.text('Find someone who...', M, 60);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
      doc.text(plain('Walk around and ask. When ' + (S.who === 'adults' ? 'someone' : 'a classmate') + ' says yes, write their name. One name per line - no one twice.'), M, 80, {maxWidth: W - 2 * M});
      doc.text('Name: ____________________________', M, 104); doc.text('Sheet ' + (k + 1), W - M, 104, {align: 'right'});
      const items = layout(k).filter(c => !c.free), rowH = Math.min(30, (H - 130 - M) / items.length), nameX = W - M - 170;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text('FIND SOMEONE WHO...', M + 22, 126); doc.text('NAME', nameX, 126);
      items.forEach((c, i) => {
        const y = 134 + i * rowH;
        doc.setDrawColor(200); doc.line(M, y + rowH, W - M, y + rowH); doc.setDrawColor(0);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(String(i + 1) + '.', M, y + 13);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(rowH < 24 ? 9.5 : 11); doc.text(doc.splitTextToSize(plain(c.t.charAt(0).toLowerCase() + c.t.slice(1)), nameX - M - 34)[0], M + 22, y + 13);
        if (showQ() && c.q && rowH >= 22) { doc.setFont('helvetica', 'italic'); doc.setFontSize(8.5); doc.setTextColor(110); doc.text(plain(c.q), M + 22, y + 24); doc.setTextColor(0); }
        doc.setDrawColor(150); doc.setLineDashPattern([2, 2], 0); doc.line(nameX, y + rowH - 6, W - M, y + rowH - 6); doc.setLineDashPattern([], 0); doc.setDrawColor(0);
      });
    }
    return doc.output('blob');
  }
  function loadScript(src) { return new Promise((res, rej) => { if (document.querySelector('script[data-src="' + src + '"]')) { res(); return; } const s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }
  async function buildPptx() {        // one card per slide, as an editable table; ink only
    if (!window.PptxGenJS) await loadScript('https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js');
    const pptx = new window.PptxGenJS(); pptx.layout = 'LAYOUT_16x9';
    const fs = S.n === 5 ? 10 : S.n === 4 ? 12 : 15, face = S.who === 'adults' ? 'Georgia' : 'Arial';
    for (let k = 0; k < S.cards; k++) {
      const sl = pptx.addSlide();
      sl.addText('Get to know you bingo', {x: 0.4, y: 0.15, w: 9.2, h: 0.5, fontSize: 24, bold: true, align: 'center', fontFace: face, color: '16201C'});
      sl.addText(plain(instrText()), {x: 0.4, y: 0.62, w: 9.2, h: 0.32, fontSize: 11, align: 'center', color: '55625C', fontFace: 'Arial'});
      sl.addText('Name: ______________________', {x: 0.4, y: 0.95, w: 5, h: 0.3, fontSize: 11, fontFace: 'Arial'});
      sl.addText(plain(cardLabel()) + ' · Card ' + (k + 1), {x: 5.6, y: 0.95, w: 4, h: 0.3, fontSize: 11, align: 'right', fontFace: 'Arial', color: '55625C'});
      const cells = layout(k), rows = [];
      for (let r = 0; r < S.n; r++) rows.push(cells.slice(r * S.n, r * S.n + S.n).map(c => c.free
        ? {text: 'FREE', options: {bold: true, align: 'center', valign: 'middle', fontSize: fs + 6, color: '16201C'}}
        : {text: plain(c.t) + (showQ() && c.q ? '\n' + plain(c.q) : ''), options: {bold: true, align: 'left', valign: 'top', fontSize: fs, color: '16201C'}}));
      sl.addTable(rows, {x: 0.4, y: 1.3, w: 9.2, colW: Array(S.n).fill(9.2 / S.n), rowH: Array(S.n).fill(4.15 / S.n), border: {type: 'solid', pt: S.who === 'adults' ? .75 : 1, color: '16201C'}, fontFace: 'Arial', margin: 0.05});
    }
    return pptx.write({outputType: 'blob'});
  }
  async function buildPng() {               // the card on screen, as an image
    await fontsReady();
    const cv = document.createElement('canvas'), W = 1600, M = 60, Wc = W - 2 * M, Hc = Math.round(Wc * (S.n === 3 ? .66 : S.n === 4 ? .74 : .8));
    cv.width = W; cv.height = Hc + 2 * M; const x = cv.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, cv.width, cv.height);
    drawCard(x, S.card, M, M, Wc, Hc, false);
    return new Promise(res => cv.toBlob(res, 'image/png'));
  }
  async function saveFile(name, blob) {
    const m = $('pdfMsg');
    if (dl) {
      try { await dl.save({filename: name, data: blob}); m.className = 'msg ok'; m.textContent = 'Saved: ' + name; }
      catch (e) { m.className = 'msg' + (e && e.code === 'declined' ? '' : ' bad'); m.textContent = e && e.code === 'declined' ? 'Not saved.' : 'Saving is not available here.'; }
      return;
    }
    const url = URL.createObjectURL(blob); const link = el('a'); link.href = url; link.download = name; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    m.className = 'msg ok'; m.textContent = 'Downloading: ' + name;
  }
  async function download() {
    const m = $('pdfMsg'), base = 'get-to-know-you-bingo-' + S.cards + '-cards';
    try {
      if (S.fmt === 'pptx') { m.className = 'msg'; m.textContent = 'Making the slides…'; await saveFile(base + '.pptx', await buildPptx()); return; }
      if (S.fmt === 'png') { await saveFile('get-to-know-you-bingo-card-' + (S.card + 1) + '.png', await buildPng()); return; }
      if (!window.jspdf) { m.className = 'msg bad'; m.textContent = 'The PDF maker did not load. Check the connection and try again.'; return; }
      m.className = 'msg'; m.textContent = 'Making the cards…';
      if (S.fmt === 'pdf1') await saveFile(base + '-large.pdf', await buildPdf1());
      else if (S.fmt === 'list') await saveFile('find-someone-who-' + S.cards + '-sheets.pdf', buildList());
      else await saveFile(base + '.pdf', await buildPdf());
    } catch (e) { m.className = 'msg bad'; m.textContent = 'That file could not be made. Try again or pick another format.'; }
  }
  $('pdf').addEventListener('click', download);
  window.__bingoBuild = {pdf2: buildPdf, pdf1: buildPdf1, list: buildList, pptx: buildPptx, png: buildPng}; /* mockup check: make a file without saving */
  window.__bingo = {S, plGo, PL: () => PL.at, isLive: () => live, fmt: () => FMT, costume, drawCard, fontsReady, flipped: () => flipped, ap: () => AP.on};

  S.card = 0;   /* v4.7: no card-by-card preview any more — the page shows the first card */
  if (!S.squares.length || S.squares.length !== need()) fill(true);
  fmtsRender(); renderFmt(); render(); plGo(1, true); apNext(); fitHeight();
  fontsReady().then(() => { fitSquares(); fitHeight(); });
})();
</script>
