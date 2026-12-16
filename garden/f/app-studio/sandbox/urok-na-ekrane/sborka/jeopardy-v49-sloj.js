  /* ══ v4.9 (30.11, the author's pass over v4.8): no column on the right — the board has a topic, each column its own;
       the questions are seen on the squares; what changed blinks; one Class switch for everything ══ */

  /* ── the class: one switch for the ready questions, the problems and ✨ ── */
  const CLS = [['k2', 'K–2', 'ages 5–8'], ['35', '3–5', 'ages 8–11'], ['68', '6–8', 'ages 11–14'], ['912', '9–12', 'ages 14–18'], ['ad', 'Adults', 'a party, a team, a training']];
  const CLS_WHO = {k2: 'kids', 35: 'kids', 68: 'teens', 912: 'teens', ad: 'adults'}, CLS_BAND = {k2: 'k2', 35: '35', 68: '68', 912: '68', ad: '68'};
  try { if (new URLSearchParams(location.search).get('grade') === '912') S.cls = '912'; } catch (e) {}
  if (!CLS.some(c => c[0] === S.cls)) S.cls = S.who === 'adults' ? 'ad' : S.who === 'kids' ? (S.band === 'k2' ? 'k2' : '35') : '68';
  const clsName = () => (CLS.find(c => c[0] === S.cls) || CLS[2])[1];

  /* ── the topics: what a teacher thinks in; where the questions come from is the page's business ── */
  const TOPICS = [
    {id: 'math', ic: '➗', name: 'Math', tip: 'Problems from a rule for your class: new numbers every time, the code works out every answer'},
    {id: 'english', ic: '🔤', name: 'English', tip: 'Spelling, words, grammar — ready questions you can check'},
    {id: 'science', ic: '🔬', name: 'Science', tip: 'Animals, weather, the body, matter — ready questions you can check'},
    {id: 'history', ic: '🏛', name: 'History', ai: 'history', tip: '✨ written for your class'},
    {id: 'geography', ic: '🌍', name: 'Geography', ai: 'geography', tip: '✨ written for your class'},
    {id: 'holidays', ic: '🎉', name: 'Holidays', tip: 'Winter holidays, Halloween, Thanksgiving, Valentine’s Day — ready questions'},
    {id: 'mixed', ic: '🧩', name: 'Mixed', tip: 'Every column from another subject: math, English, science, a holiday'},
    {id: 'party', ic: '🥳', name: 'Party', tip: 'General knowledge: food, words, places, books — for a party or a team'}];
  const TOPIC = id => TOPICS.find(x => x.id === id);
  const HOLS = ['winter', 'halloween', 'thanks', 'val'];
  SAMPLES.mix = {title: 'Mixed review', cats: [], fin: NOFIN()};
  function topicBoards(id) {
    if (id === 'english') return [S.who === 'kids' ? 'englishK' : 'englishT'];
    if (id === 'science') return [S.who === 'kids' ? 'kids' : 'teens'];
    if (id === 'party') return [S.who === 'kids' ? 'kids' : 'adults'];
    if (id === 'holidays') { const h = HOLB[S.when], i = Math.max(0, HOLS.indexOf(h || 'winter')); return HOLS.slice(i).concat(HOLS.slice(0, i)); }
    if (id === 'mixed') return [S.who === 'kids' ? 'englishK' : 'englishT', S.who === 'kids' ? 'kids' : 'teens', HOLB[S.when] || 'winter', S.who === 'kids' ? 'kids' : 'adults'];
    return [];
  }
  const rnd = L => L[Math.floor(Math.random() * L.length)];
  /* what ✨ writes on when a column has no name: the board's topic */
  function aiTopic() {
    if (S.tsrc === 'mixed') return 'general knowledge';
    if (S.tsrc === 'party') return 'party trivia';
    const T = TOPIC(S.tsrc); if (T && T.ai) return T.ai;
    return String(S.ait || S.title || '').trim() || (T ? T.name : '');
  }
  /* Mixed: a column from each subject — a math kind from the rule, then English, science, the holiday, general knowledge */
  function mixBoard() {
    const used = new Set(), cats = [];
    if (FM) { const k = rnd(FM.kinds(S.band)).id; cats.push({name: FM.title(k, S.band, dressOf()), kind: k, auto: 1, tiles: [{q: '', a: ''}, {q: '', a: ''}, {q: '', a: ''}, {q: '', a: ''}, {q: '', a: ''}]}); }
    topicBoards('mixed').forEach(k => {
      const free = SAMPLES[k].cats.filter(c => !used.has(c.name.toLowerCase())), c = rnd(free); if (!c) return;
      used.add(c.name.toLowerCase()); cats.push(clone(c));
    });
    S.cats = cats.slice(0, 6); S.nc = Math.min(5, S.cats.length); S.nr = 5; shapeFix();
    S.cats.forEach((c, ci) => { if (c.kind) c.tiles.forEach((t, r) => genTile(ci, r, t)); });
    S.fin = clone(SAMPLES[topicBoards('science')[0]].fin || NOFIN());
    S.sample = 'mix'; S.ait = ''; S.subj = ''; S.finDone = false; S.used = {}; S.log = []; S.turn = 0; S.teams.forEach(t => { t.score = 0; });
  }
  /* a topic picked: its board, the pinned lines stay, ↶ brings the old one back */
  function applyTopic(id, quiet, k) {
    const T = TOPIC(id); if (!T) return;
    if (T.ai) { boardAI(T.ai, T.name, id, false); return; }
    const u = filled() || hasFin() ? snap() : null, pins = pinned(), fp = S.fin.p ? clone(S.fin) : null;
    if (open) closeQ(); if (fin) { fin = null; $('qv').hidden = true; }
    if (POP) popClose();
    S.subj = id === 'math' ? 'math' : id === 'english' ? 'english' : '';
    if (id === 'math') useSample('gen-' + S.band);
    else if (id === 'mixed') mixBoard();
    else { const b = k || topicBoards(id)[0]; useSample(b); const hw = Object.keys(HOLB).find(w => HOLB[w] === b); if (hw) S.when = hw; }
    S.title = id === 'holidays' ? SAMPLES[S.sample].title.replace(/ quiz$/, '') : id === 'mixed' ? 'Mixed review' : id === 'party' ? 'Party quiz' : T.name;
    S.tsrc = id; S.ait = '';
    pins.forEach(([ci, r, t]) => { if (S.cats[ci]) S.cats[ci].tiles[r] = t; }); if (fp) S.fin = fp; if (pins.length || fp) S.sample = '';
    if (quiet) { save(); return; }
    buildList(); afterChange();
    tip(T.ic + ' ' + S.title + ' · ' + clsName() + (pins.length ? ' · 📌 ' + pins.length : ''), u && !u.sample ? u : null);
  }
  /* ✨ the whole board on a topic the teacher typed (or History, Geography): the squares shimmer while it writes */
  let BBUSY = false;
  async function boardAI(topic, title, id, again) {
    if (BBUSY) return;
    topic = String(topic || '').replace(/\s+/g, ' ').trim();
    if (topic.length < 2) { $('topicIn').focus(); tip('Type a topic first — for example: ' + (TRY[aiGrade()] || ['animals'])[0]); return; }
    if (POP) popClose();
    BBUSY = true; renderGrid(); drawTbar();
    const d = await post('/api/board', {topic: topic.slice(0, 60), grade: aiGrade(), again: !!again});
    BBUSY = false;
    if (!d.ok || !Array.isArray(d.cats) || !d.cats.length) { renderGrid(); drawTbar(); tip(d.message || AWAY); return; }
    const u = snap(), r = putBoard(d, topic);
    S.title = String(title || topic).slice(0, 60); S.ati = S.title; S.tsrc = id || ''; save(); renderGrid(); drawTbar();
    tip('✨ ' + S.title + ' · ' + r.n + ' new · ' + clsName(), u);
  }
  /* 🎲 by the topic: another board on the same topic */
  function boardDice(b) {
    spin(b);
    const id = S.tsrc, T = TOPIC(id);
    if (id === 'math' && FM) {   /* other kinds of problems, new numbers */
      const u = snap(), ks = FM.kinds(S.band).map(k => k.id).sort(() => Math.random() - .5), now = new Set(S.cats.slice(0, S.nc).map(c => c.kind));
      const fresh = ks.filter(k => !now.has(k)).concat(ks.filter(k => now.has(k)));
      S.cats.slice(0, S.nc).forEach((c, ci) => { if (!c.kind || c.tiles.slice(0, S.nr).some(t => t.p)) return; setKind(c, fresh.shift() || c.kind); c.name = FM.title(c.kind, S.band, dressOf()); c.auto = 1; c.tiles.slice(0, S.nr).forEach((t, r) => { if (free(t)) genTile(ci, r, t); }); });
      genFin(); mine(); buildList(); afterChange(); tip('🎲 Math · new problems', u); return;
    }
    if (id === 'mixed') { applyTopic('mixed'); return; }
    if (id === 'holidays') { const i = HOLS.indexOf(S.sample); applyTopic('holidays', false, HOLS[(i + 1) % HOLS.length]); return; }
    if (T) { boardAI(T.ai || (T.name + (id === 'party' ? ' trivia' : '')), T.name === 'Party' ? 'Party quiz' : T.name, id, true); return; }
    if (S.ait || String(S.title || '').trim().length > 1) { boardAI(S.ait || S.title, S.title, '', true); return; }
    applyTopic(rnd(TOPICS.filter(x => !x.ai && x.id !== id)).id);
  }
  /* 🎲 under a column: another category on the board's topic — from the ready ones first, then ✨ */
  function colPool() {
    const id = S.tsrc, ks = id === 'mixed' || (!id && !S.ait) ? readyOf(S.who) : topicBoards(id);
    const out = []; ks.forEach(k => (SAMPLES[k] ? SAMPLES[k].cats : []).forEach(c => { if (!out.some(y => y.name === c.name)) out.push(c); }));
    return out;
  }
  colDice = function (ci, b) {
    spin(b); if (POP) popClose();
    const c = cat(ci), u = snap();
    if (c.kind && FM) {
      const used = new Set(S.cats.slice(0, S.nc).map(x => x.kind).filter(Boolean)), ks = FM.kinds(S.band), i = ks.findIndex(k => k.id === c.kind);
      const k = ks.slice(i + 1).concat(ks.slice(0, i + 1)).find(x => !used.has(x.id)) || ks[(i + 1) % ks.length];
      setKind(c, k.id); c.name = FM.title(k.id, S.band, dressOf()); c.auto = 1;
      c.tiles.slice(0, S.nr).forEach((t, r) => { if (free(t)) genTile(ci, r, t); });
      mine(); buildList(); afterChange(); tip('🎲 ' + c.name, u); return;
    }
    const have = new Set(S.cats.slice(0, S.nc).map(x => String(x.name || '').trim().toLowerCase()));
    const w = rnd(colPool().filter(x => !have.has(x.name.toLowerCase())));
    if (w) {
      c.name = w.name; delete c.kind; delete c.auto;
      c.tiles.slice(0, S.nr).forEach((t, r) => { if (t.p) return; const x = pick(w.tiles, r); t.q = x.q; t.a = x.a; delete t.g; delete t.ai; });
      mine(); buildList(); afterChange(); tip('🎲 ' + w.name, u); return;
    }
    const tp = aiTopic();
    if (tp) { colWrite(ci, tp, true, true); return; }
    tip('Type a topic above the board — then 🎲 brings categories on it');
  };
  function diceTip(ci) {
    const c = cat(ci);
    if (c.kind && FM) return 'Another kind of problems in this column — new numbers, the code works out the answers';
    return colPool().length > S.nc ? 'Another category on “' + (S.title || 'this board') + '”. 📌 lines stay'
      : aiTopic() ? 'Another category on “' + aiTopic() + '”, ✨ written for you. 📌 lines stay' : 'Type a topic above the board first';
  }

  /* ── the topic line above the board ── */
  function drawTbar() {
    const inp = $('topicIn'); if (document.activeElement !== inp) inp.value = S.title || '';
    const typed = inp.value.trim();
    $('topicAI').disabled = BBUSY; $('topicAI').classList.toggle('busy', BBUSY);
    $('topicAI').title = BBUSY ? 'Writing the board…' : typed.length > 1 ? 'Write the whole board on “' + typed + '” for ' + clsName() + ' — 📌 lines stay' : 'Type a topic, then ✨ writes the whole board on it';
    $('topicDie').disabled = BBUSY;
    const T = TOPIC(S.tsrc);
    $('topicDie').title = S.tsrc === 'math' ? 'Other kinds of problems, new numbers' : S.tsrc === 'mixed' ? 'Another mix of subjects' : S.tsrc === 'holidays' ? 'The next holiday'
      : T || typed.length > 1 ? 'Another board on “' + (typed || T.name) + '” — ✨ written for you' : 'A topic at random';
    const box = $('tchips'); box.textContent = '';
    TOPICS.forEach(x => {
      const b = el('button', 'tch'); b.type = 'button'; b.append(el('i', '', x.ic), el('span', '', x.name));
      b.setAttribute('aria-pressed', String(S.tsrc === x.id)); b.title = x.name + ' for ' + clsName() + ' — ' + x.tip; b.disabled = BBUSY;
      b.addEventListener('click', () => { touch(); applyTopic(x.id); });
      box.append(b);
    });
  }
  $('topicIn').addEventListener('input', () => { S.title = $('topicIn').value; $('pTitle').textContent = S.title || 'Review game'; save(); drawTbar(); });
  $('topicIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const t = $('topicIn').value.trim(); boardAI(t, t, '', String(S.ait || '').toLowerCase() === t.toLowerCase()); } });
  $('topicAI').innerHTML = '✨'; $('topicAI').addEventListener('click', () => { touch(); const t = $('topicIn').value.trim(); boardAI(t, t, '', String(S.ait || '').toLowerCase() === t.toLowerCase()); });
  $('topicDie').innerHTML = DIE_S; $('topicDie').addEventListener('click', () => { touch(); boardDice($('topicDie')); });
  $('tPaste').addEventListener('click', () => { touch(); $('pasteBtn').click(); });
  $('tClear').addEventListener('click', () => { touch(); $('clearBtn').click(); S.tsrc = ''; drawTbar(); });
  $('wall').append($('paster')); $('paster').classList.add('inwall');
  $('nextL').parentNode.prepend($('tipL'));
  $('nextL').parentNode.append($('srcNote'));

  /* ── the class switch in the board's head ── */
  function setCls(v) {
    S.cls = v; S.who = CLS_WHO[v]; S.band = CLS_BAND[v];
    const T = TOPIC(S.tsrc);
    if (T && !T.ai) { applyTopic(S.tsrc); return; }
    afterChange(); tip('Class ' + clsName() + ' — ✨ and 🎲 write for it; the questions on the board stay');
  }
  const renderSegs48 = renderSegs;
  renderSegs = function () {
    renderSegs48();
    seg('clsSeg', CLS.map(([v, l, s]) => [v, l, 'Class ' + l + ' · ' + s + ' — the questions follow the class']), S.cls, setCls);
  };
  const renderSrc48 = renderSrc;
  renderSrc = function () { renderSrc48(); drawTbar(); };

  /* ── the board: the questions on the squares; what changed blinks; what is being written shimmers ── */
  let LASTQ = null;
  const renderGrid48 = renderGrid;
  renderGrid = function () {
    renderGrid48();
    $('proj').classList.toggle('emode', !live && !open && !fin);
    if (live) { LASTQ = null; return; }
    const now = {};
    for (let ci = 0; ci < S.nc; ci++) {
      const c = cat(ci), h = document.querySelector('#gv .ch[data-ci="' + ci + '"]');
      now['h' + ci] = c.name || '';
      if (LASTQ && LASTQ['h' + ci] !== undefined && LASTQ['h' + ci] !== now['h' + ci] && h && !(POP && POP.ci === ci && POP.r < 0)) h.classList.add('fl');
      for (let r = 0; r < S.nr; r++) {
        const t = tile(ci, r), b = tileOf(ci, r); now[ci + '-' + r] = t.q || '';
        if (!b) continue;
        if ((COLBUSY.has(ci) || (BBUSY && !t.p)) ) { b.classList.add('busy'); b.querySelector('.pq').textContent = '✨ writing…'; }
        else if (LASTQ && LASTQ[ci + '-' + r] !== undefined && LASTQ[ci + '-' + r] !== now[ci + '-' + r] && !(POP && POP.ci === ci && POP.r === r)) { b.classList.add('fl'); b.style.animationDelay = (r * 70 + ci * 25) + 'ms'; }
      }
    }
    LASTQ = now;
  };
  const setView48 = setView;
  setView = function (v) {
    setView48(v);
    document.querySelector('.gk-in').classList.toggle('nocol', v !== 'file');
    $('tbar').hidden = v !== 'board';
    $('srcNote').hidden = v !== 'board';
  };

  /* the first visit: a mix of subjects for the class, not somebody's «Unit 4» */
  if (!S.tsrc && /^(kids|teens|adults)$/.test(S.sample)) applyTopic('mixed', true);
