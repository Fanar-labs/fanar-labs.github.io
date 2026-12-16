//@@ costume
  /* v4.0 — the wall is the screen on the left and has three states: cover (How to play) · board · file
     (master design 29.11: home v7.16–v7.18, get to know you bingo v5.0). Came from the home page with the class in the address — on the board */
  let VIEW = 'cover';
  try { const q0 = new URLSearchParams(location.search); if (['grade', 'min', 'hol', 'subject'].some(k => q0.has(k))) VIEW = 'board'; } catch (e) {}
  const phone = () => innerWidth <= 900;
  /* the holiday's garland over the wall — the bingo's own (get to know you bingo v5.0) */
  const DEC = {xmas: '<svg viewBox="0 0 400 16" preserveAspectRatio="none"><path d="M0 2Q12.5 12 25 2T50 2T75 2T100 2T125 2T150 2T175 2T200 2T225 2T250 2T275 2T300 2T325 2T350 2T375 2T400 2" fill="none" stroke="#2f6a5a" stroke-width="1.2"/></svg>' +
      '<span class="bulbs">' + Array.from({length: 16}, (_, i) => '<i style="--c:' + ['#c8102e', '#e6a700', '#2f6a5a', '#1e5aa8'][i % 4] + '"></i>').join('') + '</span>',
    halloween: '<span class="hrow">' + Array.from({length: 12}, (_, i) => '<b>' + (i % 2 ? '🦇' : '🎃') + '</b>').join('') + '</span>',
    val: '<span class="hrow">' + Array.from({length: 14}, (_, i) => '<b>' + (i % 2 ? '💗' : '❤️') + '</b>').join('') + '</span>',
    thanks: '<span class="hrow">' + Array.from({length: 12}, (_, i) => '<b>' + ['🍁', '🍂', '🌽'][i % 3] + '</b>').join('') + '</span>'};
  /* the list of days: Any day first, then the holiday nearest by today's date, then the rest (OBSHCHIE-PRAVILA 20) */
  const thanksDay = y => { const d = new Date(y, 10, 1); return new Date(y, 10, 1 + (4 - d.getDay() + 7) % 7 + 21); };
  const nextDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  const SEASON_WIN = {halloween: y => [[new Date(y, 9, 1), new Date(y, 9, 31)]], thanks: y => [[new Date(y, 10, 1), thanksDay(y)]],
    holidays: y => [[nextDay(thanksDay(y)), new Date(y, 11, 31)]], val: y => [[new Date(y, 1, 8), new Date(y, 1, 14)]]};
  function seasonNow(keys) {
    const t = new Date(), now = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    let best = keys[0], gap = Infinity;
    for (const k of keys) for (const y of [now.getFullYear(), now.getFullYear() + 1]) for (const [a, b] of SEASON_WIN[k](y)) {
      if (now >= a && now <= b) return k;
      if (a > now && a - now < gap) { gap = a - now; best = k; }
    }
    return best;
  }
  function whenList(L) {
    const keys = L.slice(1).map(x => x[0]).filter(k => SEASON_WIN[k]); if (!keys.length) return L;
    const sv = seasonNow(keys), sx = L.find(x => x[0] === sv);
    return [L[0], [sx[0], sx[1], (sx[2] ? sx[2] + ' · ' : '') + 'the nearest by today’s date', 'now'], ...L.slice(1).filter(x => x[0] !== sv)];
  }
  function costume() {
    const pj = $('proj');
    pj.className = ['board', FMT === 'light' ? 'light' : '', 'occ-' + occ(), AGE[S.who], live ? 'live' : 'pv', open || fin ? 'qmode' : '', fin ? 'final' : '', mode === 'edit' && !open ? 'emode' : '', live && pj.classList.contains('tl-on') ? 'tl-on' : ''].filter(Boolean).join(' ');
    const w = $('wall'), o = occ(), d = DEC[o] || '';
    w.className = ['wall', FMT === 'light' ? 'light' : 'dark', 'occ-' + o, AGE[S.who], d ? 'dressed' : ''].filter(Boolean).join(' ');
    w.dataset.view = VIEW;
    const h = $('hDecor'); if (h.dataset.o !== o) { h.dataset.o = o; h.className = 'hdecor' + (d ? ' on' : ''); h.innerHTML = d; }
    $('pMot').innerHTML = MOT[occ()] ? '<svg class="mot" viewBox="0 0 100 100" aria-hidden="true"><path d="' + MOT[occ()] + '"/></svg>' : '';
    document.querySelectorAll('.fsw button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === FMT)));
  }

  /* ── settings: who and the subject in the head of the wall, the day and the size open from it; the teams sit by Play ── */
//@@ seg
  function seg(box, list, cur, pick) {
    box = typeof box === 'string' ? $(box) : box; box.textContent = '';
    list.forEach(([v, label, tip]) => {
      const b = el('button', '', label); b.type = 'button'; b.setAttribute('aria-pressed', String(v === cur));
      if (tip) b.title = tip; b.addEventListener('click', () => { touch(); if (v !== cur) pick(v); }); box.append(b);
    });
    return box;
  }
  const segBox = label => { const s = el('span', 'seg'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', label); return s; };
  const prow = (label, node) => { const r = el('div', 'prw'); r.append(el('span', 'prl', label), node); return r; };
//@@ segs
  const WHEN_IC = {any: '📅', test: '📝', halloween: '🎃', thanks: '🍂', holidays: '❄️', val: '❤️'};
  function renderSegs() {
    if (isGen()) seg('whoSeg', BANDS.map(([v, l, sub]) => [v, l, 'Grades ' + l + ' · ' + sub + ' — the problems follow the grade']), S.band, v => { S.band = v; S.who = BAND_WHO[v] || S.who; source('who'); });
    else seg('whoSeg', WHO.map(([v, l, sub]) => [v, l, sub]), S.who, v => { S.who = v; if (FM) S.band = v === 'kids' ? '35' : '68'; source('who'); });
    $('whoSeg').setAttribute('aria-label', isGen() ? 'Grade' : 'Who is playing');
    seg('subjSeg', SUBJ.map(([v, l, sub]) => [v, l, sub]), S.subj, v => { S.subj = v; source('subj'); buildList(); });
    $('whenLbl').textContent = WHEN_SHORT[S.when] || 'Any day';
    $('sizeLbl').textContent = S.nc + ' × ' + S.nr + ' · ' + val(0) + '–' + val(S.nr - 1);
    if (PAN) {   /* an open panel follows the change; the button pressed in it keeps the focus */
      const p = $(PANELS[PAN][0]), a = document.activeElement;
      if (!(a && a.tagName === 'INPUT' && p.contains(a))) {
        const i = [...p.querySelectorAll('button, input')].indexOf(a); drawPanel(); place();
        if (i >= 0) { const n = p.querySelectorAll('button, input')[i]; if (n) n.focus({preventScroll: true}); }
      }
    }
  }
  /* the panels: one open at a time, shut by a touch outside or Esc (bingo v5.0) */
  const PANELS = {when: ['whenPanel', 'whenBtn'], size: ['sizePanel', 'sizeBtn'], team: ['teamPanel', 'teamBtn']};
  let PAN = '';
  function closePanels() { if (!PAN) return; const [p, b] = PANELS[PAN]; $(p).hidden = true; $(p).textContent = ''; $(b).setAttribute('aria-expanded', 'false'); PAN = ''; }
  function drawPanel() { if (PAN === 'when') drawWhen(); else if (PAN === 'size') drawSize(); else if (PAN === 'team') drawTeam(); }
  function place() {
    if (!PAN) return; const [pid, bid] = PANELS[PAN], p = $(pid), btn = $(bid);
    if (phone()) { p.style.top = ''; p.style.left = ''; p.style.bottom = ''; return; }
    const br = $('wall').getBoundingClientRect(), r = btn.getBoundingClientRect();
    p.style.left = Math.max(10, Math.min(r.left - br.left, br.width - p.offsetWidth - 10)) + 'px';
    if (PAN === 'team') { p.style.top = 'auto'; p.style.bottom = (br.bottom - r.top + 8) + 'px'; } else { p.style.bottom = ''; p.style.top = (r.bottom - br.top + 8) + 'px'; }
  }
  function openPanel(k) {
    closePanels(); PAN = k; const [pid, bid] = PANELS[k], p = $(pid);
    p.hidden = false; $(bid).setAttribute('aria-expanded', 'true'); drawPanel(); place();
    const cur = p.querySelector('[aria-selected="true"], [aria-pressed="true"], button'); if (cur) cur.focus({preventScroll: true});
  }
  Object.entries(PANELS).forEach(([k, [, bid]]) => $(bid).addEventListener('click', () => { touch(); if (PAN === k) closePanels(); else openPanel(k); }));
  addEventListener('pointerdown', e => { if (!PAN) return; const [p, b] = PANELS[PAN]; if (!e.target.closest('#' + p + ', #' + b)) closePanels(); }, true);
  function drawWhen() {
    const p = $('whenPanel'); p.textContent = '';
    whenList(WHEN).forEach(([v, name, sub, now]) => {
      const b = el('button', 'wopt'); b.type = 'button'; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(v === S.when));
      b.append(el('span', 'ic', WHEN_IC[v] || '📅'), el('span', '', name)); if (sub) b.append(el('small', '', sub)); if (now) b.append(el('span', 'now', 'NOW'));
      b.title = v === 'any' || v === 'test' ? 'The board as it is, any day of the year' : 'The board dresses for ' + name + (S.sample ? ', and the ready board follows it' : '');
      b.onclick = () => { closePanels(); if (v !== S.when) { S.when = v; source('when'); } $('whenBtn').focus({preventScroll: true}); };
      p.append(b);
    });
  }
  /* a board that grows shows its hidden columns again; one that repeats a kind already on the board, with nothing of the teacher's in it, takes the next kind of the grade */
  function twins() {
    if (!FM) return;
    const vis = S.cats.slice(0, S.nc), seen = new Set();
    vis.forEach((c, ci) => {
      if (!c.kind) return;
      if (seen.has(c.kind) && c.tiles.slice(0, S.nr).every(free)) {
        const k = FM.defaults(S.band, 9).find(x => !vis.some(o => o.kind === x));
        if (k) { setKind(c, k); c.tiles.slice(0, S.nr).forEach((t, r) => genTile(ci, r, t)); }
      }
      seen.add(c.kind);
    });
  }
  function drawSize() {
    const p = $('sizePanel'); p.textContent = '';
    p.append(prow('Categories', seg(segBox('Categories'), NC.map(n => [n, String(n), n + ' categories across the top']), S.nc, v => { S.nc = v; shapeFix(); twins(); mine(); buildList(); afterChange(); })),
      prow('Questions', seg(segBox('Questions in each category'), NR.map(n => [n, String(n), n + ' questions in each category']), S.nr, v => { S.nr = v; shapeFix(); if (isGen()) regrow(); else mine(); buildList(); afterChange(); })),
      prow('Points', seg(segBox('Points'), POINTS.map(([v, l]) => [v, l, 'Points from ' + v + ' to ' + v * 5]), S.pts, v => { S.pts = v; buildList(); afterChange(); })),
      el('p', 'pnote', 'About ' + est().m + ' minutes of class time for ' + S.nc * S.nr + ' squares' + (hasFin() ? ' and the final' : '') + ' — an estimate. A smaller board makes a shorter game.'));
  }
  function drawTeam() {
    const p = $('teamPanel'); p.textContent = '';
    p.append(prow('Teams', seg(segBox('Teams'), [2, 3, 4, 5, 6].map(n => [n, String(n), n + ' teams']), S.teamsN, v => { S.teamsN = v; teamsFix(); afterChange(); })));
    const box = el('div', 'names');
    S.teams.forEach((t, i) => {
      const inp = el('input'); inp.type = 'text'; inp.value = t.name; inp.maxLength = 24;
      inp.setAttribute('aria-label', 'Team ' + (i + 1) + ' name'); inp.title = 'Team name — shown on the board with its score';
      inp.addEventListener('input', () => { t.name = inp.value.trim() || 'Team ' + (i + 1); save(); savedFlash(); renderScores(); renderTL(); renderPath(); });
      box.append(inp);
    });
    p.append(box);
    p.append(prow('Clock', seg(segBox('The clock'), TIMES.map(([v, l]) => [v, l, v ? 'Every team writes its answer while the clock runs' : 'No clock — you show the answer when they are ready']), S.secs, v => { S.secs = v; afterChange(); })));
    const h = el('button', 'swb'); h.type = 'button'; h.setAttribute('role', 'switch'); h.setAttribute('aria-checked', String(!!S.half));
    h.append(el('span', '', 'Half points for almost right'), el('i')); h.querySelector('i').setAttribute('aria-hidden', 'true');
    h.title = S.half ? 'On: click a team twice and it gets half the points for an almost-right answer. Click to turn off' : 'Off: only a right answer scores. Turn on to give half the points for an almost-right answer (two clicks on a team)';
    h.addEventListener('click', () => { S.half = !S.half; afterChange(); });
    p.append(h, el('p', 'pnote', 'Every team writes its answer on a mini whiteboard or a sheet of paper; on the projector you click the teams that got it right.'));
  }
//@@ src
  /* the column's head and foot: how many squares have a question, and where they came from (bingo v31, principle 4) */
  const aiCount = () => S.cats.slice(0, S.nc).reduce((a, c) => a + c.tiles.slice(0, S.nr).filter(t => t.ai && t.q.trim()).length, 0);
  function renderSrc() {
    const N = S.nc * S.nr, n = filled(), gn = genCount(), an = aiCount();
    const g = isGen() ? gn : 0, own = Math.max(0, n - g - an), parts = [own && own + ' yours', an && an + ' ✨ written', g && g + ' from a rule'].filter(Boolean);
    const from = parts.length > 1 ? parts.join(', ') : g ? 'from a rule' : an ? '✨ written for you' : S.sample ? 'a ready board' : 'yours';
    $('qCount').textContent = (n === N ? N + ' on the board' : n + ' of ' + N + ' written') + ' · ' + from;
    const w = $('srcNote');
    w.textContent = (n === N ? '✓ ' + N + ' questions on the board' : (N - n) + ' empty square' + (N - n > 1 ? 's' : '') + ' — the class can’t pick ' + (N - n > 1 ? 'them' : 'it'))
      + (hasFin() ? ' · ★ final' : ' · no final (optional)');
    w.classList.toggle('ok', n === N);
    if (document.activeElement !== $('titleIn')) $('titleIn').value = S.title || '';
    if (AI) AI.refresh();
  }
  /* «about 25 minutes» — under the name of the game, marked as an estimate. About 12 s to pick and read, the clock (20 s when it is off),
     6 s for the answer, 3 s a team to mark it; the final round about 3 minutes */
  function est() {
    const N = S.nc * S.nr, per = 12 + (S.secs || 20) + 6 + 3 * S.teamsN, f = hasFin() ? 180 : 0, m = (N * per + f) / 60;
    return {m: m < 10 ? Math.max(1, Math.round(m)) : Math.round(m / 5) * 5};
  }
  function renderEst() {
    const b = $('btags'); b.textContent = 'Teams · about ' + est().m + ' min · projector';
    b.title = 'About ' + est().m + ' minutes of class time for ' + S.nc * S.nr + ' squares' + (hasFin() ? ' and the final' : '') + ' — an estimate, not a promise: about 12 seconds to pick and read a question, the clock (20 seconds when it is off), 6 seconds to show the answer and 3 seconds a team to mark it; the final round about 3 minutes';
  }
  /* the path: one bright button and the line «Next:» (bingo v31, principle 8) */
  function renderPath() {
    const N = S.nc * S.nr, n = filled(), left = playable().filter(([ci, r]) => tile(ci, r).q.trim()).length, started = S.log.length > 0;
    let t;
    if (S.finDone || (started && !left)) t = 'Game over — ' + winners() + (hasFin() && !S.finDone ? '. The final round waits on the projector' : '');
    else if (started) t = 'Game on: ' + left + ' square' + (left > 1 ? 's' : '') + ' left';
    else if (!n) t = 'Next: write the questions on the right, type a topic in ✨, or press the dice for ' + (isGen() ? 'problems from a rule' : 'a ready board');
    else if (n < N) t = 'Next: ' + (N - n) + ' empty square' + (N - n > 1 ? 's' : '') + ' — write ' + (N - n > 1 ? 'them' : 'it') + ', or play without';
    else t = 'Next: split the class into ' + S.teamsN + ' teams and put the board on the projector';
    $('nextL').textContent = VIEW === 'cover' ? '' : VIEW === 'file' ? fileLine() : t;
    $('resetBtn').hidden = VIEW !== 'board' || !started || !$('sure').hidden;
    if (VIEW !== 'board') $('sure').hidden = true;
    drawFoot();
  }
//@@ free
  const free = t => !t.p && (t.g || (!t.q.trim() && !t.a.trim()));   /* v4.0: a pinned line is never the rule's */
//@@ rows
  /* v4.0 — a line of the sheet (the look of list-blok.js): the points · ✨ if it was written for you · the question over its answer · 📌 🎲 × */
  function mkSet(mk, t) { mk.textContent = t.ai ? '✨' : ''; mk.title = t.ai ? 'Written for you on “' + (S.ait || 'your topic') + '” — check the facts before class' : ''; }
  function setRow(row, t) {
    const q = row.querySelector('.lq'), a = row.querySelector('.la'); q.value = t.q; a.value = t.a; fit(q); rowWarn(row, t.q); mkSet(row.querySelector('.mk'), t);
  }
  function rowName(ci, r) { return ci < 0 ? 'Final round' : (cat(ci).name || 'Category ' + (ci + 1)) + ', ' + val(r); }
  function spin(d) { d.classList.remove('roll'); void d.offsetWidth; d.classList.add('roll'); }
  function lineDone(row, t) { mine(); setRow(row, t); save(); renderGrid(); renderSrc(); renderPath(); savedFlash(); }
  function qbtns(ci, r, row) {
    const fr = ci < 0, t = fr ? S.fin : tile(ci, r), c = fr ? null : cat(ci), nm = rowName(ci, r);
    let bt = row.querySelector('.bt'); if (!bt) { bt = el('span', 'bt'); row.append(bt); } bt.textContent = '';
    const pin = el('button', 'pin', '📌'); pin.type = 'button'; pin.setAttribute('aria-pressed', String(!!t.p)); pin.setAttribute('aria-label', nm + ': pin');
    pin.title = t.p ? 'Pinned: the dice and ✨ leave this line. Click to unpin' : 'Pin this line: the dice and ✨ leave it';
    pin.addEventListener('click', () => { if (t.p) delete t.p; else t.p = 1; save(); savedFlash(); qbtns(ci, r, row); if (AI) AI.refresh(); row.querySelector('.pin').focus({preventScroll: true}); });
    bt.append(pin);
    const rule = isGen() && (fr || c.kind), byAI = !rule && t.ai && S.ait;
    if (rule || byAI) {
      const d = el('button', 'die' + (byAI ? ' ai' : '')); d.type = 'button'; d.innerHTML = byAI && window.FunclassAI ? window.FunclassAI.dice : DIE_S;
      d.title = rule ? (fr ? 'A new two-step problem for the final — the code works out the answer' : 'New numbers for this square — the code works out the answer') : 'Another question on “' + S.ait + '” for this square, written for you';
      d.setAttribute('aria-label', nm + (rule ? ': new numbers' : ': another question'));
      d.addEventListener('click', async () => {
        spin(d);
        if (rule) {
          if (fr) { genFin(); const fc = row.parentNode.querySelector('.cin'); if (fc) fc.value = S.fin.cat; } else genTile(ci, r, t);
          delete t.ai; lineDone(row, t); return;
        }
        d.disabled = true;
        const res = await aiTile(fr ? S.fin.cat : c.name, fr ? S.nr - 1 : r, (fr ? [] : c.tiles.slice(0, S.nr).filter((x, j) => j !== r && x.q.trim()).map(x => x.q)).concat(t.q ? [t.q] : []).slice(0, 6));
        d.disabled = false;
        if (!res.ok) { tip(res.message || AWAY); return; }
        t.q = res.q; t.a = res.a; t.ai = 1; delete t.g; lineDone(row, t);
      });
      bt.append(d);
    } else bt.append(el('span', 'gap'));
    const x = el('button', 'clr', '×'); x.type = 'button'; x.setAttribute('aria-label', nm + ': empty the line'); x.title = 'Empty this line';
    x.addEventListener('click', () => { t.q = ''; t.a = ''; delete t.g; delete t.ai; delete t.p; lineDone(row, t); qbtns(ci, r, row); row.querySelector('.lq').focus(); });
    bt.append(x);
  }
  function qrow(ci, r) {
    const t = tile(ci, r), row = el('div', 'qr' + (S.used[key(ci, r)] ? ' played' : '')); row.dataset.k = key(ci, r);
    const mk = el('span', 'mk'), tx = el('span', 'tx'), q = el('textarea', 'lq'), a = el('input', 'la');
    q.rows = 1; q.maxLength = 220; q.value = t.q; q.placeholder = 'Question for ' + val(r);
    q.setAttribute('aria-label', rowName(ci, r) + ': the question');
    a.type = 'text'; a.maxLength = 120; a.value = t.a; a.placeholder = 'Answer';
    a.setAttribute('aria-label', rowName(ci, r) + ': the answer');
    const own = () => { const was = t.g || t.ai; delete t.g; delete t.ai; if (was) { mkSet(mk, t); qbtns(ci, r, row); } };   /* a line the teacher writes over is theirs */
    q.addEventListener('input', () => { t.q = q.value; own(); mine(); fit(q); rowWarn(row, q.value); edited(); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); a.focus(); } });   /* one line a question: Enter goes to the answer */
    a.addEventListener('input', () => { t.a = a.value; own(); mine(); edited(); });
    a.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const all = [...document.querySelectorAll('#qlist .cin, #qlist .lq, #qlist .la')], f = all[all.indexOf(a) + 1]; if (f) f.focus(); } });   /* Enter goes on down the list */
    [q, a].forEach(x => x.addEventListener('focus', () => selTile(ci, r)));
    row.addEventListener('pointerenter', () => hot(ci, r, true)); row.addEventListener('pointerleave', () => hot(ci, r, false));
    tx.append(q, a); row.append(el('span', 'qvv', String(val(r))), mk, tx); mkSet(mk, t); rowWarn(row, t.q); qbtns(ci, r, row);
    return row;
  }
