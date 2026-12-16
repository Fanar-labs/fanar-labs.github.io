/* ✎ The sheet of lines — the one editor of a game's material on funclass.games. v1.0, 29.11.2026.
   Born on the home page (v7.14) for the shared «Statements» editor: Four corners «Opinion» and Would you rather (map of the teacher's inputs,
   dizajn/2026-11-29-karta-vhodov.md; skeleton dizajn/2026-11-29-utverzhdeniya-skelet.svg; take/change table dizajn/2026-11-29-utverzhdeniya-beru-menyayu.md).
   Author 29.11: «один редактор» for the three kinds of a line; on the skeleton: «доска остается доской, а редактор вокруг… нравится его легкость».
   The list itself is the master design of Classroom Bingo (dizajn/2026-11-28-master-dizajn-bingo.md, principles 1–3):
   - lines are text on rulers, no boxes; you edit right in the line; there is no window — the list is always in view;
   - a ready set, ✨ any topic (ii-blok.js) or your own typing; a line you typed or changed is yours: ready sets, ✨ and 🎲 leave it alone;
   - each line: 📌 keep (ready sets, ✨ and 🎲 leave it alone) · 🎲 another line like it, at once · × out; ✨ marks a line the AI wrote, until you edit it;
   - the mouse on a line shows that line on the board (the host draws it: onFocus).
   Each game keeps its own list (the shape of a line differs: «you have a pet» vs «Has a pet»); this file is the common look and code.

   FunclassSheet.mount(el, o) → {rows, set, focus, refresh, el}
     o.cols   — [{k: 't', ph: 'Type a statement…', max: 90}] · or two: [{k: 'a', …}, {k: 'b', …}], with o.join between them ('or')
     o.title  — 'Statements' · o.noun — ['statement', 'statements']
     o.rows   — the starting lines: [{t: '…'} | {a, b}, ai?: topic, p?: 1 (kept), y?: 1 (yours)]; o.from — the name of the ready set they came from
     o.ready  — () => [{name, rows: [...]}]: the ready sets for now (grade, holiday) · o.max — the most lines (30)
     o.ai     — {kind, from, grade: () => ['3-5', 'Grades 3–5'], topics: () => [...], examples} — the ✨ block; left out → no ✨ row
     o.change — (rows, from) => {} on every change (the host saves) · o.focus — i => {} the line under the mouse or the caret
     o.head   — optional element put at the right of the title (the host's own button, e.g. «✓ Done») */
