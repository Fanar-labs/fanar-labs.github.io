  /* ══ v4.16 (01.12, the author over the live 1.39: «Я с нуля учитель физкультуры… хочу составить борд на physical culture. Что мне
       делать?… чтобы он прошёл бесшовно»): the line above the board names its fields — Topic and Focus; ✨ Write the board is the orange
       pill; the chips are ready sets; a topic with no ready set: 🎲 throws nothing foreign — it says so and points at ✨; a square, a column
       and the final: «About what?» + ✨ Write; Empty board is a button and asks first; 📌 keeps the square's 🎲 in sight; the server's
       reason picks the words: «stepped away» only for a limit ══ */

  /* ── what the server said: a limit — «stepped away» (its own words, with the minutes); no answer at all — «try again» ── */
  const DIDNT = '✨ did not answer this time — try again in a minute. 🎲 and everything else work as always.';
  const post415 = post;
  post = async function (path, body) {
    const d = await post415(path, body);   /* called before the first await: the words of withAsk still go with it */
    if (d && !d.ok && !d.reason && d.message === AWAY) d.message = DIDNT;
    return d;
  };

  /* ── the line above the board: Topic · Focus · ✨ Write the board · 🎲; under it — the ready sets ── */
  {
    const tl = $('topicIn').closest('label'), n = $('topicNote'), nl = n && n.closest('label');
    tl.prepend(el('span', 'tfl', 'Topic'));
    $('topicIn').placeholder = 'PE, fractions, Halloween…';
    $('topicIn').setAttribute('aria-label', 'Topic — ✨ writes the board on it; the class sees it as the name of the game');
    $('topicIn').title = 'The topic of the board: ✨ writes on it, and the class sees it as the name of the game';
    if (nl) {
      nl.prepend(el('span', 'tfl', 'Focus'));
      n.placeholder = 'only Africa · easy words';
      n.setAttribute('aria-label', 'Focus — what ✨ keeps to on the whole board (optional)');
      n.title = 'Optional: what ✨ keeps to on the whole board — a part of the topic, easy or hard words, what to leave out';
    }
  }
  const TLAB = el('span', 'tlab', 'Ready sets');   /* inside the chips' row: drawTbar draws the chips anew, the word comes back first */
  const typedTopic = () => S.tsrc ? '' : plainTitle();
  /* a typed topic that names a subject with ready sets: English, science, history… */
  const setOfTyped = t => { const W = words(t); return W.length ? TOPICS.find(x => x.id !== 'mixed' && W.some(w => low(x.name).startsWith(w))) || null : null; };
  /* the ready categories whose own name has a word of the topic («Space» for «space», not a question that mentions it) */
  function namedCats(t) {
    const W = words(t); if (!W.length) return [];
    let all = []; SETS.forEach(x => { all = all.concat(entries(x)); });
    return shuf(all.filter(e => low(e.c.name).split(/[^a-z0-9]+/).some(nm => W.some(w => nm.startsWith(w)))));
  }
  const nameHit = (name, t) => { const W = words(t); return !!name && low(name).split(/[^a-z0-9]+/).some(nm => W.some(w => nm.startsWith(w))); };
  function want(t, what) {
    if (NOAI) { tip('No ready ' + what + ' on “' + t + '” yet — click a square to write one, or 📋 Your questions to paste a list'); return; }
    tip('No ready ' + what + ' on “' + t + '” yet — ✨ Write the board writes them'); $('topicAI').classList.add('want');
  }
  const drawTbar415 = drawTbar;
  drawTbar = function () {
    drawTbar415();
    const b = $('topicAI'); b.textContent = BBUSY ? '✨ Writing…' : '✨ Write the board'; b.setAttribute('aria-label', b.title);
    [...$('tchips').querySelectorAll('.tch')].forEach(x => { x.title = 'Ready set · ' + x.title; });
    $('tchips').prepend(TLAB);
    const t = typedTopic();
    if (t && S.tsrc !== 'math') $('topicDie').title = setOfTyped(t) ? 'Ready ' + setOfTyped(t).name + ' questions for ' + clsName() + ' — 📌 lines stay' : 'Ready questions on “' + t + '”, if there are any — 📌 lines stay';
  };
  /* typing a topic makes it the teacher's own: the chip lets go; the hint on ✨ goes */
  $('topicIn').addEventListener('input', () => { $('topicAI').classList.remove('want'); if (S.tsrc) { S.tsrc = ''; save(); drawTbar(); } });
  $('topicAI').addEventListener('click', () => $('topicAI').classList.remove('want'));

  /* ── 🎲 on a typed topic: its subject's ready set, or the ready categories named like it, or a word that ✨ writes them ── */
  const boardDice415 = boardDice;
  boardDice = function (b) {
    const t = typedTopic(); if (!t) { boardDice415(b); return; }
    spin(b); if (POP) popClose();
    const T = setOfTyped(t);
    if (T) { const u = snap(); applyTopic(T.id, true); S.title = t; buildList(); afterChange(); tip('🎲 ' + T.ic + ' ' + T.name + ' · ' + clsName() + ' — ready questions for “' + t + '”', u); return; }
    const N = namedCats(t), have = onBoard(-1);
    const fresh = N.filter(e => !have.has(low(e.c.name)));
    if (!N.length) { want(t, 'questions'); return; }
    if (!fresh.length) { tip('Every ready category on “' + t + '” is on the board — ' + (NOAI ? 'click a square to write more' : '✨ Write the board writes new ones')); return; }
    const u = snap(); let n = 0;
    for (let ci = 0; ci < S.nc && fresh.length; ci++) {
      const c = cat(ci);
      if (nameHit(c.name, t) || c.tiles.slice(0, S.nr).every(x => x.p)) continue;
      putCat(ci, fresh.shift()); n++;
    }
    if (!n) { tip('Every column is on “' + t + '” already'); return; }
    mine(); buildList(); afterChange();
    tip('🎲 ' + n + ' ready categor' + (n === 1 ? 'y' : 'ies') + ' on “' + t + '”' + (NOAI ? '' : ' · ✨ Write the board writes the whole board'), u);
    if (!NOAI && n < S.nc) $('topicAI').classList.add('want');
  };
  /* 🎲 under a column on a typed topic: from the topic only */
  const colDice415 = colDice;
  colDice = function (ci, b) {
    const t = typedTopic(), T = t && setOfTyped(t);
    if (!t || (T && T.id === 'math')) { colDice415(ci, b); return; }
    spin(b); if (POP) popClose();
    const have = onBoard(ci), P = (T ? shuf(entries(T.id)) : namedCats(t)).filter(e => !have.has(low(e.c.name)) && low(e.c.name) !== low(cat(ci).name));
    if (!P.length) { tip('No other ready category on “' + t + '”' + (NOAI ? ' — click a square to write one' : ' — ✨ over this column writes one')); return; }
    if (cat(ci).tiles.slice(0, S.nr).every(x => x.p)) return;
    const u = snap(); putCat(ci, P[0]); mine(); buildList(); afterChange(); tip('🎲 ' + cat(ci).name, u);
  };

  /* ── «About what?» + ✨ Write: a square, a column, the final (one field, no «+») ── */
  askRow = function (ci, r) {
    const fr = ci < 0, c = fr ? null : cat(ci), own = fr ? S.fin : r >= 0 ? tile(ci, r) : c;
    const box = el('div', 'ask'), lab = el('label', 'askl', 'About what?'), inp = el('input', 'askin');
    const b = el('button', 'askb', !fr && r < 0 ? '✨ Write the column' : '✨ Write');
    inp.type = 'text'; inp.maxLength = 40; inp.autocomplete = 'off'; inp.value = String(own.note || '');
    inp.id = 'ask' + (fr ? 'F' : ci + '_' + r); lab.htmlFor = inp.id;
    inp.placeholder = fr ? 'e.g. the Olympics' : r < 0 ? 'e.g. team sports' : 'e.g. the heart';
    inp.setAttribute('aria-label', 'About what — ' + (fr ? 'the final question' : r < 0 ? 'this column' : 'this question') + ' (optional)');
    inp.addEventListener('input', () => { if (inp.value.trim()) own.note = inp.value; else delete own.note; save(); });
    const name = fr ? String(S.fin.cat || '').trim() : String(c.name || '').trim(), base = name || aiTopic() || plainTitle();
    b.type = 'button';
    b.dataset.t = fr ? 'Write the final question for me' + (base ? ' — on “' + base + '”' : '') + '; the words above, if any, say what it is about'
      : r >= 0 ? 'Write this ' + val(r) + ' question for me' + (base ? ' — on “' + base + '”' : '') + '; the words above, if any, say what it is about'
      : 'Write this whole column for me: ' + S.nr + ' questions, easy to hard' + (base ? ' — on “' + base + '”' : '') + '. 📌 lines stay';
    b.title = b.dataset.t;
    if (!fr && COLBUSY.has(ci)) { b.disabled = true; b.classList.add('busy'); }
    const go = () => {
      if (b.disabled) return; touch();
      const a = inp.value.trim();
      if (fr) { finAI(b, a); return; }
      if (r >= 0) { tileAI2(ci, r, b, a); return; }
      if (!name && !aiTopic() && a) { withAsk('', () => colWrite(ci, a, true, false)); return; }
      colAI(ci);
    };
    b.addEventListener('click', go);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } });
    box.append(lab, inp, b); return box;
  };
  /* ✨ for one square: the category is its column — or, with no name on the column, what the teacher typed, or the board's topic */
  async function tileAI2(ci, r, b, about) {
    const t = tile(ci, r), own = String(cat(ci).name || '').trim(), name = own || about || aiTopic() || plainTitle();
    if (!name) { tip('Type what the question is about — then ✨ Write'); const f = b.parentNode.querySelector('.askin'); if (f) f.focus(); return; }
    b.disabled = true; b.classList.add('busy'); b.textContent = '✨ Writing…';
    const avoid = cat(ci).tiles.slice(0, S.nr).filter((x, j) => j !== r && x.q.trim()).map(x => x.q).concat(t.q ? [t.q] : []).slice(0, 6);
    const note = own ? (t.note || cat(ci).note) : (about ? '' : cat(ci).note);
    const d = await withAsk(note, () => post('/api/tile', {topic: S.ait || plainTitle() || name, grade: aiGrade(), category: name.slice(0, 40), level: Math.round(1 + r * 4 / Math.max(1, S.nr - 1)), avoid}));
    b.disabled = false; b.classList.remove('busy'); b.textContent = '✨ Write';
    if (!d.ok || !d.q) { tip(d.message || DIDNT); return; }
    t.q = String(d.q); t.a = String(d.a || ''); t.ai = 1; delete t.g; delete t.s; mine();
    const row = POP && POP.ci === ci && POP.r === r ? pop.querySelector('.qr') : null;
    if (row) { setRow(row, t); save(); renderGrid(); renderSrc(); renderPath(); savedFlash(); placePop(); }
    else { save(); renderGrid(); renderSrc(); }
  }
  /* ✨ for the final: one hard question on its category — or on what the teacher typed, or on the board's topic */
  async function finAI(b, about) {
    const own = String(S.fin.cat || '').trim(), name = own || about || aiTopic() || plainTitle();
    if (!name) { tip('Type what the final is about — then ✨ Write'); const f = b.parentNode.querySelector('.askin'); if (f) f.focus(); return; }
    b.disabled = true; b.classList.add('busy'); b.textContent = '✨ Writing…';
    const d = await withAsk(own ? about : '', () => post('/api/tile', {topic: S.ait || plainTitle() || name, grade: aiGrade(), category: name.slice(0, 40), level: 5, avoid: S.fin.q ? [S.fin.q] : []}));
    b.disabled = false; b.classList.remove('busy'); b.textContent = '✨ Write';
    if (!d.ok || !d.q) { tip(d.message || DIDNT); return; }
    const u = snap();
    S.fin.q = String(d.q); S.fin.a = String(d.a || ''); S.fin.ai = 1; delete S.fin.g; delete S.fin.s; if (!own) S.fin.cat = name.slice(0, 40); S.finOff = false;
    mine(); save(); renderGrid(); renderSrc(); finEdDraw(); tip('✨ ★ ' + S.fin.cat, u);
    if (POP && POP.ci < 0) popOpen(-1, 0);
  }
  /* 🎲 for the final: another ready final of the board's set (Math has its own new numbers) */
  function finSet() {
    const id = S.tsrc;
    if (id === 'math') return null;
    if (id === 'mixed') return 'mixed';
    if (id && TOPIC(id)) return id;
    const T = setOfTyped(typedTopic()); return T && T.id !== 'math' ? T.id : null;
  }
  function finDie(row) {
    const bt = row.querySelector('.bt'); if (!bt || bt.querySelector('.die')) return;
    const id = finSet(); if (!id) return;
    const d = el('button', 'die'); d.type = 'button'; d.innerHTML = DIE_S;
    d.title = 'Another ready final question'; d.setAttribute('aria-label', 'Final round: another ready question');
    d.addEventListener('click', () => {
      if (d.disabled) return; spin(d);
      const u = snap(), was = S.fin.q; newFin(id);
      if (S.fin.q === was) { tip('No other ready final here' + (NOAI ? '' : ' — ✨ Write writes one')); return; }
      S.finOff = false; mine(); save(); renderGrid(); renderSrc(); finEdDraw(); tip('🎲 ★ ' + (S.fin.cat || 'Final round'), u);
      popOpen(-1, 0);
    });
    const g = bt.querySelector('.gap'); if (g) g.replaceWith(d); else bt.append(d);
  }
  /* a pinned line keeps its 🎲 and ✨ in sight — greyed: unpin, and they work again */
  function pinSync() {
    if (!POP) return;
    const t = POP.ci < 0 ? S.fin : POP.r >= 0 ? tile(POP.ci, POP.r) : null; if (!t) return;
    pop.querySelectorAll('.qr .bt .die').forEach(d => { d.disabled = !!t.p; if (t.p) d.title = '📌 Pinned — unpin to change it'; });
    const a = pop.querySelector('.ask .askb'); if (!a || a.classList.contains('busy')) return;
    a.disabled = !!t.p; a.title = t.p ? '📌 Pinned — unpin to write it anew' : a.dataset.t;
  }
  const qbtns415 = qbtns;
  qbtns = function (ci, r, row) {
    qbtns415(ci, r, row);
    if (!POP || !pop.contains(row)) return;   /* the pin pressed in the open field: its buttons are drawn again — with their dice */
    if (ci >= 0) { sparkle(ci, r, row); row.querySelectorAll('.spk').forEach(x => x.remove()); } else finDie(row);
    pinSync();
  };
  const popOpen415 = popOpen;
  popOpen = function (ci, r) {
    popOpen415(ci, r);
    if (!POP) return;
    if (ci < 0 && !NOAI) { const row = pop.querySelector('.qr'); if (row) finDie(row); pop.append(askRow(-1, 0)); placePop(); }
    else if (ci < 0) { const row = pop.querySelector('.qr'); if (row) finDie(row); placePop(); }
    pinSync();
  };

  /* ── Empty board: a button, and it asks first; nothing of the old board stays behind (its sets, pins, words) ── */
  {
    const tc0 = $('tClear'), tc = tc0.cloneNode(true); tc0.replaceWith(tc);   /* the old click empties at once — this one asks */
    const box = el('div', 'empc'), p = el('p'), yes = el('button', 'yes', 'Empty'), no = el('button', 'no', 'Keep'), eb = el('div', 'eb');
    box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Empty the board?');
    p.append('Empty the board?', el('small', '', 'Every square, every category and the final. ↶ brings them back.'));
    yes.type = no.type = 'button'; eb.append(yes, no); box.append(p, eb); tc.parentNode.append(box);
    tc.title = 'Start from an empty board — it asks first'; tc.setAttribute('aria-haspopup', 'dialog'); tc.setAttribute('aria-expanded', 'false');
    const shut = () => { box.hidden = true; tc.setAttribute('aria-expanded', 'false'); };
    tc.addEventListener('click', () => {
      touch();
      if (!box.hidden) { shut(); return; }
      if (!filled() && !hasFin() && !plainTitle()) { tip('The board is empty already — type a topic above it, or click a square'); return; }
      box.hidden = false; tc.setAttribute('aria-expanded', 'true'); no.focus({preventScroll: true});
    });
    no.addEventListener('click', () => { shut(); tc.focus({preventScroll: true}); });
    yes.addEventListener('click', () => {
      shut(); $('clearBtn').click();
      S.cats.forEach(c => { delete c.bk; delete c.note; delete c.kind; delete c.auto; c.tiles.forEach(t => { delete t.s; delete t.p; delete t.note; delete t.g; delete t.ai; }); });
      S.fin = NOFIN(); S.tsrc = ''; S.note = ''; S.title = ''; S.ati = ''; if ($('topicNote')) $('topicNote').value = '';
      $('topicAI').classList.remove('want'); save(); buildList(); renderAll(); drawTbar();
      $('tipT').textContent = NOAI ? 'The board is empty — type a topic, or click a square to write a question' : 'The board is empty — type a topic and ✨ Write the board, or click a square to write your own';
      $('topicIn').focus({preventScroll: true});
    });
    addEventListener('pointerdown', e => { if (!box.hidden && !box.contains(e.target) && !tc.contains(e.target)) shut(); }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); shut(); tc.focus({preventScroll: true}); } }, true);
  }
  /* «About what?» belongs to the question it was typed for: a new board (a ready set, ✨ on the whole board) drops the words of the
     lines it changes; pinned lines keep theirs */
  const dropNotes = () => S.cats.forEach(c => { if (!c.tiles.slice(0, S.nr).some(t => t.p)) delete c.note; c.tiles.forEach(t => { if (!t.p) delete t.note; }); });
  const applyTopic415 = applyTopic;
  applyTopic = function (id, quiet, hol) { dropNotes(); if (!S.fin.p) delete S.fin.note; return applyTopic415(id, quiet, hol); };
  const putBoard415 = putBoard;
  putBoard = function (d, topic) { dropNotes(); if (!S.fin.p) delete S.fin.note; return putBoard415(d, topic); };