//@@ list
  function buildList() {
    const L = $('qlist'), sc = $('colSheet'), top = sc.scrollTop; L.textContent = '';
    for (let ci = 0; ci < S.nc; ci++) {
      const c = cat(ci), g = el('div', 'qcat'), cin = el('input', 'cin');
      cin.type = 'text'; cin.maxLength = 40; cin.value = c.name; cin.placeholder = 'Category ' + (ci + 1);
      cin.setAttribute('aria-label', 'Category ' + (ci + 1)); cin.title = 'The category: on top of its column on the board';
      cin.addEventListener('input', () => { c.name = cin.value; delete c.auto; mine(); edited(); });
      cin.addEventListener('focus', () => { selTile(-1, 0); colHot(ci, true); }); cin.addEventListener('blur', () => colHot(ci, false));
      cin.addEventListener('pointerenter', () => colHot(ci, true)); cin.addEventListener('pointerleave', () => { if (document.activeElement !== cin) colHot(ci, false); });
      if (isGen()) g.append(kindHead(ci, cin)); else { const h = el('div', 'chd'); h.append(cin); g.append(h); }
      for (let r = 0; r < S.nr; r++) g.append(qrow(ci, r));
      L.append(g);
    }
    /* the final round: the last group of the sheet — the class sees it only at the end */
    const f = el('div', 'qcat fin'), fh = el('div', 'chd'), fc = el('input', 'cin');
    fc.type = 'text'; fc.maxLength = 40; fc.value = S.fin.cat; fc.placeholder = 'Its category (optional)'; fc.setAttribute('aria-label', 'Final round: the category');
    fc.title = 'The class sees the category first, then every team bets';
    fc.addEventListener('input', () => { S.fin.cat = fc.value; delete S.fin.ai; mine(); edited(); });
    fh.append(el('span', 'fst', '★ Final round'), fc);
    const row = el('div', 'qr'), mk = el('span', 'mk'), tx = el('span', 'tx'), q = el('textarea', 'lq'), a = el('input', 'la');
    q.rows = 1; q.maxLength = 220; q.value = S.fin.q; q.placeholder = 'One last question — optional'; q.setAttribute('aria-label', 'Final round: the question');
    a.type = 'text'; a.maxLength = 120; a.value = S.fin.a; a.placeholder = 'Answer'; a.setAttribute('aria-label', 'Final round: the answer');
    const own = () => { const was = S.fin.g || S.fin.ai; delete S.fin.g; delete S.fin.ai; if (was) { mkSet(mk, S.fin); qbtns(-1, 0, row); } };
    q.addEventListener('input', () => { S.fin.q = q.value; own(); mine(); fit(q); rowWarn(row, q.value); edited(); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); a.focus(); } });
    a.addEventListener('input', () => { S.fin.a = a.value; own(); mine(); edited(); });
    [q, a, fc].forEach(x => x.addEventListener('focus', () => selTile(-1, 0)));
    tx.append(q, a); row.append(el('span', 'qvv', 'Wager'), mk, tx); mkSet(mk, S.fin); rowWarn(row, S.fin.q); qbtns(-1, 0, row);
    f.append(fh, row); L.append(f);
    sc.scrollTop = top; requestAnimationFrame(fitAll);
  }