(function () {
  if (window.FunclassSheet) return;
  const css = document.createElement('style');
  css.textContent = `
.fcs{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0;color:var(--ink,#16201c);font:14px/1.35 var(--f-text,Inter,system-ui,sans-serif)}
.fcs-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.fcs-h b{font:800 19px/1.15 var(--f-display,var(--f-text,Inter,sans-serif));letter-spacing:-.01em}
.fcs-h small{font:600 12.5px/1.2 var(--f-text,Inter,sans-serif);color:var(--muted,#55625c);flex:1}
.fcs-r{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.fcs-r>span{font:700 12.5px/1.2 var(--f-text,Inter,sans-serif);color:var(--muted,#55625c);margin-right:2px}
.fcs-r button{border:1.5px solid var(--ink,#16201c);background:transparent;color:var(--ink,#16201c);border-radius:4px;padding:4px 10px;
  font:700 12.5px/1.2 var(--f-text,Inter,sans-serif);cursor:pointer}
.fcs-r button[aria-pressed=true]{background:var(--ink,#16201c);color:var(--paper,#fffdf7)}
.fcs-r button:focus-visible,.fcs-l button:focus-visible{outline:2px solid var(--marker,#d9692c);outline-offset:2px}
.fcs-l{list-style:none;margin:0;padding:0;overflow:auto;min-height:0;flex:1;counter-reset:fcs}
.fcs-l li{display:grid;grid-template-columns:22px 16px minmax(0,1fr) auto;align-items:center;gap:2px 4px;padding:3px 4px 3px 2px;border-radius:5px;
  counter-increment:fcs}
.fcs-l li::before{content:counter(fcs);font:700 11.5px/1 var(--f-text,Inter,sans-serif);color:var(--muted,#55625c);text-align:right;padding-right:4px}
.fcs-l li.new::before{content:'+';font-size:14px}
.fcs-l li.on{background:color-mix(in srgb,var(--marker,#d9692c) 13%,transparent)}
.fcs-l .mk{font-size:11.5px;color:var(--marker,#d9692c);text-align:center}
.fcs-l .tx{display:flex;align-items:center;gap:6px;min-width:0;border-bottom:1px solid color-mix(in srgb,var(--ink,#16201c) 22%,transparent)}
.fcs-l .tx i{font:italic 600 12px/1 var(--f-text,Inter,sans-serif);color:var(--muted,#55625c);flex:none}
.fcs-l textarea{flex:1;min-width:0;border:0;background:transparent;padding:5px 0 4px;font:600 14.5px/1.3 var(--f-text,Inter,sans-serif);color:inherit;resize:none;overflow:hidden;display:block;height:auto}
.fcs-l textarea:focus{outline:none}
.fcs-l .tx.two{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:6px}.fcs-l .tx.two textarea:first-of-type{grid-column:1/-1;padding-bottom:1px}
.fcs-l .tx.two textarea:last-of-type{padding-top:1px}
.fcs-l li:focus-within .tx{border-bottom-color:var(--marker,#d9692c)}
.fcs-l li.new textarea{font-weight:500}
.fcs-l textarea::placeholder{color:var(--muted,#55625c);opacity:.85}
.fcs-l .bt{display:flex;gap:0}
.fcs-l .bt button{width:26px;height:26px;border:0;background:none;border-radius:5px;cursor:pointer;display:grid;place-items:center;font-size:13.5px;color:var(--ink,#16201c);padding:0}
.fcs-l .bt button:hover{background:color-mix(in srgb,var(--ink,#16201c) 8%,transparent)}
.fcs-l .bt .pin{opacity:.25}.fcs-l .bt .pin[aria-pressed=true]{opacity:1}
.fcs-l .bt .die svg{width:17px;height:17px}.fcs-l li[data-ai] .bt .die{color:var(--marker,#d9692c)}
.fcs-l .bt .die:disabled{opacity:.4;cursor:progress}
.fcs-l li.new .bt{visibility:hidden}
.fcs-m{margin:0;font:600 12.5px/1.35 var(--f-text,Inter,sans-serif);color:var(--muted,#55625c);min-height:1.35em}
.fcs-m.bad{color:var(--bad,#b4402c)}`;
  document.head.appendChild(css);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const DIE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="none" stroke="currentColor" stroke-width="2"/>'
    + '<circle cx="8.3" cy="8.3" r="1.6" fill="currentColor"/><circle cx="15.7" cy="15.7" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>';

  function mount(host, o) {
    const cols = o.cols, K = cols.map(c => c.k), max = o.max || 30, [one, many] = o.noun;
    const key = r => K.map(k => String(r[k] || '').trim().toLowerCase()).join('|');
    const filled = r => K.some(k => String(r[k] || '').trim());
    let rows = (o.rows || []).filter(filled).map(r => Object.assign({}, r)), from = o.from || '', on = -1;
    const box = el('div', 'fcs'), head = el('div', 'fcs-h'), title = el('b', '', o.title), note = el('small');
    head.append(title, note); if (o.head) head.append(o.head);
    const ready = el('div', 'fcs-r'), aiMount = el('div'), list = el('ol', 'fcs-l'), msg = el('p', 'fcs-m'); msg.setAttribute('aria-live', 'polite');
    box.append(head, ready, aiMount, list, msg); host.appendChild(box);
    const free = r => !r.p && !r.y;
    const say = (t, bad) => { msg.textContent = t || ''; msg.className = 'fcs-m' + (bad ? ' bad' : ''); clearTimeout(say.t); if (t) say.t = setTimeout(() => say(''), 7000); };
    let AI = null;
    const fire = () => { note.textContent = rows.length + ' ' + (rows.length === 1 ? one : many) + (from ? ' · ' + from : ''); if (o.change) o.change(rows.map(r => Object.assign({}, r)), from); if (AI) AI.refresh(); };

    /* the ready sets: one click puts the set in place of the free lines; kept and yours stay */
    function drawReady() {
      const sets = o.ready ? o.ready() : []; ready.textContent = '';
      if (!sets.length) { ready.hidden = true; return; }
      ready.hidden = false; ready.append(el('span', '', '💡 Ready'));
      sets.forEach(s => { const b = el('button', '', s.name); b.type = 'button'; b.setAttribute('aria-pressed', String(s.name === from));
        b.title = 'Put “' + s.name + '” in place of the lines that are not kept and not yours';
        b.onclick = () => { if (AI) AI.dropUndo(); put(s.rows.map(r => Object.assign({}, r)), s.name); say('“' + s.name + '” — ' + s.rows.length + ' ' + many + '.'); };
        ready.append(b); });
    }
    function put(newRows, name) {
      const out = []; let k = 0; const seen = new Set();
      rows.forEach(r => { if (!free(r)) out.push(r); else if (k < newRows.length) out.push(newRows[k++]); });
      while (k < newRows.length && out.length < max) out.push(newRows[k++]);
      rows = out.filter(r => { const s = key(r); if (!filled(r) || seen.has(s)) return false; seen.add(s); return true; }).slice(0, max);
      from = name; draw(); drawReady(); fire();
    }

    /* ✨ any topic: the shared AI block; its lines take the free places and are marked ✨ with their topic */
    if (o.ai && window.FunclassAI) {
      AI = window.FunclassAI.strip(aiMount, {kind: o.ai.kind, noun: o.noun, from: o.ai.from || 'Grade', examples: o.ai.examples, compact: true,
        grade: o.ai.grade, topics: o.ai.topics,
        count: () => rows.length ? Math.max(rows.filter(free).length, Math.min(10, max - rows.length + rows.filter(free).length)) : 10,
        put: (lines, topic) => { const snap = JSON.stringify({rows, from});
          put(lines.map(L => { const r = {ai: topic}; K.forEach(k => { r[k] = String(L[k] || '').replace(/\s+/g, ' ').trim().slice(0, cols.find(c => c.k === k).max || 90); }); return r; }), '✨ ' + topic);
          return () => { const s = JSON.parse(snap); rows = s.rows; from = s.from; draw(); drawReady(); fire(); }; }});
    }

    function line(r, i) {
      const li = el('li'); if (r && r.ai) li.dataset.ai = r.ai; if (i === on) li.classList.add('on');
      const isNew = !r; if (isNew) li.classList.add('new');
      li.append(el('span', 'mk', r && r.ai ? '✨' : ''));
      const tx = el('span', cols.length > 1 ? 'tx two' : 'tx'), grow = [];
      cols.forEach((c, j) => {
        if (j) tx.append(el('i', '', o.join || 'or'));
        const inp = el('textarea'); inp.rows = 1; inp.maxLength = c.max || 90; inp.value = r ? r[c.k] || '' : '';
        inp.placeholder = isNew ? (j ? c.ph : '+ ' + c.ph) : c.ph; inp.setAttribute('aria-label', (isNew ? 'A new line: ' : one + ' ' + (i + 1) + ': ') + c.ph);
        inp.oninput = () => { fit(inp);
          if (AI) AI.dropUndo();
          if (isNew) { if (rows.length >= max) { say('This list holds ' + max + ' ' + many + '.', true); inp.value = ''; return; }
            const n = {y: 1}; K.forEach(k => n[k] = ''); n[c.k] = inp.value; rows.push(n); on = rows.length - 1;
            const pos = inp.selectionStart; draw(); const again = list.children[on].querySelectorAll('textarea')[j]; again.focus(); again.setSelectionRange(pos, pos); fire(); return; }
          r[c.k] = inp.value; r.y = 1; delete r.ai; li.removeAttribute('data-ai'); li.querySelector('.mk').textContent = ''; fire(); if (o.focus) o.focus(i, r);
        };
        inp.onblur = () => { if (!isNew && !filled(r)) { rows.splice(rows.indexOf(r), 1); on = -1; draw(); fire(); } };
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const nx = list.children[i + 1]; if (nx) nx.querySelector('textarea').focus(); } };
        tx.append(inp); grow.push(inp);
      });
      li.append(tx); li._grow = grow;
      const bt = el('span', 'bt');
      const pin = el('button', 'pin', '📌'); pin.type = 'button'; pin.setAttribute('aria-pressed', String(!!(r && r.p)));
      pin.title = r && r.p ? 'Kept: ready sets, ✨ and 🎲 leave it alone. Click to let it go' : 'Keep this line: ready sets, ✨ and 🎲 leave it alone';
      pin.onclick = () => { r.p = r.p ? 0 : 1; if (!r.p) delete r.p; pin.setAttribute('aria-pressed', String(!!r.p)); fire(); };
      const die = el('button', 'die'); die.type = 'button'; die.innerHTML = r && r.ai && window.FunclassAI ? window.FunclassAI.dice : DIE;
      die.title = r && r.ai ? 'Another line on “' + r.ai + '” — at once' : 'Another line from the ready sets — at once';
      die.onclick = () => roll(r, die);
      const x = el('button', '', '×'); x.type = 'button'; x.title = 'Take this line out';
      x.onclick = () => { if (AI) AI.dropUndo(); rows.splice(rows.indexOf(r), 1); on = -1; draw(); fire(); };
      bt.append(pin, die, x); li.append(bt);
      const show = () => { if (isNew) return; on = rows.indexOf(r); list.querySelectorAll('li.on').forEach(x => x.classList.remove('on')); li.classList.add('on'); if (o.focus) o.focus(on, r); };
      li.addEventListener('mouseenter', show); li.addEventListener('focusin', show);
      return li;
    }
    async function roll(r, die) {
      if (AI) AI.dropUndo();
      const have = new Set(rows.map(key));
      if (r.ai && window.FunclassAI && o.ai) {
        die.disabled = true;
        const d = await window.FunclassAI.one({kind: o.ai.kind, topic: r.ai, grade: o.ai.grade()[0], avoid: rows.map(x => x[K[0]])});
        die.disabled = false;
        if (!d.ok) { say(d.message, true); return; }
        K.forEach(k => r[k] = String(d.line[k] || '').replace(/\s+/g, ' ').trim()); delete r.y;
      } else {
        const pool = [].concat(...(o.ready ? o.ready() : []).map(s => s.rows)).filter(x => !have.has(key(x)));
        if (!pool.length) { say('Every ready line is in the list already. Type one, or write more with ✨.', true); return; }
        const n = pool[Math.floor(Math.random() * pool.length)]; K.forEach(k => r[k] = n[k]); delete r.y; delete r.ai;
      }
      draw(); fire(); if (o.focus) o.focus(rows.indexOf(r), r);
    }
    function fit(a) { a.style.height = 'auto'; a.style.height = a.scrollHeight + 'px'; }
    function draw() {
      const at = document.activeElement && list.contains(document.activeElement);
      list.textContent = ''; rows.forEach((r, i) => list.append(line(r, i)));
      if (rows.length < max) list.append(line(null, rows.length));
      list.querySelectorAll('textarea').forEach(fit);
      if (!at && on >= 0 && list.children[on]) list.children[on].classList.add('on');
    }
    draw(); drawReady(); fire();
    let lastW = 0;   /* a narrower sheet wraps the lines again */
    if (window.ResizeObserver) new ResizeObserver(() => { if (list.clientWidth !== lastW) { lastW = list.clientWidth; list.querySelectorAll('textarea').forEach(fit); } }).observe(list);
    return {
      rows: () => rows.map(r => Object.assign({}, r)), from: () => from,
      set: (rs, name) => { rows = rs.map(r => Object.assign({}, r)); from = name || ''; draw(); drawReady(); fire(); },
      focus: i => { on = i; list.querySelectorAll('li').forEach((x, j) => x.classList.toggle('on', j === i)); },
      refresh: () => { drawReady(); if (AI) AI.refresh(); }, el: box};
  }
  window.FunclassSheet = {mount, version: '1.0'};
})();
