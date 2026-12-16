/* ✨ Any topic — the one AI block of every funclass.games game. v1.3, 27.11.2026 (v1.1: ready topics under the field; v1.2: write(topic) and the AI dice; v1.3: AI with a spare).
   Skeleton and laws: dizajn/2026-11-27-ii-blok-skelet.svg (author: «Да, рисуй скелет» → «Да, собирай»).
   The block only asks and says; the game owns its lines. A game gives it:
     kind   — questions | puzzles | pairs | prompts  (the proxy's POST /api/lines; funclass-games/api/posrednik.py)
     noun   — ['question', 'questions']: the button says «✨ Write 20 questions»
     count  — () => how many lines the AI may write: the lines that are not pinned and not the teacher's own (law 2)
     grade  — () => ['3-5', 'Grades 3–5']: from the game's own «Who is playing» — the block has no grade of its own (law 1)
     from   — the name of that setting, shown next to the grade
     topics — optional: ['fractions', …] or (gradeCode) => [...] — ready topics under the field; a click puts one in the field
              (the author, 27.11: «несколько на выбор возможных вариантов, что вставить сюда»). Up to 6 are shown.
     put    — (lines, topic) => an undo function or null: the game writes the lines into its list, marked ✨ (law 3)
   It returns {refresh, dropUndo, topic, write, el}: the game calls refresh() when its grade or line count changes, dropUndo() on any other edit (law 5),
   write(topic) to have the block write on that topic as if the teacher pressed the button (its own wait line and undo; the same topic again = a new set).
   FunclassAI.dice — the AI dice (author 27.11: «кубик, который берёт не из готовых вариантов, а из ИИшки»; drawn in Review Games v4.16):
   an SVG string, the frame of a die with two sparks; colour it with the marker (orange = AI). Every game takes this one drawing.
   FunclassAI.one({kind, topic, grade, avoid}) — one new line for the 🎲 of a ✨ line (law 4).
   v1.3 «ИИ с запасом» (author 27.11): «Write» asks for a spare past the lines it fills (half as many, up to 10); one() takes the next spare
   line of that topic and grade at once — no wait, no cost — and asks AI only when the spare is gone (1 line + 4 spare, ≈ $0.005).
   Every page shows the same words (section 2 of the skeleton). If the AI is not there, nothing else changes. */