//@@ dice
  /* the dice bottom left — one action (bingo rule 20): under Math new numbers from the rule; on a board written on a topic the same topic
     again, written for you (the dice wears ✨); else the ready board for who plays. A pinned line stays */
  const DIE_ICON = $('dice').innerHTML;
  function drawDice() {
    const d = $('dice'), ai = !isGen() && !!S.ait && !!window.FunclassAI;
    if (d.dataset.ai !== String(ai)) { d.dataset.ai = String(ai); d.innerHTML = ai ? window.FunclassAI.dice : DIE_ICON; d.classList.toggle('ai', ai); }
    d.title = isGen() ? (anyKind() ? 'New numbers: every square made from a rule gets new numbers; your lines and pinned ones stay (Space)' : 'Math problems for grades ' + bandName() + ' — the code works out every answer (Space)')
      : ai ? 'A new board on “' + S.ait + '”, written for you — pinned lines and your own stay (Space)'
      : 'The ready board for ' + whoName() + (S.subj ? ' · ' + subjName() : S.when !== 'any' && S.when !== 'test' ? ' · ' + WHEN_SHORT[S.when] : '') + ' — facts you can check (Space)';
    d.setAttribute('aria-label', d.title);
  }
  const pinned = () => { const out = []; S.cats.slice(0, S.nc).forEach((c, ci) => c.tiles.slice(0, S.nr).forEach((t, r) => { if (t.p) out.push([ci, r, clone(t)]); })); return out; };
  /* v4.2 — one rule for the big dice: it gives this board new questions and never changes the subject.
     Math makes new numbers; a ready board moves to the next ready board of the same subject/age,
     and when only this board exists it turns the questions inside their categories. */
  const readyPool = () => {
    if (S.subj === 'english') return S.who === 'kids' ? ['englishK'] : ['englishT'];
    if (S.subj === 'math') return S.who === 'kids' ? ['mathK'] : ['mathT'];
    const h = HOLB[S.when];
    return h ? [h] : [S.who];
  };
  function flashBoard() {
    document.querySelectorAll('#gv .tile').forEach(t => { t.classList.remove('tflash'); void t.offsetWidth; t.classList.add('tflash'); });
  }
  function rotateQuestions() {
    let n = 0;
    S.cats.slice(0, S.nc).forEach(c => {
      const live = c.tiles.slice(0, S.nr).filter(t => !t.p); if (live.length < 2) return;   /* v4.2: a pinned line stays */
      const qs = live.map(t => ({q: t.q, a: t.a}));
      live.forEach((t, i) => { const x = qs[(i + 1) % qs.length]; t.q = x.q; t.a = x.a; delete t.g; delete t.ai; n++; });
    });
    return n;
  }
  function rollReady() {
    const pool = readyPool().filter(k => SAMPLES[k]);
    const cur = pool.indexOf(S.sample);
    if (pool.length > 1) {
      useSample(pool[(cur + 1) % pool.length]);
      buildList(); afterChange(); flashBoard();
      tip('Another ready board: “' + S.title + '”. Facts you can check — write over any line to make it yours.');
      return true;
    }
    if (!rotateQuestions()) return false;
    buildList(); afterChange(); flashBoard();
    tip('New questions on “' + S.title + '” — the same subject, the same categories.');
    return true;
  }
  function roll() {
    spin($('dice')); $('pasteMsg').textContent = ''; closeCell();
    if (isGen()) { renew('dice'); flashBoard(); return; }
    if (S.ait && AI) { AI.write(S.ait); return; }
    const k = sampleKey(S.who, S.when);
    if (S.sample === k) {   /* v4.1: roll on to another ready board; if there is none, say where the dice lives */
      if (rollReady()) return;
      if (AI && AI.open) AI.open();
      const n = $('srcNote'); n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash');
      tip('This is the ready board: “' + S.title + '”. Each card has its own dice — open a square and roll it. Or type a topic here and ✨ writes new questions.'); return;
    }
    const u = filled() || hasFin() ? snap() : null, pins = pinned(), fp = S.fin.p ? clone(S.fin) : null;
    if (open) closeQ(); if (fin) { fin = null; $('qv').hidden = true; } useSample(k);
    pins.forEach(([ci, r, t]) => { if (S.cats[ci]) S.cats[ci].tiles[r] = t; }); if (fp) S.fin = fp; if (pins.length || fp) S.sample = '';
    buildList(); afterChange(); tip('The ready board for ' + whoName() + ': “' + S.title + '”.' + (pins.length ? ' Your pinned lines stay.' : ''), u && !u.sample ? u : null);
  }
  $('dice').addEventListener('click', () => { touch(); roll(); });
