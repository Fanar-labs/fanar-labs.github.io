/* AI for the Jeopardy maker — a separate script, so the page itself is not changed while other sessions work on it.
   The dev proxy (funclass-games/api/posrednik.py --dev --static <this folder>) adds it to jeopardy-maker-*.html on the fly.
   Two places: «Make a board on a topic» in «My own questions», and «🎲 AI question» under the square editor.
   The board goes through the page's own «Paste a list → Build the board», so the teacher sees every line and can fix it.
   Model, limits and the daily cap live on the server; the page sends only a topic and a grade. v0.1, 26.11.2026 */
(function () {
  const $ = id => document.getElementById(id);
  if (!$('paneWrite') || !$('editor')) return;
  const GRADES = [['K-2', 'Grades K–2'], ['3-5', 'Grades 3–5'], ['6-8', 'Grades 6–8'], ['9-12', 'Grades 9–12']];
  const css = document.createElement('style');
  css.textContent = '.ii .row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ii select.txt{width:100%}' +
    '.ii .msg{font-size:13px;line-height:1.35}.ii-t{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ii-t .msg{font-size:13px}' +
    '.pill.ii-go:disabled{opacity:.6;cursor:progress}';
  document.head.appendChild(css);

  /* the board box — under «Ready board · Paste a list» */
  const box = document.createElement('div');
  box.className = 'box2 ii'; box.id = 'iiBox';
  box.innerHTML = '<div class="bh"><span>✨ Make a board on a topic</span></div>' +
    '<label class="lbl" for="iiTopic">What is your class learning?<input class="txt" id="iiTopic" type="text" maxlength="60" placeholder="e.g. Volcanoes, Fractions, Ancient Egypt" autocomplete="off"></label>' +
    '<label class="lbl" for="iiGrade">Grade<select class="txt" id="iiGrade">' + GRADES.map(g => '<option value="' + g[0] + '">' + g[1] + '</option>').join('') + '</select></label>' +
    '<div class="row"><button class="pill small ii-go" type="button" id="iiGo" title="AI writes 25 questions and a final one on your topic; your own questions will be replaced">Make the board</button>' +
    '<span class="msg" id="iiMsg" aria-live="polite"></span></div>' +
    '<p class="why">AI writes the questions. Read the answers before class — you can fix any square.</p>';
  const rrow = $('paneWrite').querySelector('.rrow');
  rrow.parentNode.insertBefore(box, rrow.nextSibling);

  /* the grade: from the address the home page gives (?grade=), else from «Who is playing» */
  const fromUrl = {k2: 'K-2', 35: '3-5', 68: '6-8', 912: '9-12'}[new URLSearchParams(location.search).get('grade')];
  const who = ($('rv-who') && $('rv-who').textContent || '').toLowerCase();
  $('iiGrade').value = fromUrl || (who.startsWith('kids') ? '3-5' : who.startsWith('adults') ? '9-12' : '6-8');

  async function post(path, body) {
    try {
      const r = await fetch('/api/' + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      const d = await r.json().catch(() => ({}));
      if (!d.ok && !d.message) d.message = 'The AI helper is not reachable right now. Everything else works as always.';
      return d;
    } catch (e) {
      return {ok: false, message: 'The AI helper is not reachable right now. Everything else works as always.'};
    }
  }
  function say(id, text, kind) { const m = $(id); m.className = 'msg' + (kind ? ' ' + kind : ''); m.textContent = text; }
  const line = s => String(s).replace(/[|\t\r\n]+/g, ' ').trim();

  let lastKey = '', topicUsed = '';
  $('iiGo').addEventListener('click', async () => {
    const topic = $('iiTopic').value.trim(), grade = $('iiGrade').value;
    if (topic.length < 2) { say('iiMsg', 'Type a topic first.', 'bad'); $('iiTopic').focus(); return; }
    const key = topic.toLowerCase() + '|' + grade, again = key === lastKey;
    const btn = $('iiGo'); btn.disabled = true;
    let s = 0; say('iiMsg', 'Making your board… it takes 10–20 seconds.');
    const tick = setInterval(() => { s += 1; say('iiMsg', 'Making your board… ' + s + ' s'); }, 1000);
    const d = await post('board', {topic, grade, again});
    clearInterval(tick); btn.disabled = false;
    if (!d.ok) { say('iiMsg', d.message, 'bad'); return; }
    lastKey = key; topicUsed = topic;
    const rows = [];
    d.cats.forEach(c => c.tiles.forEach(t => rows.push([c.name, t.q, t.a].map(line).join(' | '))));
    if (d.fin) rows.push(['Final', d.fin.cat || 'Final', d.fin.q, d.fin.a].map(line).join(' | '));
    if ($('paster').hidden) $('pasteBtn').click();
    $('pasteTxt').value = rows.join('\n');
    $('buildBtn').click();
    /* «Build the board» does not refill the square editor (it keeps the old board's square on screen) — step there and back */
    if (!$('editor').hidden) { $('edNext').click(); $('edPrev').click(); }
    btn.textContent = 'Make another board';
    /* the title stays the page's own: «Paste a list» carries no title (to change when the AI moves into the page itself) */
    say('iiMsg', 'The board is ready. Read the answers before class.', 'ok');
  });
  $('iiTopic').addEventListener('input', () => { $('iiGo').textContent = 'Make the board'; });
  $('iiGrade').addEventListener('change', () => { $('iiGo').textContent = 'Make the board'; });
  $('iiTopic').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('iiGo').click(); } });

  /* one square: under the editor — the category and the points come from the square the teacher is on */
  const t = document.createElement('div');
  t.className = 'ii-t ii';
  t.innerHTML = '<button class="pill small ii-go" type="button" id="iiTile" title="AI writes a question and an answer for this square, from its category and points">🎲 AI question</button>' +
    '<span class="msg" id="iiTileMsg" aria-live="polite"></span>';
  $('edWhy').parentNode.insertBefore(t, $('edWhy').nextSibling);
  const made = {};   // questions this script already gave per category — so the next one is different
  $('iiTile').addEventListener('click', async () => {
    const cat = $('edCat').value.trim(), where = $('edWhere').textContent;
    const topic = $('iiTopic').value.trim() || topicUsed || ($('pTitle') && $('pTitle').textContent.trim()) || cat;
    if (!cat) { say('iiTileMsg', 'Name the category first.', 'bad'); $('edCat').focus(); return; }
    const pts = parseInt((where.split('·').pop() || '').replace(/\D/g, ''), 10);
    const base = (($('rv-pts') && $('rv-pts').textContent) || '').trim().startsWith('200') ? 200 : 100;
    const level = where.startsWith('★') ? 5 : Math.min(5, Math.max(1, Math.round((pts || 300) / base)));
    const k = cat.toLowerCase(), avoid = (made[k] || []).concat($('edQ').value.trim() ? [$('edQ').value.trim()] : []).slice(-6);
    const btn = $('iiTile'); btn.disabled = true; say('iiTileMsg', 'Writing…');
    const d = await post('tile', {topic, grade: $('iiGrade').value, category: cat, level, avoid});
    btn.disabled = false;
    if (!d.ok) { say('iiTileMsg', d.message, 'bad'); return; }
    (made[k] = made[k] || []).push(d.q);
    $('edQ').value = d.q; $('edQ').dispatchEvent(new Event('input', {bubbles: true}));
    $('edA').value = d.a; $('edA').dispatchEvent(new Event('input', {bubbles: true}));
    say('iiTileMsg', 'Done. Read the answer — click again for another one.', 'ok');
  });
  /* the message belongs to one square */
  ['edPrev', 'edNext'].forEach(id => $(id).addEventListener('click', () => say('iiTileMsg', '')));
  document.getElementById('gv').addEventListener('click', () => say('iiTileMsg', ''));
})();
