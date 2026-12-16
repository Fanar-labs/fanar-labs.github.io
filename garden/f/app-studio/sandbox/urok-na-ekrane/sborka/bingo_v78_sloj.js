  /* ══ v78 (13.12): by the author's walk of v77 — dizajn/2026-12-12-bingo-v77-prohod-avtora.md, «Ответы Claude», his «Да, собирай v78»;
     the pipes of the maker — dizajn/2026-12-12-bingo-mejker-truby.html (breaks ①②③).
     His words: «когда я скачал, мне не предлагается тут же сыграть… я никогда не замечу, что у меня теперь кнопка play работает»;
     «Нафига тут пустые карточки?.. дай мне инструкцию»; «что если человеку сразу хочется в гейммейкер?»;
     «сколько это слов, какова связь количества слов с количеством карт».
     1. After a download the maker says so: ▶ Play glows once, «✓ 24 cards downloaded» under it, «Print the cards →» steps back.
     2. «Students write» — empty grids through the same print page: a grid for each student, the frame, the paper, the caller list.
     3. The switch says what happens — «Words printed · Students write · No printer» — and one line of what to do.
     4. «✎ Your own» on the cover opens the maker: the ✨ field in focus, the bar of the list glows once.
     5. Under «− 24 cards +»: «24 different cards from 30 words» and how often two win at once (the page's own 300 games).
     Students: 24 for a new visitor (the builder sets it). ══ */
  let V78E = false, V78PS = '', V78GLOW = false, V78GT = -1e9, V78BAR = false, V78BT = -1e9;
  const v78Mode = () => !v55Write() ? 'full' : S.blank ? 'blank' : 'hand';
  const v78E = () => V78E && V76P && v69Blank();   /* the print page shows empty grids */
  const V78GL = 2000;   /* ms: two short pulses */
  function v78Glow(x, t0) {   /* one glow from moment t0: a maker drawn again a moment later goes on with it, not from the start */
    if (!x || reduce) return; const t = performance.now() - t0; if (t < 0 || t > V78GL) return;
    x.style.animationDelay = -Math.round(t) + 'ms'; x.classList.add('v78glow');
  }

  /* ── 3. the switch: named by what happens; under it — what to do ── */
  const V78MODES = [['full', 'Words printed', 'A different card for each student, the words printed on it'],
    ['blank', 'Students write', 'Print empty grids: each student writes words from the board into the squares'],
    ['hand', 'No printer', 'Nothing to print: each student draws a grid on paper and copies words from the board']];
  v69Kinds = function () {
    const box = el('span', 'v69seg v78seg'), cur = v78Mode(); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'How the students get their cards');
    V78MODES.forEach(([v, l, tip]) => {
      const b = v57Btn(l, 'mk-' + v, () => { if (v === cur) return; S.mk = v === 'full' ? 'print' : 'write'; S.blank = v === 'blank'; S.v57how = ''; V70DRAW = v === 'hand' ? Date.now() : 0; fresh(); save(); render();
        setTimeout(() => { const x = document.querySelector('#pCenter [data-v55="mk-' + v + '"]'); if (x) x.focus({preventScroll: true}); }, 0); });
      b.setAttribute('aria-pressed', String(v === cur)); b.title = tip; box.append(b); });
    return box;
  };
  function v78How() {   /* one line: who gets what, with the numbers of now (it was line 1 of the odds too — one line, not two) */
    const P = pool().length, k = need(), n = S.n, m = v78Mode(), few = P < k, N = m === 'blank' ? S.cards : NC();
    if (m === 'full') return few ? 'Each ' + forWhom() + ' gets a different card with the words on it.'
      : N === 1 ? 'One card from ' + P + ' words.' : N + ' different cards from ' + P + ' words, one for each ' + forWhom() + '.';
    if (m === 'blank') return few ? 'Empty grids: each student copies any ' + k + ' words.'
      : (N === 1 ? 'One empty grid' : N + ' empty grids') + '; each student copies any ' + k + ' of the ' + P + ' words.';
    return 'Each student draws a ' + n + ' × ' + n + ' grid on paper' + (hasFree() ? ', FREE in the middle,' : '') + ' and copies any ' + k + ' words from the board.';
  }

  /* ── 5. the words and the cards: how many cards from how many words, how often two win at once ── */
  const V78IN = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20];   /* «1 round in N»: the nearest of these, by ratio */
  const v78Often = p => p >= .95 ? 'every round' : p >= .7 ? 'most rounds' : p < .04 ? 'rarely'
    : 'about 1 round in ' + V78IN.reduce((a, b) => Math.abs(Math.log(b * p)) < Math.abs(Math.log(a * p)) ? b : a);
  /* 300 games of these settings, as estNow plays them (every card a random set of the words in random squares, a random order of the calls),
     with one change: game g, card s and word i always draw the same random numbers. One student more adds one card to the same games; one
     word more joins the same games. So the line follows the settings more than the dice: more words — fewer ties */
  const V78SIM = {};
  /* v78sim{ */
  const v78H = (a, b, c) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(c + 0x27d4eb2f, 0x165667b1);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return h >>> 0; };
  function v78Sim(n, free, W, st, win) {
    const m = n * n - (free ? 1 : 0); if (!W || W < m || st < 1 || W > 1000) return null;
    const key = [n, free ? 1 : 0, W, st, win].join('|'); if (V78SIM[key]) return V78SIM[key];
    const N = n * n, mid = free ? (N - 1) / 2 : -1, cells = []; for (let i = 0; i < N; i++) if (i !== mid) cells.push(i);
    const T = win === 'full' ? [cells.slice()] : win === 'corners' ? [[0, n - 1, n * (n - 1), N - 1]] : LINES(n).map(l => l.filter(i => i !== mid));
    const G = 300, when = new Int32Array(W), ks = new Int32Array(W), at = new Int32Array(N), used = new Uint8Array(N);
    let ties = 0, calls = 0;
    for (let g = 0; g < G; g++) {
      for (let i = 0; i < W; i++) ks[i] = (v78H(g, 0, i) >>> 12) * 1024 + i;   /* the calls: the words by their number for this game */
      ks.sort(); for (let r = 0; r < W; r++) when[ks[r] & 1023] = r;
      let best = 1e9, cnt = 0;
      for (let s = 0; s < st; s++) {   /* card s: the m words with the smallest numbers for this card, in squares of its own */
        for (let i = 0; i < W; i++) ks[i] = (v78H(g, 1000 + s, i) >>> 12) * 1024 + i;
        ks.sort(); used.fill(0); if (mid >= 0) used[mid] = 1;   /* a word's square is its own number for this card, the next free one if taken */
        for (let i = 0; i < m; i++) { const w = ks[i] & 1023; let c = v78H(g, 5000 + s, w) % N; while (used[c]) c = c + 1 === N ? 0 : c + 1; used[c] = 1; at[c] = when[w]; }
        let w = 1e9;   /* the call that completes this card's first winning pattern */
        for (let q = 0; q < T.length; q++) { let mx = -1; const t = T[q]; for (let k = 0; k < t.length; k++) { const v = at[t[k]]; if (v > mx) { mx = v; if (mx >= w) break; } } if (mx < w) w = mx; }
        if (w < best) { best = w; cnt = 1; } else if (w === best) cnt++;
      }
      if (cnt > 1) ties++; calls += best + 1;
    }
    return (V78SIM[key] = {ties: ties / G, calls: calls / G});
  }
  /* }v78sim */
  function v78Odds(blank) {
    const P = pool().length, N = blank ? S.cards : NC(), k = need(), e = v78Sim(S.n, hasFree(), wordsSeen(), N, S.win), box = el('div', 'v78odds');
    box.setAttribute('aria-live', 'polite');   /* how many cards from how many words is the line under the switch */
    const few = P < 1.5 * k, o = e && N > 1 ? v78Often(e.ties) : '';   /* one line: few words for the card — the same line says what helps */
    if (o) box.append(few ? el('p', 'v78o2 v78few', 'Two winners ' + o + ': add words for fewer') : el('p', 'v78o2', 'Two winners at once: ' + o));
    else if (few) box.append(el('p', 'v78few', 'Few words for ' + S.n + ' × ' + S.n + ': add words for fewer ties'));
    if (e) box.title = 'The page played 300 games with ' + N + (blank ? ' grids' : ' cards') + ' of ' + k + ' of these ' + P + ' words: in ' + Math.round(e.ties * 100) + ' % of them two or more '
      + (blank ? 'grids' : 'cards') + ' won on the same call; a round took about ' + Math.round(e.calls) + ' calls.' + (few ? ' Few words for ' + S.n + ' × ' + S.n + ': add words for fewer ties.' : '') + ' More words — longer rounds and fewer ties. More students — only more “Bingo!” at the same moment.';
    return box;
  }

  /* ── 2. Students write: the students, and the print page ── */
  function v78Kids() {   /* − 24 students + on the maker: a grid for each */
    const st = v71Many(S.cards), sm = st.querySelector('.n small'), [mi, pl] = st.querySelectorAll('button'); if (sm) sm.textContent = S.cards === 1 ? 'student' : 'students';
    st.setAttribute('aria-label', 'Students: an empty grid for each'); st.classList.add('v78st');
    mi.title = 'One student fewer'; pl.title = 'One student more — an empty grid for each'; mi.setAttribute('aria-label', 'One student fewer'); pl.setAttribute('aria-label', 'One student more');
    return st;
  }
  function v78PrintBtn(few, ok) {
    const P = pool(), k = need(), n = S.n, b = v57Btn('', 'make', () => { if (v71Short()) v71Hit([b]); else v76Open('prep'); }, 'v59make' + (few ? ' v71off' : ok ? ' quiet' : ''));
    b.append(el('span', '', 'Print empty grids →')); if (few) { b.setAttribute('aria-disabled', 'true'); b.append(v71Tag(v71More(k - P.length))); }
    b.title = few ? 'A ' + n + ' × ' + n + ' card takes ' + k + ' words, the list has ' + P.length : 'The print page: an empty grid for each student, the frame, the paper, the caller list — then Download';
    return b;
  }

  /* ── the maker: 3, 2, 5 and 1 in one pass after it is drawn ── */
  { const p0 = v62Prep; v62Prep = function () {
      p0.apply(this, arguments);
      const R = document.querySelector('#pCenter .v69m .v59r'), B = R && R.querySelector('.v69b.cards'), G = R && R.querySelector('.v69b.game'); if (!B || !G) return;
      const m = v78Mode(), P = pool(), few = P.length < need(), ok = v69Done(), N = NC();
      /* 3: the switch on a row of its own, its line under it */
      const hd = B.querySelector(':scope > .v69hd'), seg = hd && hd.querySelector('.v69seg');
      if (seg) { const how = el('p', 'v78how', v78How()); how.id = 'v78How'; how.setAttribute('aria-live', 'polite'); hd.after(how); hd.classList.add('v78hd'); }
      B.querySelectorAll(':scope > .v59sub').forEach(x => { if (/^Each student (fills|draws) it/.test(x.textContent)) x.remove(); });   /* the line above says it now */
      /* the tick of step 2 goes under Play (1) */
      const tick = B.querySelector(':scope > .v59tick'), chg = tick && tick.querySelector('[data-v55="change"]'); if (tick) tick.remove();
      /* 2: Students write — the students and «Print empty grids →»; the old «⬇ Blank cards · PDF» is gone */
      const mr = B.querySelector(':scope > .v71mr');
      if (m === 'blank' && mr) { mr.textContent = ''; mr.append(v78Kids(), v78PrintBtn(few, ok)); }
      /* 5: what the words and the cards make */
      if (mr && !few && m !== 'hand') { const o = v78Odds(m === 'blank'); if (o.childElementCount) mr.after(o); }
      /* 1: Play — the main button once the cards are there, a glow the first time, the line under it */
      const pj = G.querySelector('#v55Go');
      if (pj && ok && m !== 'hand') {
        const d = el('p', 'v78done', m === 'blank' ? '✓ Empty grids downloaded' : S.v57how === 'mark' ? '✓ Cards printed before' : '✓ ' + N + (N === 1 ? ' card' : ' cards') + ' downloaded'); d.id = 'v78Done';
        if (chg) { chg.title = 'Takes the tick off: the cards are to be made again'; d.append(' · ', chg); }
        pj.after(d);
      }
      if (pj && ok) { if (V78GLOW) { V78GLOW = false; V78GT = performance.now(); } v78Glow(pj, V78GT); }
      if (V78BAR) { V78BAR = false; V78BT = performance.now(); } v78Glow(document.querySelector('#pCenter .v69m .v70bar'), V78BT);   /* 4: the bar of the list, after «✎ Your own» */
      v69FitCard();
    }; }

  /* ── 4. «✎ Your own» on the cover: straight into the maker, the ✨ field in focus ── */
  { const o0 = v75OwnWin; v75OwnWin = function (btn) {
      if (!(btn && btn.id === 'v75OwnB') || !V62ON || live) return o0.apply(this, arguments);
      V74F = ''; railClose(); V76P = false; V78BAR = true; v63Leave();
      setTimeout(() => {
        const inp = V57AIBOX && V57AIBOX.closest('#pCenter') && V57AIBOX.querySelector('input');
        if (inp && !inp.disabled) inp.focus({preventScroll: true}); else { const o = $('v59OwnB'); if (o) o.focus({preventScroll: true}); }
        const bar = document.querySelector('#pCenter .v70bar'); if (bar && innerWidth <= 640) requestAnimationFrame(() => bar.scrollIntoView({block: 'center'}));
      }, 0);
    }; }
  { const p0 = v74Pick; v74Pick = function () {
      const box = p0.apply(this, arguments), b = box.querySelector('#v75OwnB'); if (!b) return box;
      b.removeAttribute('aria-haspopup'); b.removeAttribute('aria-expanded');
      b.title = 'Your own words: the maker opens — type a topic into ✨, or type or paste your list'; return box; }; }

  /* ── 2. the print page with empty grids ── */
  { const o0 = v76Open; v76Open = function (from) { V78E = from === 'prep' && v69Blank(); return o0.apply(this, arguments); }; }
  /* the cards of the file are empty grids: the title, the Name line, the size; no words, no number */
  { const d0 = drawCard; drawCard = function (x, k, X, Y, W, H, big) {
      if (!V76D || V72 || !v78E()) return d0.apply(this, arguments);
      V78UNDER = true;   /* «Words to copy»: under the grid, over the foot line */
      try { return d0.call(this, x, k, X, Y, W, H, big, true); } finally { V78UNDER = false; } }; }
  const v78Grid = t => String(t).replace(/\bcards (\d)/g, 'grids $1').replace(/\bcard (\d)/g, 'grid $1');
  function v78KidsShow() {
    const k = $('v78Kids'); if (!k) return; const e = v78E(); k.hidden = !e; if (!e) return;
    k.querySelector('b').textContent = S.cards; k.querySelector('[data-v55="v78minus"]').disabled = S.cards <= 2; k.querySelector('[data-v55="v78plus"]').disabled = S.cards >= 60;
  }
  function v78Kid(v) { v = Math.max(2, Math.min(60, Math.round(+v) || 0)); if (v === S.cards) return; S.cards = v; const f = $('stN'); if (f) f.value = v; save(); v76Pv(); }
  { const b0 = v76Build; v76Build = function () {
      const w = b0.apply(this, arguments), h = w.querySelector('.v76top h2'); if (!h) return w;
      /* Students in the top line: the number of grids is the number of students */
      const k = el('div', 'v78kids'), st = el('div', 'v71st'), n = el('span', 'n'); k.id = 'v78Kids'; k.hidden = true; st.setAttribute('role', 'group'); st.setAttribute('aria-label', 'Students: an empty grid for each');
      const mi = v57Btn('−', 'v78minus', () => v78Kid(S.cards - 1)), pl = v57Btn('+', 'v78plus', () => v78Kid(S.cards + 1));
      mi.setAttribute('aria-label', 'One student fewer'); pl.setAttribute('aria-label', 'One student more'); mi.title = 'One student fewer'; pl.title = 'One student more — one more grid';
      n.append(el('b', 'v59cn', String(S.cards))); st.append(mi, n, pl); k.append(el('span', 'v78kl', 'Students'), st, el('span', 'v78ka', 'a grid each'));
      h.after(k);
      /* «Words to copy» in «In the file», for the empty grids only */
      const nm = w.querySelector('#v76OptName'), nl = nm && nm.closest('label');
      if (nl) { const bk = v76Ck('v78OptBank', 'Words to copy', 'Every word of the list under the grid: each student copies any of them into the squares. Without it — a clean grid; the board shows the words', v => { S.sBank = v; }),
          pr = el('div', 'v78pair'); bk.classList.add('v78bank'); bk.hidden = true; nl.replaceWith(pr); pr.append(nl, bk); }   /* beside Name line: the panel keeps its height */
      return w; }; }
  { const p0 = v76Pv; v76Pv = function () {
      const e = v78E(), sig = e + '|' + (e && sOn('sBank'));
      if (sig !== V78PS) { V78PS = sig; V76SIG = ''; const pap = $('v77Pap'); if (pap) delete pap.dataset.k; }   /* grids ↔ cards, the words on or off: every page drawn again */
      p0.apply(this, arguments);
      const w = document.querySelector('#pCenter .v76pp'); if (!w) return; w.classList.toggle('v78e', e); v78KidsShow();
      const bk = $('v78OptBank'); if (bk) { bk.closest('label').hidden = !e; bk.checked = sOn('sBank'); }
      if (!e) return;
      const N = NC(); $('v76H').textContent = game().title + ' · ' + N + (N === 1 ? ' empty grid' : ' empty grids');
      const sum = $('v76Sum'); sum.textContent = sum.textContent.replace(' of cards, ', ' of empty grids, ').replace(/ · a card for each (pair|team) .*$/, '');
      w.querySelectorAll('#v76Pages .v76pg').forEach(f => { const c = f.querySelector('figcaption'); if (c) c.textContent = v78Grid(c.textContent); const a = f.getAttribute('aria-label'); if (a) f.setAttribute('aria-label', v78Grid(a)); });
      const dl = $('v76Dl'); if (dl) dl.title = 'An empty grid for each of the ' + N + ' students' + (v76On('v76caller') ? ', the caller list' : '') + (v76On('v76calls') ? ', the call cards' : '');
    }; }
  { const n0 = v77Nav; v77Nav = function () { n0.apply(this, arguments); if (!v78E()) return;
      const no = $('v77No'), pap = $('v77Pap'); if (no) no.textContent = v78Grid(no.textContent); if (pap && pap.getAttribute('aria-label')) pap.setAttribute('aria-label', v78Grid(pap.getAttribute('aria-label'))); }; }
  /* Download: empty grids keep the maker in «Students write»; filled cards as in v77. Either way the maker's Play glows once */
  async function v78DlGrids() {
    const m = $('v76Msg'), b = $('v76Dl'), pm = $('pdfMsg'); if (!m || !b || b.disabled) return;
    if (!window.jspdf) { m.className = 'v76msg bad'; m.textContent = 'The PDF maker did not load. Check the connection and try again.'; return; }
    b.disabled = true; m.className = 'v76msg'; m.removeAttribute('title'); m.textContent = 'Making the file…';
    try {
      const r = await v76Pdf(), name = slug() + '-' + NC() + '-empty-grids.pdf';
      pm.className = 'msg'; pm.textContent = ''; await saveFile(name, r.blob);
      const ok = pm.classList.contains('ok'), said = pm.textContent; pm.className = 'msg'; pm.textContent = '';
      if (!ok) { m.className = 'v76msg' + (/not available/.test(said) ? ' bad' : ''); m.textContent = said || 'Not saved.'; }
      else { m.className = 'v76msg ok'; m.title = said; m.textContent = '✓ Downloaded · ' + r.pages + (r.pages === 1 ? ' page, ' : ' pages, ') + (r.blob.size / 1048576).toFixed(1) + ' MB';
        markStep('print'); S.blankDl = v69Sig(); S.v57how = 'pdf'; V78GLOW = true; save(); }
    } catch (e) { m.className = 'v76msg bad'; m.textContent = 'That file could not be made. Try again.'; }
    b.disabled = v71Short(); v77PrintPlay();
  }
  { const d0 = v76Download; v76Download = async function () {
      if (v78E()) return v78DlGrids();
      await d0.apply(this, arguments); const m = $('v76Msg'); if (m && m.classList.contains('ok') && cardsInHand()) V78GLOW = true; }; }
  /* «Cards printed? ▶ Play on the board» — for the grids too */
  v77PrintPlay = function () { const r = $('v77Pr'); if (r) r.hidden = !(v78E() ? !v71Short() && S.blankDl === v69Sig() : cardsInHand()); };