(function () {
  if (window.FunclassAI) return;
  const API = '/api/lines';
  const CHECK = {questions: 'Check the answers before class.', puzzles: 'Check the answers before class.',
    pairs: 'Check the clues before class.', prompts: 'Read them before class.'};
  const AWAY = 'The AI helper is not reachable right now. Everything else works as always.';
  const FIRST = {questions: 'q', puzzles: 'q', pairs: 'w', prompts: 't'};
  const SPARE = new Map();   // kind|topic|grade → spare lines the AI wrote past what the list took
  const sKey = (kind, topic, grade) => kind + '|' + String(topic || '').trim().toLowerCase() + '|' + grade;
  const spareOf = n => Math.min(10, Math.ceil(n / 2));

  const css = document.createElement('style');
  css.textContent = `
.fcai{border:2px solid var(--marker,#d9692c);border-radius:12px;padding:12px 14px 11px;
  background:color-mix(in srgb,var(--marker,#d9692c) 9%,var(--panel,#fff));color:var(--ink,#16201c);font:14px/1.35 var(--f-text,system-ui,sans-serif);
  display:flex;flex-direction:column;gap:8px;min-width:0}
.fcai-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.fcai-h b{font-size:15px;color:var(--marker-text,#b04e16)}
.fcai-h small{font-size:12.5px;color:var(--muted,#55625c)}
.fcai-h small u{text-decoration:none;border-bottom:1px dotted currentColor;cursor:help}
.fcai-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.fcai-f input{flex:1 1 180px;min-width:0;border:1.5px solid var(--edge,#c7cfc4);border-radius:10px;padding:9px 12px;font:15px var(--f-text,system-ui,sans-serif);
  background:var(--panel,#fff);color:var(--ink,#16201c)}
.fcai-f input:focus{outline:2px solid var(--marker,#d9692c);outline-offset:1px;border-color:var(--marker,#d9692c)}
.fcai-f input:disabled{opacity:.6}
.fcai-go{border:1.5px solid var(--marker-edge,#a9501d);background:var(--marker,#d9692c);color:var(--marker-ink,#16201c);border-radius:999px;
  padding:9px 16px;font:600 14.5px/1.1 var(--f-text,system-ui,sans-serif);cursor:pointer;box-shadow:0 3px 0 var(--marker-edge,#a9501d);white-space:nowrap;
  font-variant-numeric:tabular-nums;transition:transform .08s,box-shadow .08s}
.fcai-go:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 var(--marker-edge,#a9501d)}
.fcai-go.again{background:var(--panel,#fff);color:var(--marker-text,#b04e16);border-color:var(--marker,#d9692c);box-shadow:0 3px 0 var(--marker,#d9692c)}
.fcai-go:disabled{cursor:progress;opacity:.72}
.fcai-go.none{cursor:not-allowed}
.fcai-p{margin:0;font-size:12.5px;color:var(--muted,#55625c)}
.fcai-m{margin:0;font-size:13px;min-height:0}
.fcai-m:empty{display:none}
.fcai-m.bad{color:var(--bad,#b4402c)}
.fcai-u{align-self:flex-start;border:0;background:none;padding:0;font:inherit;font-size:13px;color:var(--ink,#16201c);text-decoration:underline;cursor:pointer}
.fcai-u[hidden]{display:none}
.fcai-t{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:-2px 0 0}
.fcai-t:empty{display:none}
.fcai-t span{font-size:12.5px;color:var(--muted,#55625c);margin-right:2px}
.fcai-t button{border:1.5px solid var(--edge,#c7cfc4);background:var(--panel,#fff);color:var(--ink,#16201c);border-radius:999px;
  padding:4px 11px;font:13px/1.2 var(--f-text,system-ui,sans-serif);cursor:pointer}
.fcai-t button:hover{border-color:var(--marker,#d9692c)}
.fcai-t button[aria-pressed=true]{border-color:var(--marker,#d9692c);background:color-mix(in srgb,var(--marker,#d9692c) 18%,var(--panel,#fff));font-weight:600}
.fcai-t button:disabled{opacity:.6;cursor:progress}
.fcai-mark{color:var(--marker,#d9692c)}`;
  document.head.appendChild(css);

  async function post(body) {
    try {
      const r = await fetch(API, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      const d = await r.json().catch(() => null);
      if (!d) return {ok: false, message: AWAY};
      if (!d.ok && !d.message) d.message = AWAY;
      return d;
    } catch (e) { return {ok: false, message: AWAY}; }
  }
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function strip(mount, o) {
    const box = el('form', 'fcai'); box.noValidate = true; box.setAttribute('aria-label', 'Any topic — AI writes the lines');
    const head = el('div', 'fcai-h'), title = el('b', '', '✨ Any topic'), gl = el('small');
    head.append(title, gl);
    const row = el('div', 'fcai-f'), inp = el('input'), go = el('button', 'fcai-go');
    inp.type = 'text'; inp.maxLength = 60; inp.autocomplete = 'off'; inp.id = 'fcaiTopic' + (strip.n = (strip.n || 0) + 1);
    inp.placeholder = o.examples || 'volcanoes, fractions, Minecraft…'; inp.setAttribute('aria-label', 'The topic');
    go.type = 'submit';
    row.append(inp, go);
    const chips = el('div', 'fcai-t');
    const p = el('p', 'fcai-p', 'Any topic: a subject, a book, a game, a holiday. AI writes the lines. ' + (CHECK[o.kind] || CHECK.questions));
    const msg = el('p', 'fcai-m'); msg.setAttribute('aria-live', 'polite');
    const undo = el('button', 'fcai-u', '↶ Bring back the old lines'); undo.type = 'button'; undo.hidden = true;
    box.append(head, row, chips, p, msg, undo);
    mount.appendChild(box);

    let busy = false, last = '', undoFn = null, tick = 0;
    const n = () => Math.max(0, Math.min(30, o.count() | 0));
    const grade = () => o.grade() || ['3-5', 'Grades 3–5'];
    const keyNow = () => inp.value.trim().toLowerCase() + '|' + grade()[0] + '|' + n();
    const say = (t, bad) => { msg.textContent = t || ''; msg.className = 'fcai-m' + (bad ? ' bad' : ''); };
    function label() {
      if (busy) return;
      const k = n(), [one, many] = o.noun;
      go.classList.toggle('again', k > 0 && last === keyNow());
      go.classList.toggle('none', k === 0);
      go.textContent = k === 0 ? '✨ Write' : (last === keyNow() ? '✨ Write another ' : '✨ Write ') + (k === 1 ? '1 ' + one : k + ' ' + many);
      go.title = k === 0 ? 'Every line is pinned or yours — unpin a line or clear the list, and AI writes the rest'
        : 'AI writes ' + (k === 1 ? 'the line' : k + ' lines') + ' that are not pinned and not yours. Pinned lines and yours stay.';
      drawTopics();
      gl.textContent = '';
      gl.append('for ' + grade()[1] + ' — from ');
      const u = el('u', '', '«' + (o.from || 'Who is playing') + '»'); u.title = 'Change the grade there: the AI follows it'; gl.append(u);
    }
    let shown = '';
    function drawTopics() {
      const list = (typeof o.topics === 'function' ? o.topics(grade()[0]) : o.topics) || [];
      const key = list.join('|');
      if (key !== shown) {
        shown = key; chips.textContent = '';
        if (list.length) chips.append(el('span', '', 'Try:'));
        list.slice(0, 6).forEach(t => {
          const b = el('button', '', t); b.type = 'button';
          b.addEventListener('click', () => { inp.value = t; label(); if (msg.classList.contains('bad')) say(''); go.focus(); });
          chips.append(b);
        });
      }
      const now = inp.value.trim().toLowerCase();
      chips.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.textContent.toLowerCase() === now); b.disabled = busy; });
    }
    function dropUndo() { undoFn = null; undo.hidden = true; }
    async function write(e) {
      e.preventDefault();
      if (busy) return;
      const topic = inp.value.replace(/\s+/g, ' ').trim(), k = n();
      if (topic.length < 2) { say('Type a topic first — for example: ' + (o.examples || 'volcanoes').split(',')[0] + '.', true); inp.focus(); return; }
      if (k === 0) { say('Every line is pinned or yours. Unpin a line or clear the list, and AI writes the rest.', true); return; }
      const again = last === keyNow();
      busy = true; inp.disabled = true; go.disabled = true; go.classList.remove('again'); drawTopics();
      let s = 0; go.textContent = 'Writing… 0 s';
      say('Writing your ' + o.noun[1] + ' — 10–20 seconds. The old lines stay until the new ones come.');
      tick = setInterval(() => { s += 1; go.textContent = 'Writing… ' + s + ' s'; }, 1000);
      const d = await post({kind: o.kind, topic, grade: grade()[0], n: k, spare: spareOf(k), again});
      if (d.ok && Array.isArray(d.lines)) { SPARE.set(sKey(o.kind, topic, grade()[0]), d.lines.slice(k)); d.lines = d.lines.slice(0, k); }
      clearInterval(tick); busy = false; inp.disabled = false; go.disabled = false;
      if (!d.ok || !Array.isArray(d.lines) || !d.lines.length) { label(); say(d.message || AWAY, true); return; }
      const u = o.put(d.lines, topic);
      last = keyNow(); label();
      undoFn = typeof u === 'function' ? u : null; undo.hidden = !undoFn;
      const m = d.lines.length;
      say(m + ' ' + (m === 1 ? o.noun[0] : o.noun[1]) + ' about “' + topic + '” — yours now. ' + (CHECK[o.kind] || CHECK.questions));
    }
    box.addEventListener('submit', write);
    inp.addEventListener('input', () => { label(); if (msg.classList.contains('bad')) say(''); });
    undo.addEventListener('click', () => { if (undoFn) undoFn(); dropUndo(); last = ''; label(); say('The old lines are back.'); });
    label();
    function writeOn(t) { if (busy) return false; inp.value = String(t || '').slice(0, 60); label(); write({preventDefault() {}}); return true; }
    return {refresh: label, dropUndo, topic: () => inp.value.trim(), write: writeOn, el: box};
  }

  /* one new line for the 🎲 of a ✨ line: the same topic, the same grade, not like the lines already there */
  async function one(o) {
    const f = FIRST[o.kind] || 'q', key = sKey(o.kind, o.topic, o.grade);
    const avoid = (o.avoid || []).map(x => String(x).slice(0, 90)), have = new Set(avoid.map(x => x.trim().toLowerCase()));
    const fresh = () => (SPARE.get(key) || []).filter(r => !have.has(String(r[f] || '').trim().toLowerCase()));
    let left = fresh();
    if (left.length) { SPARE.set(key, left.slice(1)); return {ok: true, line: left[0], spare: true}; }   // from the spare: at once
    const d = await post({kind: o.kind, topic: o.topic, grade: o.grade, n: 1, spare: 4,
      avoid: avoid.concat((SPARE.get(key) || []).map(r => String(r[f] || '').slice(0, 90))).slice(0, 40)});
    if (!d.ok || !Array.isArray(d.lines) || !d.lines[0]) return {ok: false, message: d.message || AWAY};
    SPARE.set(key, d.lines.slice(1));
    return {ok: true, line: d.lines[0]};
  }

  const dice = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="6" fill="none" stroke="currentColor" stroke-width="2.6"/>'
    + '<path d="M13.5 8.5Q14.4 16.1 22 17Q14.4 17.9 13.5 25.5Q12.6 17.9 5 17Q12.6 16.1 13.5 8.5Z" fill="currentColor"/>'
    + '<path d="M21.5 5.5Q21.9 9.6 26 10Q21.9 10.4 21.5 14.5Q21.1 10.4 17 10Q21.1 9.6 21.5 5.5Z" fill="currentColor"/></svg>';
  window.FunclassAI = {strip, one, dice, spareLeft: (kind, topic, grade) => (SPARE.get(sKey(kind, topic, grade)) || []).length, version: '1.3'};
})();