//@@ cells
  /* v4.2 — a square on the board is a card: click it and its back opens on the spot — the question, the answer,
     a dice for this one square, ✨ New to write just this square. The line on the right stays the overview and is
     outlined while the card is open; both write the same tile, so the two views never disagree. */
  let CC = null;   /* the open card: {ci, r, node, q, a} */
  const cellAvoid = (ci, r) => {
    const c = cat(ci), t = tile(ci, r);
    return c.tiles.slice(0, S.nr).filter((x, j) => j !== r && x.q.trim()).map(x => x.q).concat(t.q ? [t.q] : []).slice(0, 6);
  };
  function revealRow(ci, r) {
    const row = rowOf(ci, r); if (!row) return;
    if (innerWidth > 1239) {
      const L = $('colSheet'), rb = row.getBoundingClientRect(), lb = L.getBoundingClientRect();
      if (rb.top < lb.top + 4 || rb.bottom > lb.bottom - 4) L.scrollTop += rb.top - lb.top - 48;
    }
    row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
  }
  function syncRow(ci, r) {
    const row = rowOf(ci, r); if (!row) return; const t = tile(ci, r);
    const q = row.querySelector('.lq'), a = row.querySelector('.la'); if (!q) return;
    if (document.activeElement !== q) q.value = t.q;
    if (document.activeElement !== a) a.value = t.a;
    fit(q); rowWarn(row, t.q); mkSet(row.querySelector('.mk'), t);
  }
  function cellSaved(ci, r) {
    save(); renderSrc(); renderPath(); renderEst(); savedFlash(); syncRow(ci, r); selTile(ci, r);
    const t = tile(ci, r), te = tileOf(ci, r);
    if (te) te.title = (cat(ci).name || 'Category ' + (ci + 1)) + ' · ' + val(r) + ': ' + (t.q.trim() ? t.q : 'empty — click to write it');
  }
  function closeCell() { if (!CC) return; const row = rowOf(CC.ci, CC.r); if (row) row.classList.remove('ccrow'); CC.node.remove(); CC = null; }
  function placeCell() {
    if (!CC) return; const te = tileOf(CC.ci, CC.r); if (!te) { closeCell(); return; }
    const r = te.getBoundingClientRect();
    const w = Math.min(Math.max(320, r.width), Math.min(440, innerWidth - 24));
    CC.node.style.width = w + 'px';
    const h = CC.node.offsetHeight || 240;
    const left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12);
    const top = Math.min(Math.max(12, r.top), innerHeight - h - 12);
    CC.node.style.left = left + 'px'; CC.node.style.top = top + 'px';
  }
  function poolFor(ci) {
    const name = (cat(ci).name || '').trim().toLowerCase(), out = [];
    readyPool().forEach(k => {
      const s = SAMPLES[k]; if (!s || !Array.isArray(s.cats)) return;
      s.cats.forEach(c => {
        if (name && (c.name || '').trim().toLowerCase() !== name) return;
        (c.tiles || []).forEach(t => { if (t && t.q && t.q.trim()) out.push({q: t.q, a: t.a || ''}); });
      });
    });
    return out;
  }
  function cellRoll(ci, r) {
    if (!CC) return;
    const t = tile(ci, r), c = cat(ci), btn = CC.node.querySelector('.cc-die');
    if (btn) spin(btn);
    if (isGen() && c.kind) { genTile(ci, r, t); delete t.ai; cellSaved(ci, r); CC.q.value = t.q; CC.a.value = t.a; fit(CC.q); return; }
    const onBoard = new Set(c.tiles.slice(0, S.nr).map(x => x.q.trim()).filter(Boolean));
    let pool = poolFor(ci).filter(x => !onBoard.has(x.q.trim()));
    if (!pool.length) pool = poolFor(ci).filter(x => x.q.trim() !== t.q.trim());
    if (!pool.length) {
      tip('No other question for “' + (c.name || 'this category') + '” — type a topic and ✨ New writes one.');
      if (AI && AI.open) AI.open();
      return;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    t.q = pick.q; t.a = pick.a; delete t.g; delete t.ai; mine();
    cellSaved(ci, r); CC.q.value = t.q; CC.a.value = t.a; fit(CC.q);
  }
  async function cellAI(ci, r) {
    const btn = CC && CC.node.querySelector('.cc-ai');
    if (btn) { btn.disabled = true; btn.textContent = 'Writing…'; }
    const res = await aiTile(cat(ci).name, r, cellAvoid(ci, r));
    if (btn) { btn.disabled = false; btn.textContent = '✨ New'; }
    if (!res.ok) { tip(res.message || AWAY); return; }
    const t = tile(ci, r); t.q = res.q; t.a = res.a; t.ai = 1; delete t.g;
    cellSaved(ci, r);
    if (CC) { CC.q.value = t.q; CC.a.value = t.a; fit(CC.q); }
  }
  function openCell(ci, r) {
    const t = tile(ci, r);
    if (CC && CC.ci === ci && CC.r === r) { CC.q.focus(); return; }
    closeCell();
    const node = el('div', 'cc');
    node.setAttribute('role', 'dialog');
    node.setAttribute('aria-label', 'The ' + val(r) + ' question in ' + (cat(ci).name || 'category ' + (ci + 1)));
    const head = el('div', 'cc-head');
    const x = el('button', 'cc-x', '×'); x.type = 'button'; x.title = 'Close this card (Esc)'; x.setAttribute('aria-label', 'Close this card');
    head.append(el('span', 'cc-val', String(val(r))), el('span', 'cc-cat', cat(ci).name || 'Category ' + (ci + 1)), x);
    const ql = el('label', 'cc-l'), q = el('textarea', 'cc-q');
    q.rows = 3; q.maxLength = 220; q.value = t.q; q.placeholder = 'The question for ' + val(r);
    ql.append(el('span', '', 'Question'), q);
    const al = el('label', 'cc-l'), a = el('input', 'cc-a');
    a.type = 'text'; a.maxLength = 120; a.value = t.a; a.placeholder = 'Answer';
    al.append(el('span', '', 'Answer'), a);
    const act = el('div', 'cc-act');
    const die = el('button', 'cc-die'); die.type = 'button'; die.innerHTML = DIE_S; die.append(el('span', '', 'Roll'));
    die.title = isGen() ? 'New numbers for this one square — the code works out the answer' : 'Another question for this one square, from this subject';
    const ai = el('button', 'cc-ai', '✨ New'); ai.type = 'button'; ai.title = 'Write this square on your topic (put one in the ✨ box at the top)';
    const done = el('button', 'cc-done', '✓ Done'); done.type = 'button'; done.title = 'Back to the board';
    act.append(die, ai, done);
    const hint = el('p', 'cc-hint', isGen() ? 'The dice makes new numbers for this square; the code works out the answer. Its line is outlined in the list on the right.' : 'The dice gives another question for this square; ✨ New writes one on your topic. Its line is outlined in the list on the right.');
    node.append(head, ql, al, act, hint);
    q.addEventListener('input', () => { const was = t.g || t.ai; delete t.g; delete t.ai; t.q = q.value; if (was) syncRow(ci, r); cellSaved(ci, r); edited(); });
    a.addEventListener('input', () => { const was = t.g || t.ai; delete t.g; delete t.ai; t.a = a.value; if (was) syncRow(ci, r); cellSaved(ci, r); edited(); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); closeCell(); } });
    x.addEventListener('click', closeCell);
    done.addEventListener('click', closeCell);
    die.addEventListener('click', () => cellRoll(ci, r));
    ai.addEventListener('click', () => {
      if (S.ait && AI) { cellAI(ci, r); return; }
      tip('Type a topic in the ✨ box at the top of the questions — then ✨ writes any square.');
      if (AI && AI.open) AI.open();
    });
    const row = rowOf(ci, r);
    if (row && !row.dataset.ccmirror) {   /* the right panel stays the overview: typing there follows in the opened card */
      row.dataset.ccmirror = '1';
      const rq = row.querySelector('.lq'), ra = row.querySelector('.la');
      if (rq) rq.addEventListener('input', () => { if (CC && CC.ci === ci && CC.r === r) { CC.q.value = tile(ci, r).q; fit(CC.q); } });
      if (ra) ra.addEventListener('input', () => { if (CC && CC.ci === ci && CC.r === r) CC.a.value = tile(ci, r).a; });
    }
    document.body.append(node);
    CC = {ci, r, node, q, a};
    selTile(ci, r); revealRow(ci, r); const orow = rowOf(ci, r); if (orow) orow.classList.add('ccrow');
    placeCell();
    requestAnimationFrame(() => { placeCell(); q.focus({preventScroll: true}); const n = q.value.length; try { q.setSelectionRange(n, n); } catch (e) {} });
  }
  function cellClick(ci, r) { if (!live) openCell(ci, r); }
  addEventListener('resize', placeCell);
  addEventListener('scroll', () => { if (CC) placeCell(); }, true);
  $('colSheet').addEventListener('scroll', () => { if (CC) placeCell(); }, {passive: true});
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && CC) { e.preventDefault(); closeCell(); } }, true);
//@@ fsw
  /* the board format: light marker board or dark chalkboard, under the wall, remembered for every game on the site */
  document.querySelectorAll('.fsw button').forEach(b => b.addEventListener('click', () => { FMT = b.dataset.f; try { localStorage.setItem(FKEY, FMT); } catch (e) {} costume(); if (VIEW === 'file') drawPages(); }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toHow = () => $('how').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
  $('howBtn').addEventListener('click', toHow); $('howLink').addEventListener('click', toHow);
  $('pTitle').addEventListener('click', () => { if (live) return; touch(); const t = $('titleIn'); t.focus(); t.select(); });   /* the name of the board is written in the column */
//@@ newdoc
  const newDoc = () => RECD ? RECD() : new window.jspdf.jsPDF({unit: 'pt', format: S.paper === 'a4' ? 'a4' : 'letter'});
//@@ tail
  /* ── ✨ a board on any topic: the site's ✨ block (ii-blok.js 1.6 — its look and its words), but the server writes a whole board:
     5 categories × 5 questions that grow harder, and a final (/api/board). The lines are marked ✨; pinned lines and your own stay ── */
  const AWAY = 'Writing on a topic is not working right now. Everything else works as always.';
  const TRY = {'K-2': ['animals', 'shapes', 'seasons', 'our five senses', 'community helpers', 'counting money'],
    '3-5': ['the solar system', 'fractions', 'animals', 'the water cycle', 'US states', 'Minecraft'],
    '6-8': ['ancient Egypt', 'cells', 'ratios', 'the American Revolution', 'ecosystems', 'Spanish verbs'],
    '9-12': ['World War II', 'chemistry basics', 'Shakespeare', 'geography', 'famous inventions', 'music']};
  const GNAME = {'K-2': 'grades K–2', '3-5': 'grades 3–5', '6-8': 'grades 6–8', '9-12': 'grades 9–12'};
  const aiGrade = () => isGen() ? ({k2: 'K-2', 35: '3-5', 68: '6-8'}[S.band] || '3-5') : ({kids: '3-5', teens: '6-8', adults: '9-12'}[S.who] || '6-8');
  async function post(path, body) {
    try {
      const r = await fetch(path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      const d = await r.json().catch(() => null);
      if (!d) return {ok: false, message: AWAY};
      if (!d.ok && !d.message) d.message = AWAY;
      return d;
    } catch (e) { return {ok: false, message: AWAY}; }
  }
  async function aiTile(category, r, avoid) {
    const d = await post('/api/tile', {topic: S.ait, grade: aiGrade(), category: String(category || S.ait).slice(0, 40), level: Math.round(1 + r * 4 / Math.max(1, S.nr - 1)), avoid});
    return d.ok && d.q ? {ok: true, q: String(d.q), a: String(d.a || '')} : {ok: false, message: d.message};
  }
  const freeAI = t => !t.p && (!!S.sample || !!t.g || !!t.ai || (!t.q.trim() && !t.a.trim()));
  const finFree = () => !S.fin.p && (!!S.sample || !!S.fin.g || !!S.fin.ai || !hasFin());
  const aiN = () => S.cats.slice(0, Math.min(S.nc, 5)).reduce((a, c) => a + c.tiles.slice(0, S.nr).filter(freeAI).length, 0);
  const pick = (tiles, r) => tiles[Math.min(tiles.length - 1, Math.round(r * (tiles.length - 1) / Math.max(1, S.nr - 1)))];
  function putBoard(d, topic) {   /* the board the server wrote → the free squares, column by column; the final if it is free; the name if it was not the teacher's */
    closeCell();
    const u = snap(), wasReady = !!S.sample, titleFree = wasReady || !String(S.title || '').trim() || S.title === 'Review game' || S.title === S.ati || Object.values(SAMPLES).some(x => x && x.title === S.title);
    const cats = (d.cats || []).filter(c => c && c.name && Array.isArray(c.tiles) && c.tiles.length);
    let n = 0;
    S.cats.slice(0, Math.min(S.nc, 5)).forEach((c, ci) => {
      const w = cats[ci]; if (!w) return;
      const all = c.tiles.slice(0, S.nr).every(freeAI);
      if (all) { S.cats[ci] = {name: String(w.name), ai: 1, tiles: c.tiles.map((t, r) => r < S.nr ? {q: String(pick(w.tiles, r).q || ''), a: String(pick(w.tiles, r).a || ''), ai: 1} : t)}; n += S.nr; return; }
      c.tiles.slice(0, S.nr).forEach((t, r) => { if (!freeAI(t)) return; const x = pick(w.tiles, r); t.q = String(x.q || ''); t.a = String(x.a || ''); t.ai = 1; delete t.g; n++; });
      if ((c.kind && c.auto) || wasReady || !String(c.name || '').trim()) { c.name = String(w.name); delete c.kind; c.auto = 0; }   /* a name the rule or the ready board gave goes with its questions; the teacher's name stays */
    });
    if (d.fin && d.fin.q && finFree()) S.fin = {cat: String(d.fin.cat || ''), q: String(d.fin.q), a: String(d.fin.a || ''), ai: 1};
    if (titleFree) { S.title = String(d.title || topic).slice(0, 60); S.ati = S.title; }
    S.sample = ''; S.ait = topic; S.used = {}; S.log = []; S.turn = 0; S.finDone = false; S.teams.forEach(t => { t.score = 0; });
    if (open) closeQ(); if (fin) { fin = null; $('qv').hidden = true; }
    $('tipL').hidden = true; buildList(); afterChange();
    return {n, undo: () => { Object.assign(S, clone(u)); S.used = {}; S.log = []; S.turn = 0; S.finDone = false; S.teams.forEach(t => { t.score = 0; }); shapeFix(); buildList(); afterChange(); }};
  }
  let AI = null;
  function mountAI() {
    const box = el('form', 'fcai compact'); box.noValidate = true; box.setAttribute('aria-label', 'Write the board on any topic');
    const row = el('div', 'fcai-f'), wrap = el('label', 'fcai-in'), inp = el('input'), go = el('button', 'fcai-go');
    inp.type = 'text'; inp.maxLength = 60; inp.autocomplete = 'off'; inp.id = 'aiTopic';
    inp.placeholder = 'Any topic — our unit, a book…'; inp.setAttribute('aria-label', 'Any topic'); inp.title = 'Any topic: your unit, a book, a holiday, the class’s favorite game…';
    wrap.append(el('i', '', '✨'), inp); go.type = 'submit'; row.append(wrap, go);
    const chips = el('div', 'fcai-t'), msg = el('p', 'fcai-m'), undo = el('button', 'fcai-u', '↶ Bring back the old questions');
    msg.setAttribute('aria-live', 'polite'); undo.type = 'button'; undo.hidden = true;
    box.append(row, chips, msg, undo); $('aiHost').append(box);
    let busy = false, last = '', undoFn = null, tick = 0, shown = '';
    const keyNow = () => inp.value.trim().toLowerCase() + '|' + aiGrade();
    const say = (t, bad) => { msg.textContent = t || ''; msg.className = 'fcai-m' + (bad ? ' bad' : ''); };
    function label() {
      if (busy) return;
      const k = aiN(), done = last === keyNow();
      go.classList.toggle('none', k === 0);
      go.classList.toggle('ready', k > 0 && !done && inp.value.trim().length >= 2);   /* bright only when a new topic waits */
      go.textContent = k === 0 ? '✨ Write' : (done ? '✨ Write another ' : '✨ Write ') + k + ' question' + (k === 1 ? '' : 's');
      go.title = k === 0 ? 'Every square is pinned or yours. Unpin a line or press Start fresh to write new ones'
        : 'Writes ' + (k === 1 ? 'one question' : k + ' questions in ' + Math.min(S.nc, 5) + ' categories, easy to hard,') + (finFree() ? ' and a final' : '') + ' on your topic for ' + GNAME[aiGrade()] + ' (change it on top of the board). Pinned lines and yours stay.';
      const list = TRY[aiGrade()] || [], kk = list.join('|');
      if (kk !== shown) {
        shown = kk; chips.textContent = ''; if (list.length) chips.append(el('span', '', 'Try:'));
        list.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => { inp.value = t; label(); if (msg.classList.contains('bad')) say(''); go.focus(); }); chips.append(b); });
      }
      const now = inp.value.trim().toLowerCase();
      chips.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', String(b.textContent.toLowerCase() === now)); b.disabled = busy; });
    }
    async function write(e) {
      if (e) e.preventDefault();
      if (busy) return;
      const topic = inp.value.replace(/\s+/g, ' ').trim(), k = aiN();
      if (topic.length < 2) { say('Type a topic first — for example: ' + (TRY[aiGrade()] || ['animals'])[0] + '.', true); inp.focus(); return; }
      if (k === 0) { say('Every square is pinned or yours. Unpin a line or press Start fresh to write new ones.', true); return; }
      const again = last === keyNow() || topic.toLowerCase() === String(S.ait || '').toLowerCase();
      busy = true; inp.disabled = true; go.disabled = true; go.classList.remove('ready'); chips.querySelectorAll('button').forEach(b => { b.disabled = true; });
      let s = 0; go.textContent = 'Writing… 0 s'; drawDice();
      say('Writing your board — about half a minute. The old questions stay until the new ones come.');
      tick = setInterval(() => { s += 1; go.textContent = 'Writing… ' + s + ' s'; }, 1000);
      const d = await post('/api/board', {topic, grade: aiGrade(), again});
      clearInterval(tick); busy = false; inp.disabled = false; go.disabled = false;
      if (!d.ok || !Array.isArray(d.cats) || !d.cats.length) { label(); say(d.message || AWAY, true); return; }
      const r = putBoard(d, topic);
      last = keyNow(); label();
      undoFn = r.undo; undo.hidden = false;
      say(r.n + ' question' + (r.n === 1 ? '' : 's') + (S.fin.ai ? ' and a final' : '') + ' about “' + topic + '” — yours now. Check the facts before class.');
      box.classList.remove('open');   /* the lines are written — the block steps back, the list is what to look at */
    }
    box.addEventListener('submit', write);
    inp.addEventListener('input', () => { label(); if (msg.classList.contains('bad')) say(''); });
    undo.addEventListener('click', () => { if (undoFn) undoFn(); undoFn = null; undo.hidden = true; last = ''; label(); say('The old questions are back.'); });
    box.addEventListener('pointerdown', () => box.classList.add('open'), true);   /* the Safari trap: open on the touch itself, fold on a touch outside */
    box.addEventListener('focusin', () => box.classList.add('open'));
    document.addEventListener('pointerdown', e => { if (!busy && !box.contains(e.target)) box.classList.remove('open'); }, true);
    AI = {refresh: label, write: t => { if (busy) return; inp.value = String(t || '').slice(0, 60); box.classList.add('open'); write(); }, open: () => { box.classList.add('open'); inp.focus({preventScroll: true}); }, busy: () => busy};
    label();
  }

  /* ── the file: the slides or the pages on the wall, what to download and the paper in the column (bingo v5.0) ──
     the previews are drawn from the same code that makes the file: a recorder stands in for PowerPoint and for the PDF maker */
  let RECP = null, RECD = null, PGI = 1, pagesShown = 1, doneSig = {}, prevSig = '', prevDoc = null, drawN = 0;
  const fsig = () => JSON.stringify([S.fmt, S.paper, S.title, S.nc, S.nr, S.pts, S.who, FMT, occ(), S.teams.map(t => t.name), S.cats.slice(0, S.nc).map(c => [c.name, c.tiles.slice(0, S.nr).map(t => [t.q, t.a])]), [S.fin.cat, S.fin.q, S.fin.a]]);
  function recPptx() {
    const slides = [];
    return {slides, addSlide() { const s = {background: null, items: [], addText(text, o) { s.items.push(Object.assign({text: String(text)}, o)); return s; }}; slides.push(s); return s; }};
  }
  function recPdf() {
    const real = window.jspdf ? new window.jspdf.jsPDF({unit: 'pt', format: S.paper === 'a4' ? 'a4' : 'letter'}) : null;
    const W = S.paper === 'a4' ? 595.28 : 612, H = S.paper === 'a4' ? 841.89 : 792, pages = [[]], st = {style: 'normal', size: 16, tc: [0, 0, 0], dc: [0, 0, 0], lw: 1};
    const put = o => { pages[pages.length - 1].push(Object.assign(o, {s: Object.assign({}, st)})); return d; };
    const rgb = (r, g, b) => [r, g == null ? r : g, b == null ? r : b];
    const d = {internal: {pageSize: {getWidth: () => W, getHeight: () => H}},
      setFont(f, s) { st.style = s || 'normal'; if (real) real.setFont(f, s); return d; }, setFontSize(n) { st.size = n; if (real) real.setFontSize(n); return d; },
      setTextColor(r, g, b) { st.tc = rgb(r, g, b); return d; }, setDrawColor(r, g, b) { st.dc = rgb(r, g, b); return d; }, setLineWidth(w) { st.lw = w; return d; },
      text: (t, x, y) => put({k: 't', t: Array.isArray(t) ? t : [String(t)], x, y}), line: (x1, y1, x2, y2) => put({k: 'l', x1, y1, x2, y2}), rect: (x, y, w, h) => put({k: 'r', x, y, w, h}),
      addPage() { pages.push([]); return d; }, splitTextToSize: (t, w) => real ? real.splitTextToSize(t, w) : [String(t)], output: () => ({pages, W, H})};
    return d;
  }
  async function getDoc() {
    const sg = fsig(); if (prevDoc && prevSig === sg) return prevDoc;
    let d;
    if (S.fmt === 'pptx') { RECP = recPptx(); try { const p = await buildPptx(); d = {w: 10, h: 5.625, n: p.slides.length, draw: (x, i, k) => drawSlide(x, p.slides[i], k)}; } finally { RECP = null; } }
    else { RECD = recPdf; try { const o = S.fmt === 'key' ? buildKey() : buildBlank(); d = {w: o.W, h: o.H, n: o.pages.length, draw: (x, i, k) => drawPdfPage(x, o.pages[i], k, o.W, o.H)}; } finally { RECD = null; } }
    prevSig = sg; prevDoc = d; return d;
  }
  const FF = {Verdana: 'Verdana, sans-serif', Georgia: 'Georgia, serif', Arial: 'Arial, Helvetica, sans-serif'};
  function wrapText(x, text, w) {
    const out = [];
    String(text).split('\n').forEach(par => { let line = ''; par.split(/\s+/).forEach(word => { const t = line ? line + ' ' + word : word; if (line && x.measureText(t).width > w) { out.push(line); line = word; } else line = t; }); out.push(line); });
    return out;
  }
  function drawSlide(x, s, k) {
    const ink = PAL().ink;
    x.fillStyle = '#' + ((s.background && s.background.color) || 'FFFFFF'); x.fillRect(0, 0, 10 * k, 5.625 * k);
    s.items.forEach(o => {
      const X = o.x * k, Y = o.y * k, W = o.w * k, H = o.h * k, pad = .08 * k;
      if (o.fill) { x.fillStyle = '#' + o.fill.color; x.fillRect(X, Y, W, H); }
      if (o.line) { x.strokeStyle = '#' + o.line.color; x.lineWidth = Math.max(1, (o.line.width || 1) / 72 * k); x.strokeRect(X, Y, W, H); }
      const fs = (o.fontSize || 18) / 72 * k, lh = fs * 1.2;
      x.font = (o.bold ? '700 ' : '400 ') + fs + 'px ' + (FF[o.fontFace] || FF.Arial); x.fillStyle = '#' + (o.color || ink);
      const lines = wrapText(x, o.text, W - 2 * pad), th = lines.length * lh;
      const y0 = o.valign === 'middle' ? Y + (H - th) / 2 : o.valign === 'bottom' ? Y + H - th - pad : Y + pad;
      x.textBaseline = 'middle'; x.textAlign = o.align === 'center' ? 'center' : o.align === 'right' ? 'right' : 'left';
      const tx = o.align === 'center' ? X + W / 2 : o.align === 'right' ? X + W - pad : X + pad;
      lines.forEach((l, i) => x.fillText(l, tx, y0 + i * lh + lh / 2));
    });
  }
  function drawPdfPage(x, items, k, W, H) {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W * k, H * k); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const rgb = c => 'rgb(' + c.join(',') + ')';
    items.forEach(o => {
      const s = o.s;
      if (o.k === 't') { x.fillStyle = rgb(s.tc); x.font = (s.style === 'bold' ? '700 ' : '400 ') + s.size * k + 'px Helvetica, Arial, sans-serif'; o.t.forEach((l, i) => x.fillText(l, o.x * k, (o.y + i * s.size * 1.15) * k)); return; }
      x.strokeStyle = rgb(s.dc); x.lineWidth = Math.max(.5, s.lw * k);
      if (o.k === 'l') { x.beginPath(); x.moveTo(o.x1 * k, o.y1 * k); x.lineTo(o.x2 * k, o.y2 * k); x.stroke(); } else x.strokeRect(o.x * k, o.y * k, o.w * k, o.h * k);
    });
  }
  function pagesCaption(n, total) {
    const u = S.fmt === 'pptx' ? ['Slide', 'Slides'] : ['Page', 'Pages'];
    return (n > 1 ? u[1] + ' ' + (PGI + 1) + '–' + (PGI + n) : u[0] + ' ' + (PGI + 1)) + ' of ' + total;
  }
  async function drawPages() {
    if (VIEW !== 'file') return;
    const my = ++drawN; let d;
    try { d = await getDoc(); } catch (e) { $('pages').textContent = ''; $('pgCap').textContent = 'The preview could not be drawn — the file can still be downloaded.'; return; }
    if (my !== drawN || VIEW !== 'file') return;
    const box = $('pages'), total = d.n, g = 16, aw = box.clientWidth, ah = box.clientHeight; if (!aw) return;
    let sc, n = 1;
    if (!phone() && ah > 120) { sc = ah / d.h; n = Math.floor((aw + g) / (d.w * sc + g)); if (n < 1) { sc = aw / d.w; n = 1; } } else sc = Math.min(aw, 520) / d.w;
    n = Math.max(1, Math.min(n, total, phone() ? 1 : 2));
    PGI = Math.max(0, Math.min(PGI, total - n)); pagesShown = n;
    $('pgPrev').disabled = PGI === 0; $('pgNext').disabled = PGI + n >= total;
    const w = Math.floor(d.w * sc), h = Math.floor(d.h * sc), dpr = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
    box.textContent = '';
    for (let q = 0; q < n; q++) {
      const pg = el('div', 'pg'), cv = el('canvas'); pg.style.width = w + 'px'; pg.style.height = h + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
      const x = cv.getContext('2d'); x.scale(dpr, dpr); d.draw(x, PGI + q, w / d.w);
      pg.title = S.fmt === 'pptx' ? 'The slide as PowerPoint shows it' : 'The file as it will print'; pg.append(cv); box.append(pg);
    }
    $('pgCap').textContent = pagesCaption(n, total);
  }
  const pageBy = dd => { PGI += dd * pagesShown; drawPages(); };
  $('pgPrev').addEventListener('click', () => pageBy(-1)); $('pgNext').addEventListener('click', () => pageBy(1));
  const FI = {pptx: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4M7 8h4M7 11h6"/>',
    key: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12.5l1.6 1.6 3.4-3.4M10 18h5"/>',
    blank: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>'};
  const FWHAT = {pptx: 'the PowerPoint game', key: 'the answer key', blank: 'the blank sheet'};
  const FNOTE = {pptx: 'Each square opens its question, then the answer, then the board again. Opens in PowerPoint and Google Slides',
    key: 'For you, not the class: every question with its answer, by category', blank: 'An empty board on paper, to plan the questions with a pencil'};
  function fileLine() {
    const d = doneSig[S.fmt], done = !!d && d === fsig();   /* each format remembers its own download: another format is not «changed» */
    return done ? '✓ Downloaded. Now split the class into ' + S.teamsN + ' teams and play — on the projector or from the slides.' : d ? 'The board changed — download it again.' : FNOTE[S.fmt] + '.';
  }
  function drawFile() {
    const box = $('colFile'); box.textContent = '';
    const head = el('div', 'fhead'), back = el('button', '', '← Back to the board'); back.type = 'button'; back.addEventListener('click', () => setView('board'));
    head.append(el('b', '', 'The file'), back); box.append(head, el('p', 'flbl', 'What to download'));
    const opts = el('div', 'fopts');
    FORMATS.forEach(([id, title, sub]) => {
      const b = el('button', 'fopt'); b.type = 'button'; b.setAttribute('aria-pressed', String(id === S.fmt));
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + FI[id] + '</svg>'; b.append(el('b', '', title), el('small', '', sub));
      b.addEventListener('click', () => { if (S.fmt !== id) PGI = id === 'pptx' ? 1 : 0; S.fmt = id; save(); drawFile(); drawPages(); renderPath(); const on = box.querySelector('.fopt[aria-pressed="true"]'); if (on) on.focus({preventScroll: true}); });
      opts.append(b);
    });
    box.append(opts);
    if (S.fmt !== 'pptx') {
      const sg = segBox('Paper');
      [['letter', 'US Letter', 'US Letter — the paper of the US and Canada'], ['a4', 'A4', 'A4 — the paper of most other countries']].forEach(([p, name, tp]) => {
        const b = el('button', '', name); b.type = 'button'; b.title = tp; b.setAttribute('aria-pressed', String(S.paper === p));
        b.addEventListener('click', () => { S.paper = p; S.paperSet = true; save(); drawFile(); drawPages(); renderPath(); }); sg.append(b);
      });
      box.append(el('p', 'flbl', 'Paper'), sg);
    }
    const N = S.nc * S.nr, nS = 2 + 2 * N + (hasFin() ? 3 : 0);
    box.append(el('p', 'fnote', S.fmt === 'pptx' ? nS + ' slides: the title, the board, a question and its answer for every square' + (hasFin() ? ', the final round' : '') + '. ' + FNOTE.pptx + '.' : FNOTE[S.fmt] + '.'));
  }

  /* ── the foot: the one bright button is the next step; Download shows the file on the wall first ── */
  const DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>';
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>';
  function drawFoot() {
    const go = $('goBtn'), dlb = $('dlBtn'), n = filled(), left = playable().filter(([ci, r]) => tile(ci, r).q.trim()).length, started = S.log.length > 0;
    drawDice();
    $('teamLbl').textContent = S.teamsN + ' teams' + (S.secs ? ' · ' + S.secs + ' s' : '') + (S.half ? ' · ½' : '');
    if (VIEW === 'cover') { go.className = 'go'; go.disabled = false; go.textContent = 'Make the board →'; go.title = 'Go to the board: the questions on the right, then the game'; return; }
    if (VIEW === 'board') {
      go.className = 'go'; go.disabled = !n; go.innerHTML = PLAY + '<span>' + (started && left && !S.finDone ? 'Go on playing' : 'Play on the projector') + '</span>';
      go.title = n ? 'The board on the whole screen for the class; your buttons hide until the mouse moves (Esc — back)' : 'Write a question first — then the board goes on the projector';
      dlb.className = 'sbtn'; dlb.disabled = false; dlb.innerHTML = DL + '<span>Download…</span>';
      dlb.title = 'See the file first on the board — the PowerPoint slides, the answer key or a blank sheet — then download'; return;
    }
    const f = FORMATS.find(x => x[0] === S.fmt) || FORMATS[0], done = !!doneSig[S.fmt] && doneSig[S.fmt] === fsig();
    go.className = 'go' + (done ? ' plain' : ''); go.disabled = false; go.innerHTML = DL + '<span>Download ' + FWHAT[f[0]] + '</span>';
    go.title = 'Download ' + f[1] + (S.fmt !== 'pptx' ? ', on ' + (S.paper === 'a4' ? 'A4' : 'US Letter') + ' paper' : '');
    dlb.className = 'sbtn' + (done ? ' lit' : ''); dlb.disabled = !n; dlb.innerHTML = PLAY + '<span>Play on the projector</span>';
    dlb.title = 'The board on the whole screen for the class (Esc — back)';
  }
  $('goBtn').addEventListener('click', async () => {
    if (VIEW === 'cover') { setView('board'); return; }
    if (VIEW === 'board') { openProj(); return; }
    const go = $('goBtn'); go.disabled = true; go.classList.add('busy');
    try { await download(); } finally { go.disabled = false; go.classList.remove('busy'); }
    if ($('dlMsg').classList.contains('ok')) { doneSig[S.fmt] = fsig(); renderPath(); }
  });
  $('dlBtn').addEventListener('click', () => { if (VIEW === 'file') openProj(); else setView('file'); });
  $('howBtn2').addEventListener('click', () => setView('cover'));
  $('howp').addEventListener('click', () => setView('board'));

  /* ── the three states ── */
  function setView(v) {
    VIEW = v; closePanels(); closeCell(); $('dlMsg').textContent = ''; $('dlMsg').className = 'msg';
    if (v === 'cover') hpShow(HP_SCH.quiz(), ['Pick a category and points', 'Every team writes its answer', 'The points add up']); else hpStop();
    $('colSheet').hidden = v === 'file'; $('colFile').hidden = v !== 'file'; $('col').setAttribute('aria-label', v === 'file' ? 'The file' : 'The questions');
    if (v === 'file') { if (S.fmt === 'pptx' && !prevDoc) PGI = 1; drawFile(); }
    costume(); renderPath();
    if (v === 'file') requestAnimationFrame(drawPages);
    if (v === 'board') requestAnimationFrame(() => { renderGrid(); fitQuestion(); fitAll(); });
  }
  const touch = () => { if (VIEW !== 'board') setView('board'); };   /* a setting touched — the board */
  $('col').addEventListener('pointerdown', e => { if (VIEW === 'cover' && e.isTrusted) setView('board'); }, true);
  $('col').addEventListener('focusin', () => { if (VIEW === 'cover') setView('board'); });

  /* ── keys off the projector: Space — the dice; ← → — the pages of the file; Esc — one step back (the projector keeps its own keys) ── */
  document.addEventListener('keydown', e => {
    if (live || open || fin) return;
    if (e.key === 'Escape') { if (PAN) { e.preventDefault(); const b = PANELS[PAN][1]; closePanels(); $(b).focus({preventScroll: true}); } else if (VIEW === 'file') { e.preventDefault(); setView('board'); } return; }
    const a = document.activeElement || document.body;
    if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable) return;
    if (e.code === 'Space' && a.tagName !== 'BUTTON' && VIEW !== 'file' && !PAN) { e.preventDefault(); touch(); roll(); return; }
    if (a.closest && a.closest('.seg, .wpanel, .fopts')) return;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    if (VIEW === 'file' && !$(d > 0 ? 'pgNext' : 'pgPrev').disabled) { e.preventDefault(); pageBy(d); }
  });
  if (window.ResizeObserver) { let rq = 0, lastS = ''; new ResizeObserver(() => { clearTimeout(rq); rq = setTimeout(() => { const s = $('stage'), k = s.clientWidth + ' ' + s.clientHeight; if (k !== lastS) { lastS = k; place(); if (VIEW === 'file') drawPages(); } }, 40); }).observe($('stage')); }

  /* ── start ── */
  mountAI(); buildList(); render(); setView(VIEW); if (!hold) $('savedMark').textContent = 'Saved in this browser';
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { renderGrid(); fitQuestion(); fitAll(); if (VIEW === 'file') drawPages(); });
