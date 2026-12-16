  /* ══ v4.10 (30.11, night — the author's pass over v4.9: «первый взгляд 5 с плюсом»):
       🎲 takes from the ready sets only, ✨ only writes — no step in between; every topic has its sets for every class, so the Class switch
       always brings a board; ★ Final is a switch on the board; «Your questions» takes anything — a table, a list, notes, a photo ══ */

  /* ── the ready sets: topic → class → 10 categories × 7 questions (5 on the board, 2 for the square's 🎲) + 3 finals ── */
  /*BANK*/
  const low = s => String(s || '').trim().toLowerCase();
  const shuf = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const SETS = ['english', 'science', 'history', 'geography', 'party'];
  const HOLS10 = [['winter', '❄️', 'Winter holidays', 'holidays'], ['halloween', '🎃', 'Halloween', 'halloween'], ['thanks', '🦃', 'Thanksgiving', 'thanks'], ['val', '❤️', 'Valentine’s Day', 'val']];
  const HOL_OF_WHEN = {holidays: 'winter', halloween: 'halloween', thanks: 'thanks', val: 'val'};
  const holNow = () => { if (HOL_OF_WHEN[S.when]) return HOL_OF_WHEN[S.when]; const m = new Date().getMonth(); return m === 9 ? 'halloween' : m === 10 ? 'thanks' : m === 1 ? 'val' : 'winter'; };
  const grp = () => S.cls === 'k2' || S.cls === '35' ? 'young' : 'older';
  const kOf = id => id === 'holidays' ? (S.hol || holNow()) + '/' + grp() : S.cls;
  function setOf(id, k) {
    k = k || kOf(id);
    if (id === 'holidays') { const [h, g] = k.split('/'); return BANK.holidays && BANK.holidays[h] && BANK.holidays[h][g] || null; }
    return BANK[id] && BANK[id][k] || null;
  }
  const catOfBk = bk => { const st = bk && setOf(bk[0], bk[1]); return st && st.cats[bk[2]] || null; };
  const entries = id => { const st = setOf(id); return st ? st.cats.map((c, i) => ({bk: [id, kOf(id), i], c})) : []; };
  /* the 5 levels of a set category (q[0] = 100 … q[4] = 500) on a board of nr rows; the rest wait for the square's 🎲 */
  const rowIdx = () => { const L = []; for (let r = 0; r < S.nr; r++) L.push(S.nr === 1 ? 0 : Math.round(r * 4 / (S.nr - 1))); return L; };
  function putCat(ci, w) {
    const c = cat(ci), L = rowIdx(), rest = [0, 1, 2, 3, 4, 5, 6].filter(i => !L.includes(i));
    c.name = w.c.name; c.bk = w.bk; delete c.kind; delete c.auto;
    while (c.tiles.length < 5) c.tiles.push({q: '', a: ''});
    c.tiles.slice(0, 5).forEach((t, r) => { if (t.p) return; const x = w.c.q[r < S.nr ? L[r] : rest[r - S.nr]] || w.c.q[r]; t.q = x[0]; t.a = x[1]; t.s = 1; delete t.g; delete t.ai; });
  }
  const finOfSet = (st, avoid) => { const L = st && st.fin ? st.fin.filter(f => f[1] !== avoid) : []; const f = L.length ? rnd(L) : null; return f ? {cat: f[0], q: f[1], a: f[2], s: 1} : null; };
  function newFin(id) {
    if (S.fin.p) return;
    if (id === 'math' && FM) { genFin(); return; }
    const f = finOfSet(setOf(id === 'mixed' || !id || !TOPIC(id) ? rnd(SETS.slice(0, 4)) : id), S.fin.q); if (f) S.fin = f;
  }
  /* what a column's 🎲 picks from: the column's own set (in Mixed each column keeps its subject), else the board's topic;
     a board on a typed topic — every set of the class, the closest to the topic's words first */
  const WSTOP = new Set('the and for with from that this what which about review quiz game unit grade class lesson test'.split(' '));
  const words = s => low(s).replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(w => w.length > 3 && !WSTOP.has(w)).map(w => w.slice(0, 5));
  function poolFor(ci) {
    const c = cat(ci), id = (c && c.bk && c.bk[0]) || S.tsrc;
    if (id && id !== 'mixed' && id !== 'math' && TOPIC(id)) return entries(id);
    let all = []; SETS.forEach(x => { all = all.concat(entries(x)); });
    const W = !S.tsrc ? words(S.title) : [];
    if (W.length) {
      const sc = e => { const t = low(e.c.name + ' ' + e.c.q.map(x => x.join(' ')).join(' ')); return W.reduce((a, w) => a + (t.includes(w) ? (low(e.c.name).includes(w) ? 3 : 1) : 0), 0); };
      all = shuf(all).map(e => [sc(e), e]).sort((a, b) => b[0] - a[0]).map(x => Object.assign(x[1], {sc: x[0]}));
    }
    return all;
  }
  function rollCol(ci, have) {
    const c = cat(ci);
    if (c.tiles.slice(0, S.nr).every(t => t.p)) return false;
    if (c.kind && FM) {
      const used = new Set(S.cats.slice(0, S.nc).map(x => x.kind).filter(Boolean)), ks = FM.kinds(S.band), i = ks.findIndex(k => k.id === c.kind);
      const k = ks.slice(i + 1).concat(ks.slice(0, i + 1)).find(x => !used.has(x.id)) || ks[(i + 1) % ks.length];
      setKind(c, k.id); c.name = FM.title(k.id, S.band, dressOf()); c.auto = 1; delete c.bk;
      c.tiles.slice(0, S.nr).forEach((t, r) => { if (!t.p) { delete t.s; genTile(ci, r, t); } });
      return true;
    }
    const P = poolFor(ci).filter(e => !have.has(low(e.c.name)));
    if (!P.length) return false;
    const best = P[0].sc ? P.filter(e => e.sc === P[0].sc) : P;
    const w = rnd(best); putCat(ci, w); have.add(low(w.c.name)); return true;
  }
  const onBoard = skip => new Set(S.cats.slice(0, S.nc).filter((x, i) => i !== skip).map(x => low(x.name)).filter(Boolean));
  const resetGame = () => { S.used = {}; S.log = []; S.turn = 0; S.finDone = false; S.teams.forEach(t => { t.score = 0; }); };

  /* ── a topic picked (or the class switched): a board from the sets, the pinned lines stay, ↶ brings the old one back ── */
  function setBoard(id) {
    shapeFix(); const have = new Set();
    if (id === 'mixed') {   /* every column another subject; the math one from the rule */
      const subs = ['math', 'english', 'science', 'history', 'geography', 'party'];
      for (let ci = 0; ci < S.nc; ci++) {
        const c = cat(ci), sub = subs[ci % subs.length];
        if (sub === 'math' && FM) { const k = rnd(FM.kinds(S.band)).id; c.kind = k; c.name = FM.title(k, S.band, dressOf()); c.auto = 1; delete c.bk; c.tiles.slice(0, S.nr).forEach((t, r) => { if (!t.p) { delete t.s; genTile(ci, r, t); } }); continue; }
        const P = entries(sub === 'math' ? 'science' : sub).filter(e => !have.has(low(e.c.name))), w = rnd(P); if (w) { putCat(ci, w); have.add(low(w.c.name)); }
      }
    } else {
      const P = shuf(entries(id));
      for (let ci = 0; ci < S.nc; ci++) { const w = P.find(e => !have.has(low(e.c.name))); if (!w) break; putCat(ci, w); have.add(low(w.c.name)); }
    }
    newFin(id);
  }
  applyTopic = function (id, quiet, hol) {
    const T = TOPIC(id); if (!T) return;
    const u = filled() || hasFin() ? snap() : null, pins = pinned(), fp = S.fin.p ? clone(S.fin) : null;
    if (open) closeQ(); if (fin) { fin = null; $('qv').hidden = true; }
    if (POP) popClose();
    if (id === 'holidays') { S.hol = hol || S.hol || holNow(); S.when = HOLS10.find(h => h[0] === S.hol)[3]; }
    else if (HOL_OF_WHEN[S.when]) S.when = 'any';
    S.subj = id === 'math' ? 'math' : id === 'english' ? 'english' : '';
    if (id === 'math') useSample('gen-' + S.band);
    else { S.cats.forEach(c => { delete c.kind; delete c.auto; }); setBoard(id); S.sample = 'set'; S.ait = ''; resetGame(); }
    S.title = id === 'holidays' ? HOLS10.find(h => h[0] === S.hol)[2] : id === 'mixed' ? 'Mixed review' : id === 'party' ? 'Party quiz' : T.name;
    S.tsrc = id; S.ait = '';
    pins.forEach(([ci, r, t]) => { if (S.cats[ci]) S.cats[ci].tiles[r] = t; }); if (fp) S.fin = fp;
    if (quiet) { save(); return; }
    buildList(); afterChange();
    tip(T.ic + ' ' + S.title + ' · ' + clsName() + (pins.length ? ' · 📌 ' + pins.length : ''), u && u.sample !== 'set' ? u : u);
  };
  SAMPLES.set = {title: '', cats: [], fin: NOFIN()};

  /* ── 🎲 on the board: every column another category from the sets (a math column — another kind); a new final ── */
  const boardDice49 = boardDice;
  boardDice = function (b) {
    if (S.tsrc === 'math' && FM) { boardDice49(b); return; }
    spin(b); if (POP) popClose();
    const u = snap(), old = onBoard(-1), have = new Set(); let n = 0;
    for (let ci = 0; ci < S.nc; ci++) {
      const c = cat(ci);
      if (c.kind && FM) { if (rollCol(ci, have)) n++; continue; }
      const P = poolFor(ci).filter(e => !old.has(low(e.c.name)) && !have.has(low(e.c.name)));
      if (P.length) { const best = P[0].sc ? P.filter(e => e.sc >= Math.max(1, P[0].sc)) : P, w = rnd(best.length ? best : P); if (!c.tiles.slice(0, S.nr).every(t => t.p)) { putCat(ci, w); have.add(low(w.c.name)); n++; } }
      else if (rollCol(ci, have)) n++;
    }
    newFin(S.tsrc);
    if (!n) { tip('Every ready category is on the board already — ✨ writes new ones'); return; }
    mine(); buildList(); afterChange();
    tip('🎲 ' + (S.title || 'Review game') + ' · ' + clsName() + (!S.tsrc && S.title ? ' · the closest ready categories' : ''), u);
  };
  /* ── 🎲 under a column: another category from the same set; never ✨ ── */
  colDice = function (ci, b) {
    spin(b); if (POP) popClose();
    const u = snap();
    if (!rollCol(ci, onBoard(ci))) { tip('No other ready category here — ✨ writes a new one'); return; }
    mine(); buildList(); afterChange(); tip('🎲 ' + cat(ci).name, u);
  };
  diceTip = function (ci) {
    const c = cat(ci);
    if (c.kind && FM) return 'Another kind of problems in this column — new numbers, the code works out the answers';
    const id = (c.bk && c.bk[0]) || S.tsrc, T = TOPIC(id);
    return 'Another ready category' + (T && id !== 'mixed' ? ' — ' + T.name + ', ' + clsName() : ' for ' + clsName()) + '. 📌 lines stay';
  };

  /* ── 🎲 on one square: another question of the same ready category (or new numbers); ✨ writes one ── */
  const sparkle49 = sparkle;
  sparkle = function (ci, r, row) {
    sparkle49(ci, r, row);
    const bt = row.querySelector('.bt'), c = cat(ci), t = tile(ci, r);
    if (!bt || bt.querySelector('.die')) return;
    const rule = c.kind && FM, src = !rule && catOfBk(c.bk);
    if (!rule && !src) return;
    const d = el('button', 'die'); d.type = 'button'; d.innerHTML = DIE_S;
    d.title = rule ? 'New numbers for this square — the code works out the answer' : 'Another ready question from “' + src.name + '”';
    d.setAttribute('aria-label', rowName(ci, r) + (rule ? ': new numbers' : ': another ready question'));
    d.addEventListener('click', () => {
      spin(d);
      if (rule) { delete t.s; genTile(ci, r, t); delete t.ai; lineDone(row, t); return; }
      const used = new Set(c.tiles.slice(0, S.nr).map(x => x.q)), lv = rowIdx()[r];
      const L = src.q.map((x, i) => [i, x]).filter(([, x]) => !used.has(x[0])).sort((a, b) => Math.abs(a[0] - lv) - Math.abs(b[0] - lv));
      if (!L.length) { tip('Every question of “' + src.name + '” is on the board — ✨ writes a new one'); return; }
      const x = L[0][1]; t.q = x[0]; t.a = x[1]; t.s = 1; delete t.g; delete t.ai; lineDone(row, t);
    });
    bt.append(d);
  };

  /* ── the topics: every one has its sets now; ✨ only when the teacher asks for it ── */
  TOPICS.forEach(x => { delete x.ai; });
  Object.assign(TOPIC('history'), {tip: 'Long ago, the Founders, the ancient world, the wars that shaped the US — ready questions you can check'});
  Object.assign(TOPIC('geography'), {tip: 'Maps, continents, states and capitals, landforms — ready questions you can check'});
  Object.assign(TOPIC('holidays'), {tip: 'Winter holidays, Halloween, Thanksgiving, Valentine’s Day — ready questions'});
  Object.assign(TOPIC('party'), {tip: 'General knowledge: food, sports, books, the world — for a party or a team'});
  const drawTbar49 = drawTbar;
  drawTbar = function () {
    drawTbar49();
    $('topicDie').title = S.tsrc === 'math' ? 'Other kinds of problems, new numbers' : 'Another board from the ready sets — 📌 lines stay';
    const typed = $('topicIn').value.trim();
    $('topicAI').title = BBUSY ? 'Writing the board…' : typed.length > 1 ? '✨ Write the whole board on “' + typed + '” for ' + clsName() + ' — 📌 lines stay' : 'Type a topic, then ✨ writes the whole board on it';
    if (S.tsrc !== 'holidays') return;
    const hb = [...$('tchips').children].find(b => b.textContent.includes('Holidays')); if (!hb) return;
    const box = el('span', 'thols'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Which holiday');
    HOLS10.forEach(([k, ic, name]) => {
      const b = el('button', 'thol', ic); b.type = 'button'; b.title = name + ' for ' + clsName(); b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', String(S.hol === k)); b.disabled = BBUSY;
      b.addEventListener('click', () => { touch(); applyTopic('holidays', false, k); });
      box.append(b);
    });
    hb.after(box);
  };

  /* ── the class: a topic with sets brings its board for the class; a typed topic keeps its questions ── */
  setCls = function (v) {
    S.cls = v; S.who = CLS_WHO[v]; S.band = CLS_BAND[v];
    if (TOPIC(S.tsrc)) { applyTopic(S.tsrc); return; }
    afterChange(); tip('Class ' + clsName() + ' — ✨ rewrites “' + (S.title || 'the board') + '” for it; 🎲 brings ready categories');
  };

  /* ── ★ Final — a switch on the board: on, off, on again brings the same question back; ✎ beside it writes it ── */
  const finPen = el('button', 'finpen', '✎'); finPen.type = 'button'; finPen.title = 'Write or change the final question'; finPen.setAttribute('aria-label', 'Write or change the final question');
  fe.after(finPen);
  finPen.addEventListener('click', e => { e.stopPropagation(); touch(); if (POP && POP.ci < 0) popClose(); else popOpen(-1, 0); });
  fe.addEventListener('click', e => { e.stopImmediatePropagation(); e.stopPropagation(); finToggle(); }, true);
  function finToggle() {
    touch(); const u = snap();
    if (hasFin()) { S.finOff = true; if (POP && POP.ci < 0) popClose(); afterChange(); tip('★ No final round', u); return; }
    S.finOff = false;
    if (!String(S.fin.q || '').trim()) newFin(S.tsrc);
    afterChange();
    if (!String(S.fin.q || '').trim()) { popOpen(-1, 0); return; }
    tip('★ Final round' + (S.fin.cat ? ': ' + S.fin.cat : ''), u);
  }
  const finEdDraw49 = finEdDraw;
  finEdDraw = function () {
    finEdDraw49();
    const on = hasFin(); fe.textContent = '★ Final'; fe.setAttribute('aria-pressed', String(on)); fe.classList.toggle('off', !on);
    fe.title = on ? 'The final round is on — click to play without it' : 'No final round — click to add one';
    finPen.hidden = live || !on;
  };
  const renderSrc49 = renderSrc;
  renderSrc = function () {
    renderSrc49();
    const N = S.nc * S.nr, n = filled(), w = $('srcNote');
    w.textContent = n + ' / ' + N; w.title = n + ' of ' + N + ' squares have a question' + (n < N ? ' — the class can’t pick an empty one' : '');
  };

  /* ── «Your questions»: paste anything — a table from Sheets, Excel, Word or Docs, a list, notes — or a photo of it ── */
  const QWORD = /^(question|questions|clue|clues|answer|answers|category|categories|topic|points?|value|level|q|a|#|no\.?)$/i;
  const VAL = /^\$?\s*\d{2,4}\s*(points?|pts)?\.?$/i;
  const NUM = /^\s*(?:[-*•·▪◦–—]+|\(?\d{1,3}[.)\]:]|\(?[a-hA-H][.)])\s+/;
  const PTS = /^\s*\$?\d{2,4}\s*(?:points?|pts)?\s*[.):\-–—]\s+/i;
  const FINL = /^\s*(?:final(?:\s+(?:jeopardy|round|question))?)\s*[:\-–—|.)]\s*(.*)$/i;
  const CATL = /^\s*(?:category|topic|cat\.)\s*\d*\s*[:\-–—.)]\s*(.+)$/i;
  const QL = /^\s*(?:q|question)\s*\d*\s*[:.)\-–—]\s*(.+)$/i;
  const AL = /^\s*(?:a|ans|answer|answers|→|->|=>)\s*\d*\s*[:.)\-–—]?\s*(.+)$/i;
  const tidy = s => String(s || '').replace(/\s+/g, ' ').trim();
  const unwrap = s => tidy(s).replace(/^[(\[]\s*(.*?)\s*[)\]]$/, '$1').replace(/^[\-–—:=→]\s*/, '');
  function splitQA(s) {
    s = tidy(s); let m;
    if ((m = s.match(/^(.*?\S)\s+(?:a|ans|answer)\s*[:\-–—]\s*(.+)$/i))) return [m[1], unwrap(m[2])];
    for (const sep of [' | ', '\t', ' — ', ' – ', ' -> ', ' → ', ' => ', ' = ', ' - ']) { const i = s.lastIndexOf(sep); if (i > 0 && i < s.length - sep.length) return [s.slice(0, i).trim(), unwrap(s.slice(i + sep.length))]; }
    const qi = s.lastIndexOf('?'); if (qi > 0 && qi < s.length - 1 && /\S/.test(s.slice(qi + 1))) return [s.slice(0, qi + 1).trim(), unwrap(s.slice(qi + 1))];
    if ((m = s.match(/^(.*\S)\s*\(([^()]{1,40})\)$/)) && !/\?$/.test(m[2])) return [m[1], m[2].trim()];
    return [s, ''];
  }
  function cells(line, sep) {
    if (sep !== ',') return line.split(sep).map(tidy);
    const out = []; let cur = '', q = false;
    for (let i = 0; i < line.length; i++) { const ch = line[i]; if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; } else if (ch === ',' && !q) { out.push(tidy(cur)); cur = ''; } else cur += ch; }
    out.push(tidy(cur)); return out;
  }
  function tableSep(L) {
    for (const sp of ['\t', '|', ';']) { const k = L.filter(l => l.split(sp).filter(x => x.trim()).length >= 2).length; if (k >= 2 && k >= L.length * .6) return sp; }
    const cn = L.map(l => cells(l, ',').length);
    if (L.length >= 2 && cn.filter(n => n >= 3 && n === cn[0]).length >= L.length * .8) return ',';
    return null;
  }
  function razbor(text) {
    const L = String(text || '').replace(/\r\n?/g, '\n').replace(/ /g, ' ').split('\n').filter(l => l.trim());
    const items = [], heads = []; let fn = null, cur = '';
    const add = (c, q, a) => { q = tidy(q); if (!q || VAL.test(q)) return; items.push({c: tidy(c), q, a: tidy(a)}); };
    const sep = tableSep(L);
    if (sep) {
      let R = L.map(l => cells(l, sep)).map(r => { while (r.length && !r[r.length - 1]) r.pop(); if (sep === '|' && r.length && !r[0]) r.shift(); return r; }).filter(r => r.some(Boolean));
      R = R.filter(r => !r.every(x => !x || /^[-:\s]+$/.test(x)));   /* the |---|---| line of a markdown table */
      const head = R[0] && R[0].filter(Boolean).length >= 2 && R[0].every(x => !x || QWORD.test(x) || /^(question|answer|category|clue)s?\b/i.test(x)) ? R.shift() : null;
      const valCol = R.length && R.every(r => !r[0] || VAL.test(r[0]));   /* a first column of points: 100, 200… */
      if (valCol) R = R.map(r => r.slice(1));
      const n0 = R[0] ? R[0].length : 0;
      const grid = !head && R.length >= 2 && n0 >= 3 && R[0].every(x => x && x.length <= 34 && !/\?/.test(x)) && R.slice(1).every(r => r.length >= n0 - 1 && r.length <= n0 + 1);
      if (grid) {   /* the board itself: the category names on top, a question (and its answer) in every cell below */
        const names = R.shift(); names.forEach((nm, j) => { heads.push(nm); R.forEach(r => { if (r[j]) { const [q, a] = splitQA(r[j]); add(nm, q, a); } }); });
      } else {
        const hi = head ? head.map(low) : null, col = w => hi ? hi.findIndex(x => x.startsWith(w)) : -1;
        const cC = col('categor') >= 0 ? col('categor') : col('topic'), cQ = col('question') >= 0 ? col('question') : col('clue'), cA = col('answer');
        const reps = R.length > 2 && new Set(R.map(r => low(r[0]))).size <= R.length / 2;
        R.forEach(r => {
          const x = r.filter(Boolean);
          if (x[0] && /^final/i.test(x[0]) && x.length >= 2) { fn = x.length >= 4 ? {cat: x[1], q: x[2], a: x.slice(3).join(' ')} : x.length === 3 ? {cat: '', q: x[1], a: x[2]} : (([q, a]) => ({cat: '', q, a}))(splitQA(x[1])); return; }
          if (hi && cQ >= 0) { add(cC >= 0 ? r[cC] : '', r[cQ], cA >= 0 ? r[cA] : ''); return; }
          if (x.length >= 3) add(x[0], x[1], x.slice(2).join(' '));
          else if (x.length === 2) { if (reps && /\?$/.test(x[1])) add(x[0], x[1], ''); else add('', x[0], x[1]); }
          else if (x.length === 1) { const [q, a] = splitQA(x[0]); add('', q, a); }
        });
      }
    } else {
      const bare = l => l.trim().replace(PTS, '').replace(NUM, '').replace(QL, '$1');
      const qs = L.map((l, i) => i).filter(i => /\?\s*$/.test(bare(L[i])) && !AL.test(L[i]));
      const alt = qs.length >= 2 && qs.filter(i => L[i + 1] && !/\?/.test(L[i + 1]) && !NUM.test(L[i + 1].trim())).length >= qs.length * .6;
      L.forEach((raw, i) => {
        let s = raw.trim(), m;
        if ((m = s.match(FINL))) { const t = m[1].trim(); const k = t.match(/^([^?]{1,40}?)\s*[:\-–—|]\s+(.+)$/); const [q, a] = splitQA(k && /\?|\s[-–—=]\s/.test(k[2]) ? k[2] : t); fn = {cat: k && /\?|\s[-–—=]\s/.test(k[2]) ? k[1] : '', q, a}; return; }
        if ((m = s.match(CATL))) { cur = tidy(m[1].replace(/[:.]$/, '')); heads.push(cur); return; }
        s = s.replace(PTS, '');
        const numbered = NUM.test(s); s = s.replace(NUM, '');
        if ((m = s.match(QL))) { const [q, a] = splitQA(m[1]); add(cur, q, a); return; }
        if ((m = raw.match(AL)) && items.length && !items[items.length - 1].a && !/\?\s*$/.test(m[1])) { items[items.length - 1].a = unwrap(m[1]); return; }
        if (alt && items.length && !items[items.length - 1].a && /\?\s*$/.test(items[items.length - 1].q) && !/\?/.test(s) && !numbered) { items[items.length - 1].a = unwrap(s); return; }
        const [q, a] = splitQA(s);
        const next = L[i + 1] ? L[i + 1].trim() : '';
        const nextQ = next && (NUM.test(next) || PTS.test(next) || QL.test(next) || /\?/.test(next) || splitQA(next)[1]);
        const headish = !numbered && !a && !/[?]/.test(s) && s.length <= 40 && (/:$/.test(s) || (nextQ && !(items.length && !items[items.length - 1].a && !/\?$/.test(items[items.length - 1].q) && false)));
        if (headish && (nextQ || /:$/.test(s))) { cur = tidy(s.replace(/:$/, '')); heads.push(cur); return; }
        if (!a && items.length && !items[items.length - 1].a && /\?\s*$/.test(items[items.length - 1].q) && !/\?/.test(s) && s.length <= 60 && !numbered) { items[items.length - 1].a = unwrap(s); return; }   /* the answer on the next line */
        add(cur, q, a);
      });
    }
    /* group by category, in order; no categories at all — 5 questions a column */
    const order = [], by = {};
    items.forEach(it => { const k = low(it.c); if (!by[k]) { by[k] = {name: it.c, tiles: []}; order.push(k); } by[k].tiles.push({q: it.q, a: it.a}); });
    let cats = order.map(k => by[k]);
    for (let j = 0; j < cats.length && cats.length < 6; j++) {
      const c = cats[j]; if (c.tiles.length <= 5) continue;
      const parts = Math.min(Math.ceil(c.tiles.length / 5), 6 - cats.length + 1), per = Math.ceil(c.tiles.length / parts), add = [];
      for (let k = 1; k < parts; k++) add.push({name: c.name ? c.name + ' ' + (k + 1) : '', tiles: c.tiles.slice(k * per, (k + 1) * per)});
      c.tiles = c.tiles.slice(0, per); cats.splice(j + 1, 0, ...add.filter(x => x.tiles.length)); j += add.length;
    }
    const qn = items.length, an = items.filter(x => x.a).length;
    return {cats, fin: fn, qn, an, cut: cats.length > 6 || cats.some(c => c.tiles.length > 5)};
  }
  /* the panel: a big field, a photo or a file, what was found — live, then «Put on the board» */
  const pzF = $('pzFound'), pzT = $('pasteTxt');
  function pzDraw() {
    const r = razbor(pzT.value); pzF.textContent = '';
    $('buildBtn').disabled = !r.qn;
    if (!pzT.value.trim()) return;
    if (!r.qn) { pzF.append(el('span', 'pzn', 'No questions found yet')); return; }
    pzF.append(el('span', 'pzn', Math.min(6, r.cats.length) + ' categor' + (Math.min(6, r.cats.length) === 1 ? 'y' : 'ies') + ' · ' + r.qn + ' question' + (r.qn === 1 ? '' : 's') + ' · ' + r.an + ' answer' + (r.an === 1 ? '' : 's') + (r.fin ? ' · ★ final' : '')));
    const ch = el('span', 'pzc'); r.cats.slice(0, 6).forEach((c, i) => ch.append(el('i', '', (c.name || 'Category ' + (i + 1)) + ' · ' + Math.min(5, c.tiles.length))));
    pzF.append(ch);
    if (r.cut) pzF.append(el('span', 'pzn dim', 'The board holds 6 × 5 — the rest stay out'));
  }
  pzT.addEventListener('input', pzDraw);
  const oldBuild = $('buildBtn'), buildBtn = oldBuild.cloneNode(true); oldBuild.replaceWith(buildBtn);   /* the old «Category | Question | Answer» reader goes */
  buildBtn.addEventListener('click', () => {
    const r = razbor(pzT.value); if (!r.qn) return;
    const u = filled() || hasFin() ? snap() : null;
    S.nc = Math.max(3, Math.min(6, r.cats.length)); S.nr = Math.max(3, Math.min(5, Math.max(...r.cats.map(c => c.tiles.length))));
    S.cats = r.cats.slice(0, 6).map(c => ({name: c.name, tiles: c.tiles.slice(0, 5).map(t => ({q: t.q, a: t.a}))})); shapeFix();
    if (r.fin) { S.fin = {cat: r.fin.cat || '', q: r.fin.q, a: r.fin.a || ''}; S.finOff = false; }
    if (S.tsrc || !plainTitle()) S.title = 'Review game'; if (HOL_OF_WHEN[S.when]) S.when = 'any'; S.hol = ''; S.sample = ''; S.ait = ''; S.subj = ''; S.tsrc = '';
    resetGame(); if (fin) { fin = null; $('qv').hidden = true; }
    $('paster').hidden = true; $('pasteBtn').setAttribute('aria-pressed', 'false');
    buildList(); afterChange();
    const noA = r.qn - r.an;
    tip('📋 ' + Math.min(6, r.cats.length) + ' × ' + S.nr + ' from your list' + (r.fin ? ' · ★ final' : '') + (noA ? ' · ' + noA + ' without an answer — click a square' : '') + (r.cut ? ' · the rest stayed out' : ''), u);
  });
  /* a table pasted from Docs, Word, Sheets comes as HTML: its rows and cells → tabs */
  pzT.addEventListener('paste', e => {
    const cd = e.clipboardData; if (!cd) return;
    const img = [...(cd.files || [])].find(f => /^image\//.test(f.type)); if (img) { e.preventDefault(); readPhoto(img); return; }
    const h = cd.getData('text/html'); if (!h || !/<table/i.test(h)) return;
    const doc = new DOMParser().parseFromString(h, 'text/html'), rows = [...doc.querySelectorAll('tr')];
    if (rows.length < 2) return;
    e.preventDefault();
    const t = rows.map(tr => [...tr.querySelectorAll('td,th')].map(td => tidy(td.innerText || td.textContent).replace(/\t/g, ' ')).join('\t')).join('\n');
    const s = pzT.selectionStart, en = pzT.selectionEnd; pzT.value = pzT.value.slice(0, s) + t + pzT.value.slice(en); pzDraw();
  });
  /* a photo: read on this computer (Tesseract, loaded only when a photo comes); a text file: read as it is */
  let OCR = null;
  async function readPhoto(f) {
    const m = $('pasteMsg'); m.className = 'msg'; m.textContent = 'Reading the photo…'; buildBtn.disabled = true; $('paster').classList.add('reading');
    try {
      if (!window.Tesseract) await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
      if (!OCR) OCR = await window.Tesseract.createWorker('eng', 1, {logger: x => { if (x.status === 'recognizing text') m.textContent = 'Reading the photo… ' + Math.round(x.progress * 100) + '%'; }});
      const {data} = await OCR.recognize(f);
      const t = String(data.text || '').replace(/\n{3,}/g, '\n\n').trim();
      if (!t) { m.className = 'msg bad'; m.textContent = 'No text found on the photo'; return; }
      pzT.value = (pzT.value.trim() ? pzT.value.trim() + '\n' : '') + t; m.textContent = 'Read from the photo — check it before you put it on the board'; pzDraw();
    } catch (err) { m.className = 'msg bad'; m.textContent = 'The photo could not be read here — type or paste the questions'; }
    finally { $('paster').classList.remove('reading'); pzDraw(); }
  }
  function takeFile(f) {
    if (!f) return;
    if (/^image\//.test(f.type)) { readPhoto(f); return; }
    if (/\.(txt|csv|tsv|md)$/i.test(f.name) || /^text\//.test(f.type)) { f.text().then(t => { pzT.value = t; pzDraw(); }); return; }
    const m = $('pasteMsg'); m.className = 'msg bad'; m.textContent = 'Open the file, copy the questions and paste them here — or drop a photo of the page';
  }
  $('pzFile').addEventListener('click', () => $('pzIn').click());
  $('pzIn').addEventListener('change', () => { takeFile($('pzIn').files[0]); $('pzIn').value = ''; });
  const openPaster = () => { if ($('paster').hidden) $('pasteBtn').click(); };
  ['dragenter', 'dragover'].forEach(ev => $('wall').addEventListener(ev, e => { if (VIEW !== 'board' || ![...(e.dataTransfer && e.dataTransfer.types || [])].includes('Files')) return; e.preventDefault(); openPaster(); $('paster').classList.add('drop'); }));
  $('wall').addEventListener('dragleave', e => { if (!$('paster').contains(e.relatedTarget)) $('paster').classList.remove('drop'); });
  $('wall').addEventListener('drop', e => { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); $('paster').classList.remove('drop'); openPaster(); takeFile(e.dataTransfer.files[0]); });
  $('pasteBtn').addEventListener('click', () => { if (!$('paster').hidden) { pzDraw(); $('pasteMsg').textContent = ''; } });
  $('tPaste').textContent = '📋 Your questions';
  $('tPaste').title = 'Paste your questions in any form — a table, a list, notes — or drop a photo of them';
  pzDraw();

  /* the first visit: a mix of subjects for the class */
  if (!S.tsrc && /^(kids|teens|adults)$/.test(S.sample)) applyTopic('mixed', true);
