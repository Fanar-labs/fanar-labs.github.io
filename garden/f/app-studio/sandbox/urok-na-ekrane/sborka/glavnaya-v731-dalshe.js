/* ── v7.31 (02.12): the game remembers where the class stopped — «▶ Go on». Rule 32 of the common rules (the author on Review Games
   v4.28: «go on это хорошо, то есть он запоминает игру… если мы открыли ее и там начали играть и свернули, то мы можем нажать на go on
   и продолжить игру. Это удобно»; sent by the hub of the home page). A game that goes by steps — Would you rather, Four corners
   Agree–disagree and A–D, Hot seat, Charades, Pictionary — keeps its place when the projector closes (Close, Esc): the line it stood
   on, the order of the words, «Guessed», the team scores, the clock. The main button then says «▶ Go on» and opens the game there;
   above it, a line says what is kept — «A game is on: question 5 of 8 · 4:10 left · ↻ Start over» (asks «Sure?» like Start over on
   the board). Sit down (the die) and Scattergories (a new letter each round) have no steps — nothing to go on with.
   With the sheet open, its «▶ Go on» plays the lines from there; with the sheet closed (‹ Other games), the main button says «▶ Go on»
   too and goes straight into the game. Kept for this visit of the page; a reload starts fresh. ── */
const FC31 = {saved: {}, going: null, i: 0, n: 0};
{
  const KEY = g => g.id + (g.id === 'four-corners' ? '·' + cMode(g) : '');
  const STEP = g => !!g && !g.our && (g.play === 'hotseat' || g.play === 'secret' || g.play === 'wyr' || (g.id === 'four-corners' && cMode(g) !== 'sit'));
  FC31.has = g => STEP(g) && !!FC31.saved[KEY(g)];
  const full = g => minutesOf(g) * 60;
  const deckNow = () => { try { return deck().join('\n'); } catch (e) { return ''; } };

  /* (1) leaving the projector keeps the place — when anything has moved */
  const cl31 = closeLive;
  closeLive = function () {
    const g = cur;
    if (STEP(g) && board.classList.contains('live')) {
      const moved = FC31.i > 0 || got > 0 || score[0] + score[1] > 0 || wi > 0 || left < full(g) - 1;
      if (moved) FC31.saved[KEY(g)] = {i: FC31.i, n: FC31.n, words: words.slice(), wi, got, score: score.slice(), left: Math.max(0, left), deck: deckNow()};
    }
    FC31.closing = true;   /* v7.25 presses the main button to bring the sheet back — that press opens the sheet, not the game */
    try { return cl31.apply(this, arguments); } finally { FC31.closing = false; FC31.relabel(); }
  };
  $('tClose').onclick = closeLive;   /* v7.25 bound its own closeLive here; the Escape key and leaving full screen call it by name */

  /* the sheet closed (‹ Other games, then the game again): the main button goes on with the game, not into the sheet.
     With the sheet open, «▶ Go on» there plays its lines as before (goText below). */
  const sheetOpen = () => board.closest('.tool').classList.contains('sheeting');
  const back = g => FC31.has(g) && !board.classList.contains('live') && !sheetOpen() && !FC31.closing;
  const go31 = $('goBtn').onclick;
  $('goBtn').onclick = function () { if (back(cur)) return openLive(); return go31.apply(this, arguments); };

  /* (2) «▶ Go on» opens it there: the words in the same order, the scores, the clock as it stood (paused) */
  const ol31 = openLive;
  openLive = function () {
    const g = cur, s = STEP(g) && FC31.saved[KEY(g)];
    FC31.i = 0; FC31.going = s || null;
    if (s) {
      if (s.deck === deckNow()) { words = s.words.slice(); wi = s.wi; } else { words = deck().slice().sort(() => Math.random() - .5); wi = 0; }
      got = s.got; score = s.score.slice();
    }
    try { return ol31.apply(this, arguments); } finally { FC31.going = null; }
  };
  FC31.clock = g => {   /* called by openLive right after resetClock */
    const s = FC31.going; if (!s) return;
    left = s.left; $('bTime').textContent = fmt(left);
    if (left <= 0) board.classList.add('over'); else if (left < full(g)) $('tRun').textContent = '▶ Go on';
  };

  /* (3) the line above the main button: what is kept, and how to start over */
  const foot = $('bFoot'), line = document.createElement('p');
  line.className = 'goon'; line.id = 'goOn'; line.hidden = true; line.setAttribute('aria-live', 'polite');
  foot.insertBefore(line, $('goBtn'));
  const what = (g, s) => {
    const parts = [];
    if (g.play === 'hotseat') parts.push(s.got + ' guessed');
    else if (g.play === 'secret') parts.push('Team A ' + s.score[0] + ' · Team B ' + s.score[1]);
    else if (s.n) parts.push((g.id === 'four-corners' && cMode(g) !== 'ad' ? 'statement ' : 'question ') + (s.i % s.n + 1) + ' of ' + s.n);
    if (s.left > 0 && s.left < full(g) - 1) parts.push(fmt(s.left) + ' left'); else if (s.left <= 0) parts.push('time is up');
    return parts.join(' · ');
  };
  let sure = 0;
  const paint = () => {
    const g = cur, s = g && FC31.saved[KEY(g)];
    const on = !!s && STEP(g) && !board.classList.contains('live') && $('goBtn').textContent === '▶ Go on';
    line.hidden = !on; if (!on) return;
    line.innerHTML = '<span class="goont"><span class="goonp">A game is on: </span>' + what(g, s) + '</span> <button type="button" class="goonx">↻ Start over</button>';
    line.querySelector('button').onclick = e => {
      const b = e.currentTarget;
      if (!sure) { b.textContent = 'Sure? ↻'; b.classList.add('sure'); sure = setTimeout(() => { sure = 0; paint(); }, 5000); return; }
      clearTimeout(sure); sure = 0; delete FC31.saved[KEY(g)]; draw();
    };
  };
  const draw31 = draw;
  FC31.relabel = () => {
    if (back(cur)) { $('goBtn').textContent = '▶ Go on'; $('goBtn').title = 'Go on with the game where the class stopped'; $('goBtn').disabled = false; }
    clearTimeout(sure); sure = 0; paint();
  };
  draw = function () { draw31.apply(this, arguments); FC31.relabel(); };
}
