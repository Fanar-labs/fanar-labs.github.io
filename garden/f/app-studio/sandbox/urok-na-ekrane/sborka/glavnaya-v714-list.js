/* ── v7.14 (29.11): the shared sheet of lines — Four corners «Opinion» and Would you rather (map of the teacher's inputs, step 1
   dizajn/2026-11-29-karta-vhodov.md; skeleton dizajn/2026-11-29-utverzhdeniya-skelet.svg; take/change table dizajn/2026-11-29-utverzhdeniya-beru-menyayu.md,
   author: «Да, с главной»). The board stays a board, the sheet stands beside it (author on the skeleton: «доска остается доской, а редактор вокруг…
   мне прям нравится его легкость»): it takes the place of the feed while the teacher writes; the line under the mouse is on the board.
   Four corners gets its third way to play, and the choice is in view, not hidden in the goal Review (rule «one control — one place»). ── */
{
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const bandK = () => st.grade === '612' ? 'teens' : 'kids';
  const R1 = a => a.map(t => ({t}));
  /* ready statements for «Opinion»: written for this page 29.11 — real opinions with reasons on both sides, nothing that singles out a group */
  const OPS = {
    kids: [
      {name: 'School life', rows: R1(['Recess should be longer', 'Homework helps you learn', 'Every class should have a pet', 'School should start later',
        'Kids should pick their own seats', 'Field trips teach more than books', 'School uniforms are a good idea', 'Every school day should end with a game',
        'Reading is more fun than TV', 'Kids should help make the class rules'])},
      {name: 'Animals', rows: R1(['Dogs are better pets than cats', 'Every family should have a pet', 'Zoos are good for animals', 'Sharks are more cool than scary',
        'Spiders are our friends', 'Wild animals should never be pets', 'Bugs are interesting', 'Fish are boring pets',
        'Dinosaurs were cooler than animals today', 'Kids should take care of a class plant'])},
      {name: 'Food & fun', rows: R1(['Pizza is the best food', 'Summer is better than winter', 'Playing outside beats video games', 'Books are better than movies',
        'Vegetables can be tasty', 'Rainy days are fun', 'Board games are better than video games', 'Ice cream is good in winter',
        'Weekends should be three days long', 'Breakfast is the best meal of the day'])}],
    teens: [
      {name: 'School life', rows: R1(['Phones should be allowed in class', 'Homework should be banned', 'School should start at 10', 'Grades show what you really learned',
        'Every student should learn to cook', 'Group projects are better than working alone', 'School uniforms should be required', 'A four-day school week is better',
        'Online classes are as good as real ones', 'Students should grade their teachers'])},
      {name: 'Tech', rows: R1(['Social media does more good than harm', 'Kids under 13 should not have phones', 'AI will make school better', 'Video games teach real skills',
        'Robots will do most jobs one day', 'Screen time limits are a good idea', 'Everyone should learn to code', 'Paper books beat e-books',
        'Online friends are real friends', 'Self-driving cars will be safer than people'])},
      {name: 'Food & fun', rows: R1(['Pineapple belongs on pizza', 'Breakfast for dinner is the best dinner', 'Summer break is too long', 'Movies are better at home than in a cinema',
        'Cooking is a skill everyone needs', 'Cats are better than dogs', 'Mornings are better than nights', 'Music is better live',
        'Traveling beats staying home', 'Being early is better than being on time'])}]};
  const PAIRS = q => q.map(([a, b]) => ({a, b}));
  const MODE = window.FC_MODE;   /* declared before isReview() by the builder: {fc: '' | 'sit' | 'op' | 'ad'} */
  const STMT = {
    'four-corners': {kind: 'opinions', cols: [{k: 't', ph: 'Type a statement…', max: 90}], title: 'Statements', noun: ['statement', 'statements'],
      key: 'funclass-lines-four-corners', examples: 'recess, zoos, homework', on: () => cMode(cur) === 'op',
      topics: () => bandK() === 'teens' ? ['social media', 'school rules', 'sports', 'the future'] : ['recess', 'animals', 'the school day', 'screen time'],
      ready: () => OPS[bandK()]},
    'would-you-rather': {kind: 'choices', cols: [{k: 'a', ph: 'this side', max: 60}, {k: 'b', ph: 'that side', max: 60}], join: 'or', title: 'Would you rather…',
      noun: ['question', 'questions'], key: 'funclass-lines-would-you-rather', examples: 'the water cycle, space, plant cells', on: () => true,
      topics: () => ['space', 'the ocean', 'superpowers', 'food'],
      ready: () => { const b = bandK(), out = [{name: 'Everyday', rows: PAIRS(WYR[b])}];
        if (st.hol && HWYR[st.hol]) out.unshift({name: HNAME[st.hol], rows: PAIRS(HWYR[st.hol][b])});
        return out; }}};
  const S = () => cur && STMT[cur.id] && STMT[cur.id].on() ? STMT[cur.id] : null;
  const own = rs => rs.some(r => r.y || r.p || r.ai);
  /* the teacher's list lives in this browser (like the words, funclass-mywords); while it is only a ready set, the ready set of now is used —
     so a new grade or a holiday changes it, and nothing of the teacher's is lost */
  function stored(s) { try { const d = JSON.parse(ls.get(s.key) || 'null'); return d && Array.isArray(d.rows) && own(d.rows) ? d : null; } catch (e) { return null; } }
  function lines(s) { const d = stored(s); if (d) return d.rows.filter(r => s.cols.some(c => String(r[c.k] || '').trim())); const r0 = s.ready()[0]; return r0 ? r0.rows : []; }
  const gradeAI = () => ({k2: ['K-2', 'Grades K–2'], 35: ['3-5', 'Grades 3–5'], 612: ['6-8', 'Grades 6–12']}[st.grade] || ['3-5', 'Grades 3–5']);

  /* what the class sees: one line on the board — in the sheet (the line under the mouse) and on the projector */
  const AGREE = ['Strongly agree', 'Agree', 'Disagree', 'Strongly disagree'];
  function faceHTML(g, r, i, n) {
    const of = n > 1 ? '<small class="of">' + (i + 1) + ' of ' + n + '</small>' : '';   /* stands at the right of the first line */
    if (g.id === 'four-corners') return '<div class="colw op"><div class="say">' + esc(r.t || '…') + of + '</div><div class="corners op">' +
      AGREE.map(x => '<i>' + x + '</i>').join('') + '</div><p class="pwhy">One from each corner: why?</p></div>';
    return '<div class="colw"><div class="say">Would you rather…' + of + '</div><div class="wyr"><div>' + esc(r.a || '…') + '<small>← this side of the room</small></div><div>' +
      esc(r.b || '…') + '<small>that side of the room →</small></div></div></div>';
  }

  /* ── the mode of Four corners: three ways, all in view, at the main button ── */
  const MODES = [['sit', 'Sit down', 'The board rolls a corner — that corner sits down. The last one standing wins'],
    ['op', 'Agree–disagree', 'A statement on the board. Everyone walks to the corner that says what they think — then tells why'],
    ['ad', 'A–D answers', 'Every corner is an answer. Read a question with four answers — the class walks to the right one']];
  $('goBtn').insertAdjacentHTML('beforebegin', '<span class="hseg cmode" id="cMode" role="group" aria-label="How to play Four corners" hidden>' +
    MODES.map(([m, l, t]) => '<button type="button" data-m="' + m + '" aria-pressed="false" title="' + t + '">' + l + '</button>').join('') + '</span>');
  $('cMode').querySelectorAll('button').forEach(b => b.onclick = () => { if (sheet) closeSheet(); MODE.fc = b.dataset.m; schKey = ''; draw(); });

  /* ── the sheet beside the board ── */
  const TOOL = $('board').closest('.tool');
  $('bTable').insertAdjacentHTML('afterend', '<aside class="bsheet" id="bSheet" aria-label="The lines of this game"></aside>');
  $('bPlay').insertAdjacentHTML('afterend', '<div class="play face" id="bFace" aria-live="polite"></div>');
  let sheet = null, sheetFor = '', faceI = 0;
  function showFace(i) {
    const s = S(); if (!s || !sheet) return; const rs = sheet.rows(); faceI = Math.max(0, Math.min(i, rs.length - 1));
    $('bFace').innerHTML = rs.length ? faceHTML(cur, rs[faceI], faceI, rs.length) : '<div class="colw"><div class="say">Your first ' + s.noun[0] + ' goes here.</div></div>';
  }
  function goText(s, n) { return '▶ Play ' + (n === 1 ? 'this ' + s.noun[0] : 'these ' + n + ' ' + s.noun[1]); }
  function openSheet() {
    const s = S(); if (!s) return;
    const box = $('bSheet'); box.textContent = ''; TOOL.classList.add('sheeting');   /* in view first: the lines measure their height */
    const done = document.createElement('button'); done.type = 'button'; done.className = 'sdone'; done.textContent = '✓ Done';
    done.title = 'Close the sheet — your lines stay in this browser'; done.onclick = closeSheet;
    const d = stored(s), r0 = s.ready()[0];
    sheet = FunclassSheet.mount(box, {cols: s.cols, join: s.join, title: s.title, noun: s.noun, head: done, max: 30,
      rows: d ? d.rows : r0 ? r0.rows : [], from: d ? d.from : r0 ? r0.name : '', ready: s.ready,
      ai: {kind: s.kind, from: 'Grade', grade: gradeAI, topics: s.topics, examples: s.examples},
      change: (rows, from) => { ls.set(s.key, JSON.stringify({rows, from})); const n = rows.length; $('goBtn').textContent = n ? goText(s, n) : '✎ Write one first';
        $('goBtn').disabled = !n; showFace(faceI); },
      focus: i => showFace(i)});
    sheetFor = cur.id; faceI = 0; TOOL.classList.add('sheeting'); board.classList.add('facing'); showFace(0);
    const n = sheet.rows().length; $('goBtn').textContent = n ? goText(s, n) : '✎ Write one first'; $('goBtn').disabled = !n;
    if (window.innerWidth <= 900) box.scrollIntoView({behavior: 'smooth', block: 'nearest'});
  }
  function closeSheet() {
    sheet = null; sheetFor = ''; TOOL.classList.remove('sheeting'); board.classList.remove('facing'); $('bSheet').textContent = ''; $('bFace').innerHTML = '';
    $('goBtn').disabled = false; draw();
  }
  const go6 = $('goBtn').onclick;
  $('goBtn').onclick = () => { const s = S(); if (!s) return go6(); if (!sheet) return openSheet(); const keep = cur; closeSheet(); cur = keep; openLive(); };

  /* the projector plays the teacher's lines; the holiday dress of v7.1 gives its pairs as the first ready set, so it is not lost */
  const pb14 = playBoard;
  playBoard = function (g) {
    pb14(g); const s = STMT[g.id]; if (!s || !s.on()) return;
    const L = lines(s); if (!L.length) return; const P = $('bPlay'); let i = 0;
    const show = () => { P.innerHTML = faceHTML(g, L[i % L.length], i % L.length, L.length); };
    show(); btn('tAct', g.id === 'four-corners' ? 'Next statement →' : 'Next question →', () => { i++; show(); });
  };

  let lastGoal = st.goal;
  const draw14 = draw;
  draw = function () {
    if (st.goal !== lastGoal) { lastGoal = st.goal; MODE.fc = ''; }
    draw14.apply(this, arguments);
    const g = cur, fc = !!g && g.id === 'four-corners' && !board.classList.contains('live');
    $('cMode').hidden = !fc;
    if (fc) $('cMode').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === cMode(g))));
    if (sheet && (!g || g.id !== sheetFor || !S())) { sheet = null; sheetFor = ''; TOOL.classList.remove('sheeting'); board.classList.remove('facing'); $('bSheet').textContent = ''; $('bFace').innerHTML = ''; $('goBtn').disabled = false; }
    const s = S();
    if (s && !board.classList.contains('live')) {
      if (sheet) { board.classList.add('facing'); const n = sheet.rows().length; $('goBtn').textContent = n ? goText(s, n) : '✎ Write one first'; if (sheet) sheet.refresh(); }
      else { $('goBtn').textContent = '✎ Make the game →'; $('goBtn').title = 'Pick ready ' + s.noun[1] + ', write them on any topic or type your own — beside the board, then play'; }
    }
  };
  draw();
}
