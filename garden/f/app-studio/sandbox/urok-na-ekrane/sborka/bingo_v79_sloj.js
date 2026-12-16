  /* ══ v79 (13.12): by the author's walk of v78 — dizajn/2026-12-13-bingo-v78-prohod-avtora.md, «Решения Claude для v79» 1–9.
     His words: «очень похоже, что мы здесь дублируем эти окна… Отдельно print blank cards не надо»; «черно-белый режим должен не быть
     частью… из цветов»; «давай по дефолту будет all pages стоять»; «нажимая эти чекбоксы, видеть это»; «рядом ячейка плюсика… получаешь
     рамку по собственным прихотям»; «Ты убрал возможность нажать на карточку… А зачем?»; «мне даже переключать сложно с черного на светлое».
     1. One cards window, three modes on top: Words printed · Students write · No printer (the maker's switch, both ways).
     2. The panel: Design (frame, color, a color each, black and white, title, name line) · Size · In the set · Download.
     3. All pages by default, the sheets as large as the area allows; a real segmented control; 2 cards a page for a new visitor (builder).
     4. «In the set»: a sheet comes and goes before the eyes.  5. «+ ✨ Your frame».  6. The card large again, ‹ › through all cards.
     7. The window follows the board; the board's light and dark change at once.  8. Who draws the call cards and why the answer is on them.
     9. The maker's switch on a row of its own, its names in one line. ══ */
  let V79HINT = '', V79KEYS = [], V79CS = '', V79RO = null, V79RT = 0, V79TT = 0, V79AIBUSY = false;
  const v79M = () => v78Mode();   /* 'full' | 'blank' | 'hand' */
  if (S.v79bw === undefined && S.v76ink === 'bw') S.v79bw = true;   /* v76's three colors become two toggles */
  if (S.v79each === undefined && S.v76ink === 'each') S.v79each = true;
  V77V = 'all';   /* 3: the window opens on all pages */

  /* ── 1. the mode: one place that changes it, for the window and the maker alike ── */
  const V79MODES = [['full', 'Words printed', 'A different card for each student, the words printed on it'],
    ['blank', 'Students write', 'An empty grid for each student: they copy words from the board into the squares'],
    ['hand', 'No printer', 'Nothing to print: each student draws a grid on paper and copies words from the board']];
  function v79SetMode(v) {
    if (v === v79M()) return false;
    S.mk = v === 'full' ? 'print' : 'write'; S.blank = v === 'blank'; S.v57how = ''; V70DRAW = v === 'hand' ? Date.now() : 0; fresh(); save(); return true;
  }
  /* the cover's «Print blank cards»: the same window, in Students write (the old blank-card window stays in the code, nothing opens it) */
  v72Open = function () { v62Stop(); railClose(); v79SetMode('blank'); v76Open('cover'); };

  /* ── colors: the frame's own or one of eight · a color each · black and white, on top of all ── */
  const v79Hues = () => Object.keys(V73.HUES);
  const v79Hue = () => v79Hues().includes(S.v79hue) ? S.v79hue : '';
  const v79Col = k => { if (S.v79bw) return 'black'; const H = v79Hues(), h = v79Hue(); return S.v79each ? H[((h ? H.indexOf(h) : 0) + k) % H.length] : h; };
  const v79Edge = k => { const c = v79Col(k); return c === 'black' ? '#111111' : c ? V73.HUES[c] : v70Fr(0); };
  const v79Mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  /* the card of the window in its frame: v76 drew it with three colors; here the frame takes v79's colors, the rest of the chain draws inside */
  { const d0 = drawCard; drawCard = function (x, k, X, Y, W, H, big, blank) {
      if (V72 || !V76D) return d0.apply(this, arguments);
      const fr = v76Fr(), m = Math.min(W, H); let R;
      x.save(); x.fillStyle = '#ffffff'; x.fillRect(X, Y, W, H); x.lineJoin = 'round'; x.lineCap = 'round';
      if (fr === 'plain' || !V73.D[fr]) { const b = m * .045; x.strokeStyle = v79Edge(k); x.lineWidth = b * .46; rrect(x, X + b * .5, Y + b * .5, W - b, H - b, b * .9); x.stroke(); R = [X + b * 1.35, Y + b * 1.35, W - b * 2.7, H - b * 2.7]; }
      else { const d = V73.D[fr], b = m * (W > H ? .07 : .06); R = d.f(x, [X + b * .05, Y + b * .05, W - b * .1, H - b * .1], b, V73.pal(d, v79Col(k)), v76Rng(11)); }
      x.restore();
      const e = v78E(), d76 = V76D; V76D = 0; if (e) V78UNDER = true;   /* the frame is drawn: v76 and v78 step aside, the card is drawn in the room left */
      try { return d0.call(this, x, k, R[0], R[1], R[2], R[3], big, e || blank); } finally { V76D = d76; V78UNDER = false; } }; }

  /* ── 5. your own frames: our pictures round the border, in the colors of the shelf ── */
  const V79ALIAS = {leaves: 'leaf', teeth: 'tooth', feet: 'foot', geese: 'goose', mice: 'mouse', fishes: 'fish', presents: 'gift', stars: 'star'};
  function v79Icon(w) {   /* a word → an icon of our library, by its name; '' when there is none */
    const t = String(w || '').toLowerCase().replace(/[^a-z\- ]+/g, ' ').replace(/\s+/g, ' ').trim(); if (!t) return '';
    const tries = [t].concat(t.split(/[\s-]+/).filter(a => a.length > 2));
    for (const a of tries) for (const v of [a, V79ALIAS[a], a.replace(/ies$/, 'y'), a.replace(/ves$/, 'f'), a.replace(/es$/, ''), a.replace(/s$/, '')]) {
      if (!v) continue; const p = PIC[v]; if (p && p[0] !== '#' && ICO[p]) return p; if (ICO[v]) return v; }
    return '';
  }
  const v79Own = () => (Array.isArray(S.v79frames) ? S.v79frames : []).filter(o => o && typeof o.id === 'string' && Array.isArray(o.ic) && o.ic.filter(k => ICO[k]).length >= 2);
  function v79FrameDraw(x, R, b, P, o) {   /* the band, the pictures along its middle, the white sheet; gives back the room inside */
    const [X, Y, W, H] = R, bw = b * 1.3, ic = o.ic.filter(k => ICO[k]), base = P.k ? '#ffffff' : v79Mix(P.main, '#ffffff', P.one ? .84 : .8);
    const cols = P.k ? ['#111111'] : P.one ? [P.main, v79Mix(P.main, '#000000', .3)] : o.cols;
    x.beginPath(); x.roundRect ? x.roundRect(X, Y, W, H, bw * .5) : x.rect(X, Y, W, H); x.fillStyle = base; x.fill(); x.strokeStyle = P.ink; x.lineWidth = b * .075; x.stroke();
    const cx = X + bw / 2, cy = Y + bw / 2, cw = W - bw, ch = H - bw, step = bw * 1.12, nx = Math.max(2, Math.round(cw / step)), ny = Math.max(2, Math.round(ch / step)), sz = bw * .74, pts = [];
    for (let i = 0; i < nx; i++) pts.push([cx + cw * i / nx, cy]); for (let i = 0; i < ny; i++) pts.push([cx + cw, cy + ch * i / ny]);
    for (let i = 0; i < nx; i++) pts.push([cx + cw - cw * i / nx, cy + ch]); for (let i = 0; i < ny; i++) pts.push([cx, cy + ch - ch * i / ny]);
    pts.forEach(([px, py], i) => { const k = ic[i % ic.length], sc = sz / 24; x.save(); x.translate(px - sz / 2, py - sz / 2); x.scale(sc, sc);
      x.strokeStyle = cols[i % cols.length]; x.lineWidth = 1.9; x.lineCap = 'round'; x.lineJoin = 'round'; ICO[k].forEach(d => x.stroke(new Path2D(d))); x.restore(); });
    const I = [X + bw, Y + bw, W - 2 * bw, H - 2 * bw]; x.beginPath(); x.roundRect ? x.roundRect(I[0], I[1], I[2], I[3], b * .5) : x.rect(I[0], I[1], I[2], I[3]);
    x.fillStyle = '#ffffff'; x.fill(); x.strokeStyle = P.ink; x.lineWidth = b * .075; x.stroke();
    const p = b * .42; return [I[0] + p, I[1] + p, I[2] - 2 * p, I[3] - 2 * p];
  }
  function v79Reg(o) {   /* a frame of the teacher's joins the designs of the blank cards, so the shelf and the print draw it as their own */
    const h = V73.HUES[o.hue] || V73.HUES.blue, dk = v79Mix(h, '#000000', .3);
    o.cols = o.cols || [h, '#e8811a', '#2f8f63', '#8a5cc8'].filter((c, i, a) => a.indexOf(c) === i).slice(0, 3);
    V73.D[o.id] = {n: o.n, sh: 'own', hd: S.who === 'g612' ? 'caps' : 'ball', sq: 'round', c: {main: h, band: v79Mix(h, '#ffffff', .8), bad: [h, dk, h, dk, h], list: [h, dk, h, dk, h], head: dk}, f: (x, R, b, P) => v79FrameDraw(x, R, b, P, o)};
  }
  v79Own().forEach(v79Reg);
  { const l0 = v73List; v73List = function (sh) { const L = l0.apply(this, arguments); return L.concat(v79Own().map(o => o.id).filter(id => V73.D[id] && !L.includes(id))); }; }
  function v79Words(d) {   /* the words of the answer, whatever its shape: lines of the ✨ block, a word list, a board */
    const out = []; if (!d) return out;
    (Array.isArray(d.lines) ? d.lines : []).forEach(r => { if (r) out.push(r.w || r.a || r.t || r.q || ''); });
    (Array.isArray(d.words) ? d.words : []).forEach(w => out.push(w));
    (Array.isArray(d.cats) ? d.cats : []).forEach(c => (c.tiles || []).forEach(t => out.push(t.a || ''))); return out.filter(Boolean).map(String);
  }
  async function v79AiFrame(desc) {
    const say = (t, bad) => { const m = $('v79AiM'); if (m) { m.textContent = t; m.className = 'v79aim' + (bad ? ' bad' : ''); } };
    desc = String(desc || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (desc.length < 2) { say('Describe the frame first — for example: space.', true); return; }
    if (V79AIBUSY) return; V79AIBUSY = true; const go = $('v79AiGo'); if (go) go.disabled = true; say('Making a frame of “' + desc + '”…');
    let words = [], away = false;
    try {   /* the ✨ of the list asks the same way (ii-blok.js → /api/lines, pairs): the words of the topic */
      const r = await fetch('/api/lines', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({kind: 'pairs', topic: desc, grade: (AIGR[S.who] || AIGR.g35)[0], n: 12})});
      const d = await r.json().catch(() => null); if (d && d.ok !== false) words = v79Words(d); else away = true;
    } catch (e) { away = true; }
    V79AIBUSY = false; if (go) go.disabled = false;
    const ic = []; [desc].concat(desc.split(/[,;]+/), words).forEach(w => { const k = v79Icon(w); if (k && !ic.includes(k)) ic.push(k); });
    if (ic.length < 3) {
      say(away && !ic.length ? '✨ has stepped away for a while. The frame stays as it was.'
        : 'Our pictures have nothing for “' + desc + '” yet' + (ic.length ? ' — only ' + ic.length + (ic.length === 1 ? ' picture' : ' pictures') : '') + '. The frame stays as it was. Try: space, weather, food, school, sea.', true); return; }
    const H = v79Hues(), hue = H[hashStr(desc.toLowerCase()) % H.length], o = {id: 'own' + Date.now().toString(36), n: desc.length > 18 ? desc.slice(0, 17) + '…' : desc[0].toUpperCase() + desc.slice(1), ic: ic.slice(0, 6), hue};
    v79Reg(o); S.v79frames = v79Own().concat([{id: o.id, n: o.n, ic: o.ic, hue: o.hue}]).slice(-6); S.v76fr = o.id; save();
    say('Your frame: ' + o.ic.map(k => (Object.keys(PIC).find(n => PIC[n] === k) || k)).join(', ') + '. It is on the cards now.');
    const f = $('v79AiF'); if (f) f.dataset.done = '1';
    v76Pv();
  }

  /* ── the shelf of frames: v76's, in the colors chosen here, with «+ ✨ Your frame» at its end ── */
  let V79MSIG = '';
  v76Shelves = function () {
    const box = $('v76Fr'); if (!box) return; const cur = v76Fr(), L = v76Frames(), col = v79Col(0);
    const sig = JSON.stringify([L, col, S.n, hasFree(), v79Edge(0), lookNow(), v79Own().map(o => o.id)]);
    if (sig !== V79MSIG || box.querySelectorAll('button[data-v]').length !== L.length || !box.querySelector('.v79aib')) { V79MSIG = sig; box.textContent = '';
      L.forEach(id => { const own = !!(V73.D[id] && V73.D[id].sh === 'own'), nm = id === 'plain' ? 'Plain' : V73.D[id].n, b = v57Btn('', 'v76fr-' + id, () => v76Set(() => { S.v76fr = id; }));
        b.dataset.v = id; b.title = own ? 'Your frame: ' + nm : nm; b.setAttribute('aria-label', b.title);
        const W = 108, H = 96, z = Math.min(3, Math.max(2, window.devicePixelRatio || 1)), cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = W * z; cv.height = H * z; x.scale(z, z); cv.setAttribute('aria-hidden', 'true');
        const o = {d: id, col, sq: lookNow() === 'grid' ? 'square' : 'round', n: S.n, free: hasFree(), t: '', l: S.n === 5, nm: false, mini: true};
        if (id === 'plain') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.strokeStyle = v79Edge(0); x.lineWidth = 2.4; rrect(x, 3, 3, W - 6, H - 6, 6); x.stroke(); V73.card(x, 8, 8, W - 16, H - 16, o); }
        else V73.card(x, 1, 1, W - 2, H - 2, o);
        b.append(cv); if (own) b.classList.add('v79own'); box.append(b); });
      const ai = v57Btn('', 'v79ai', () => v79AiOpen(), 'v79aib'); ai.id = 'v79AiB'; ai.title = 'A frame of your own: describe it, ✨ finds our pictures for it';
      ai.setAttribute('aria-expanded', String(!!($('v79AiF') && !$('v79AiF').hidden))); ai.innerHTML = '<b aria-hidden="true">+ ✨</b><span>Your frame</span>'; box.append(ai); }
    box.querySelectorAll('button[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === cur)));
  };
  function v79AiOpen(force) {
    const f = $('v79AiF'), b = $('v79AiB'); if (!f) return; const open = force === undefined ? f.hidden : force; f.hidden = !open; if (b) b.setAttribute('aria-expanded', String(open));
    if (open) { const i = $('v79AiIn'); if (i) i.focus({preventScroll: true}); f.scrollIntoView({block: 'nearest'}); }
  }

  /* ── 3/4: the pages — the Cards box, the views, the sheets that come and go ── */
  { const p0 = v76Plan; v76Plan = function () { const L = p0.apply(this, arguments), m = v79M(); return L.filter(pg => pg.t !== 'cards' || (m !== 'hand' && S.v79cards !== false)); }; }
  const v79Key = pg => pg.t + ':' + pg.a + '-' + pg.b;
  { const n0 = v77Nav; v77Nav = function () {   /* nothing in the set: no page to name */
      const n = v76Plan().length; if (n) return n0.apply(this, arguments);
      const no = $('v77No'), pv = $('v77Prev'), nx = $('v77Next'); if (no) no.textContent = v79M() === 'hand' ? 'Nothing to print' : 'Nothing in the set: tick what to print';
      if (pv) pv.disabled = true; if (nx) nx.disabled = true; }; }
  function v79Cols() {   /* all pages: as large as the area allows — a whole sheet fits its height, two side by side at least */
    const box = $('v76Pages'); if (!box || V77V !== 'all' || matchMedia('(max-width:640px)').matches) { if (box) box.style.removeProperty('grid-template-columns'); return false; }
    const cs = getComputedStyle(box), pw = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ph = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (pw < 60 || ph < 60) return false;
    const gap = parseFloat(cs.columnGap) || 16, cap = (parseFloat(cs.fontSize) || 14) * 1.75, [W, H] = v76WH(), fit = Math.max(120, (ph - cap) * W / H);
    let cols = Math.max(1, Math.floor((pw + gap) / (fit + gap))); if (cols < 2 && pw >= 2 * 170 + gap) cols = 2;
    const cw = Math.floor(Math.min(fit, (pw - gap * (cols - 1)) / cols)), v = 'repeat(' + cols + ', ' + cw + 'px)';
    if (box.style.gridTemplateColumns === v) return false; box.style.gridTemplateColumns = v; return true;
  }

  /* ── the window: built by v76–v78, laid out here ── */
  const v79Ico = {all: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="8.5" rx="1"/><rect x="13.5" y="3.5" width="7" height="8.5" rx="1"/><rect x="3.5" y="14.5" width="7" height="6" rx="1"/><rect x="13.5" y="14.5" width="7" height="6" rx="1"/></svg>',
    one: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="2.5" width="13" height="19" rx="1.5"/><path d="M8.5 7h7M8.5 10.5h7M8.5 14h4"/></svg>'};
  { const b0 = v76Build; v76Build = function () {
      const w = b0.apply(this, arguments), top = w.querySelector('.v76top'), pan = w.querySelector('.v76panel'), left = w.querySelector('.v77left'); if (!top || !pan || !left) return w;
      /* the top: back, the name, the words; the mode, what it means, the students */
      const r1 = el('div', 'v79r1'), r2 = el('div', 'v79r2'), back = top.querySelector('#v76Back'), h = top.querySelector('h2'), kids = top.querySelector('#v78Kids'), sum = top.querySelector('#v76Sum');
      const wr = pan.querySelector('.v77words'), wrow = wr && wr.closest('.v76row');
      const seg = el('div', 'v79modes'); seg.id = 'v79Modes'; seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', 'How the students get their cards');
      V79MODES.forEach(([v, l, tip]) => { const b = v57Btn(l, 'v79m-' + v, () => { if (v79SetMode(v)) { V79HINT = 'mode'; const m = $('v76Msg'); if (m) { m.className = 'v76msg'; m.textContent = ''; m.removeAttribute('title'); } v76Pv(); } }); b.dataset.v = v; b.setAttribute('role', 'radio'); b.title = tip; seg.append(b); });
      const how = el('p', 'v79how'); how.id = 'v79How'; how.setAttribute('aria-live', 'polite');
      r1.append(back, h); if (wr) { wr.classList.add('v79words'); wr.prepend(el('span', 'v79wl', 'Words')); r1.append(wr); } if (wrow) wrow.remove();
      r2.append(seg, how); if (kids) r2.append(kids);
      top.textContent = ''; top.append(r1, r2); if (sum) { sum.hidden = true; top.append(sum); }
      /* the left: All pages first, a real segmented control; a note for No printer */
      const vw = left.querySelector('#v77View'); if (vw) { const a = vw.querySelector('[data-v="all"]'), o = vw.querySelector('[data-v="one"]');
        if (a && o) { vw.prepend(a); a.innerHTML = v79Ico.all + '<span>All pages</span>'; o.innerHTML = v79Ico.one + '<span>One page</span>'; } vw.classList.add('v79view'); }
      const note = el('div', 'v79note'); note.id = 'v79Note'; note.hidden = true; note.setAttribute('aria-live', 'polite'); left.querySelector('.v77bar').after(note);
      /* the panel, in four parts */
      const grab = id => { const x = pan.querySelector('#' + id); return x; }, labelOf = id => { const i = grab(id); return i && i.closest('label'); };
      const fr = grab('v76Fr'), cardb = pan.querySelector('.v76cardb'), per = grab('v76Per'), paper = grab('v76Paper'), ink = grab('v76Ink'), dw = pan.querySelector('.v76dlw'), wl = grab('v76Words');
      const lCalls = labelOf('v76OptCalls'), lCaller = labelOf('v76OptCaller'), lName = labelOf('v76OptName'), lBank = labelOf('v78OptBank');
      const head = (t, extra) => { const g = el('div', 'v79gh'); g.append(el('b', '', t)); if (extra) g.append(extra); return g; };
      /* Design */
      const bw = v57Btn('', 'v79bw', () => v76Set(() => { S.v79bw = !S.v79bw; }), 'v79tog v79bwb'); bw.id = 'v79Bw'; bw.innerHTML = '<i aria-hidden="true"></i><span>Black and white</span>'; bw.title = 'Black ink only, for a copier: the colors step back';
      const gD = el('section', 'v79grp v79design'); gD.setAttribute('aria-label', 'Design'); gD.append(head('Design', bw));
      const frw = el('div', 'v79frw'); frw.append(fr);
      const aiF = el('form', 'v79aif'); aiF.id = 'v79AiF'; aiF.hidden = true; aiF.noValidate = true;
      const aiI = el('input'); aiI.id = 'v79AiIn'; aiI.type = 'text'; aiI.maxLength = 60; aiI.autocomplete = 'off'; aiI.placeholder = 'Describe a frame: space, autumn, the sea…'; aiI.setAttribute('aria-label', 'Describe a frame');
      aiI.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); v79AiOpen(false); const b = $('v79AiB'); if (b) b.focus({preventScroll: true}); } });
      const aiG = el('button', 'v79aigo', '✨ Make the frame'); aiG.id = 'v79AiGo'; aiG.type = 'submit'; aiG.title = '✨ finds the words of your topic, the page puts our pictures of them round the card';
      const aiM = el('p', 'v79aim'); aiM.id = 'v79AiM'; aiM.setAttribute('aria-live', 'polite');
      const aiRow = el('div', 'v79air'); aiRow.append(aiI, aiG); aiF.append(aiRow, aiM);
      aiF.addEventListener('submit', e => { e.preventDefault(); e.stopPropagation(); v79AiFrame(aiI.value); });
      frw.append(aiF);
      const pal = el('div', 'v79pal'); pal.id = 'v79Pal'; pal.setAttribute('role', 'radiogroup'); pal.setAttribute('aria-label', 'Color');
      [['', 'The colors of the frame', 'conic-gradient(#d9483b,#f2b51d,#2f8f63,#3b7dd8,#8a5cc8,#d9483b)'], ...v79Hues().map(k => [k, k[0].toUpperCase() + k.slice(1), V73.HUES[k]])].forEach(([k, l, bg]) => {
        const b = v57Btn('', 'v79c-' + (k || 'own'), () => v76Set(() => { S.v79hue = k; S.v79bw = false; }), 'v79sw'); b.dataset.v = k; b.setAttribute('role', 'radio'); b.title = l; b.setAttribute('aria-label', l);
        const i = el('i'); i.style.setProperty('--sw', bg); b.append(i); pal.append(b); });
      const each = v57Btn('', 'v79each', () => v76Set(() => { S.v79each = !S.v79each; S.v79bw = false; }), 'v79tog v79eachb'); each.id = 'v79Each'; each.innerHTML = '<i aria-hidden="true"></i><span>A color each</span>';
      each.title = 'Card 1 in the color chosen, card 2 in the next, card 3 in the next… — the cards differ at a glance';
      const colw = el('div', 'v79colw'); colw.append(pal, each);
      const ti = el('input', 'v79ti'); ti.id = 'v79Title'; ti.type = 'text'; ti.maxLength = 60; ti.autocomplete = 'off'; ti.setAttribute('aria-label', 'The title on every card'); ti.title = 'The title on every card';
      ti.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ti.blur(); });
      ti.addEventListener('input', () => { S.title = ti.value.slice(0, 60); S.titleFor = game0().title; save(); clearTimeout(V79TT); V79TT = setTimeout(() => v76Pv(), 260); });
      ti.addEventListener('blur', () => { if (!ti.value.trim()) { S.title = ''; save(); ti.value = game0().title; v76Pv(); } });
      const tiw = el('div', 'v79tiw'); tiw.append(ti); if (lName) { lName.classList.add('v79nm'); tiw.append(lName); }
      gD.append(frw, colw, v76Row('Title', tiw, 'v79trow'));
      /* Size */
      const gS = el('section', 'v79grp v79size'); gS.setAttribute('aria-label', 'Size'); gS.append(head('Size'));
      const pp = el('div', 'v79pp'), pw = el('span', 'v79pw'); pw.append(el('span', 'v79pl', 'Paper'), paper); pp.append(per, pw);
      gS.append(v76Row('Card', cardb), v76Row('Per page', pp, 'v79paper'));
      /* In the set */
      const gI = el('section', 'v79grp v79set'); gI.setAttribute('aria-label', 'In the set'); gI.append(head('In the set'));
      const lCards = v76Ck('v79OptCards', 'Cards', 'The cards themselves: a page for every ' + perPage() + ' cards', v => { S.v79cards = v; }); lCards.classList.add('v79ckc');
      const cks = el('div', 'v79cks'); [lCards, lBank, lCalls, lCaller].forEach(l => { if (l) cks.append(l); }); gI.append(cks);
      pan.addEventListener('change', e => { const i = e.target; if (!i || i.type !== 'checkbox') return;   /* before v76 draws: what changed */
        V79HINT = {v79OptCards: 'cards', v78OptBank: 'bank', v76OptCalls: 'calls', v76OptCaller: 'caller'}[i.id] || ''; if (V79HINT && V77V !== 'all') { V77V = 'all'; } }, true);
      /* No printer: Play right away */
      const hp = el('div', 'v79hp'); hp.id = 'v79Hp'; hp.hidden = true; const play = v77PlayBtn('v79play', 'v79pb'); play.id = 'v79Play'; hp.append(play, el('p', 'v79hpt', 'The board shows the words; the students draw their grids.'));
      /* the old rows that are now elsewhere: kept, unseen (v76 still writes to them) */
      const old = el('div', 'v79old'); old.hidden = true; if (ink) old.append(ink); if (wl) old.append(wl);
      [...pan.children].forEach(c => { if (c !== dw) c.remove(); });
      pan.prepend(hp, gD, gS, gI); pan.append(old);
      /* the sheets: as large as the area allows, again when the area changes */
      if (V79RO) V79RO.disconnect();
      const box = left.querySelector('.v76pages'); V79RO = new ResizeObserver(() => { clearTimeout(V79RT); V79RT = setTimeout(() => { if (box.isConnected && v79Cols()) { V77THD = true; v77Thumbs(); } }, 120); }); V79RO.observe(box);
      return w; }; }

  /* the window as the settings are now */
  { const p0 = v76Pv; v76Pv = function () {
      const w0 = document.querySelector('#pCenter .v76pp'); if (w0 && V76P) V78E = true;   /* empty grids whenever the mode is Students write, from any door */
      const csig = JSON.stringify([v79Hue(), !!S.v79each, !!S.v79bw, S.v79cards !== false, v79M()]);
      if (csig !== V79CS) { V79CS = csig; V76SIG = ''; const pap = $('v77Pap'); if (pap) delete pap.dataset.k; }
      const box0 = $('v76Pages'), old = box0 ? [...box0.children].filter(f => f.classList.contains('v76pg')) : [], oldK = V79KEYS.slice(), hint = V79HINT; V79HINT = '';
      if (w0) v79Cols();
      p0.apply(this, arguments);
      const w = document.querySelector('#pCenter .v76pp'); if (!w) return;
      const m = v79M(), P = v76Plan(), keys = P.map(v79Key), g = game(), N = NC(), n = P.length; V79KEYS = keys;
      w.classList.toggle('v79hand', m === 'hand'); w.classList.toggle('v79blank', m === 'blank'); w.classList.toggle('v79bwon', !!S.v79bw);
      /* the mode */
      w.querySelectorAll('#v79Modes button[data-v]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === m)));
      const how = $('v79How'); if (how) how.textContent = m === 'hand' ? 'Nothing to print: the words go on the board.' : v78How();
      if (m === 'hand') { $('v76H').textContent = g.title + ' · no printing'; const k = $('v78Kids'); if (k) k.hidden = true; }
      /* the colors and the title */
      const hu = v79Hue(); w.querySelectorAll('#v79Pal button[data-v]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === hu)));
      const pl = $('v79Pal'); if (pl) pl.classList.toggle('v79back', !!S.v79bw);
      const ea = $('v79Each'); if (ea) { ea.setAttribute('aria-pressed', String(!!S.v79each)); ea.classList.toggle('v79back', !!S.v79bw); }
      const bw = $('v79Bw'); if (bw) bw.setAttribute('aria-pressed', String(!!S.v79bw));
      const ti = $('v79Title'); if (ti) { ti.placeholder = game0().title; if (document.activeElement !== ti) ti.value = g.title; }
      /* In the set */
      const nC = P.filter(p => p.t === 'cards').length, cc = $('v79OptCards'); if (cc) { cc.checked = S.v79cards !== false; const sp = cc.closest('label').querySelector(':scope > span');
        if (sp) sp.textContent = (m === 'blank' ? 'Empty grids' : 'Cards') + ' · ' + N + (S.v79cards !== false && nC ? ' on ' + nC + (nC === 1 ? ' page' : ' pages') : ''); }
      const gh = w.querySelector('.v79set .v79gh b'); if (gh) gh.textContent = m === 'hand' ? 'Pages for you · if you want them' : 'In the set';
      { const clue = v76Kind() === 'clue', why = $('v76OptCalls') && $('v76OptCalls').closest('label').querySelector('.v77why');
        if (why) why.textContent = clue ? 'The caller reads the clue aloud, keeps the answer to check' : 'The caller reads one aloud; the players don’t see them';
        const w2 = $('v76OptCaller') && $('v76OptCaller').closest('label').querySelector('.v77why'); if (w2) w2.textContent = 'The caller ticks off each word called'; }
      /* No printer: say it, Play at once */
      const note = $('v79Note'); if (note) { note.hidden = m !== 'hand'; if (m === 'hand') { note.textContent = ''; note.append(el('b', '', 'Nothing needs printing.'), el('span', '', ' ' + v78How() + ' «Play on the board» shows the words.' + (n ? ' The pages below are for you, if you want them.' : ''))); } }
      const hp = $('v79Hp'); if (hp) hp.hidden = m !== 'hand';
      const dl = $('v76Dl'), msg = $('v76Msg'); if (dl) { dl.classList.toggle('v79quiet', m === 'hand'); if (!n) { dl.disabled = true; if (msg && !msg.classList.contains('bad')) { msg.className = 'v76msg'; msg.textContent = m === 'hand' ? 'Tick a page above to print it' : 'Tick what goes in the set'; } }
        else if (msg && /^Tick (a page|what goes)/.test(msg.textContent)) msg.textContent = ''; }
      /* the sheets that came and went */
      const box = $('v76Pages'); if (!box || !hint || hint === 'mode') return;
      const figs = [...box.querySelectorAll('.v76pg')]; if (figs[0] === old[0] && hint !== 'bank') return;
      const tag = (f, t) => { const s = el('span', 'v79tag', t); f.append(s); };
      let first = null;
      if (hint === 'bank') figs.forEach((f, i) => { if (P[i] && P[i].t === 'cards') { f.classList.add('v79new'); tag(f, S.sBank === false ? 'words off' : 'words on'); if (!first) first = f; } });
      else {
        keys.forEach((k, i) => { if (!oldK.includes(k) && figs[i]) { figs[i].classList.add('v79new'); tag(figs[i], 'added'); if (!first) first = figs[i]; } });
        let last = null; oldK.forEach((k, i) => { const j = keys.indexOf(k); if (j >= 0) { last = figs[j]; return; }
          const f = old[i]; if (!f) return; f.className = 'v79ghost'; f.removeAttribute('role'); f.removeAttribute('tabindex'); f.setAttribute('aria-hidden', 'true'); tag(f, 'taken out');
          if (last) last.after(f); else box.prepend(f); last = f; if (!first) first = f; setTimeout(() => f.remove(), reduce ? 300 : 1400); });
      }
      if (first && V77V === 'all') { const top = first.offsetTop - box.offsetTop - 10; if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 60) box.scrollTo({top, behavior: reduce ? 'auto' : 'smooth'}); }
      setTimeout(() => box.querySelectorAll('.v79new').forEach(f => { f.classList.remove('v79new'); const t = f.querySelector('.v79tag'); if (t) t.remove(); }), 1700);
    }; }
  /* Students − + in the top line in both printed modes: cards or grids, one each */
  v78KidsShow = function () {
    const k = $('v78Kids'); if (!k) return; const m = v79M(), on = V76P && m !== 'hand'; k.hidden = !on; if (!on) return;
    k.querySelector('b').textContent = S.cards; k.querySelector('[data-v55="v78minus"]').disabled = S.cards <= 2; k.querySelector('[data-v55="v78plus"]').disabled = S.cards >= 60;
    const a = k.querySelector('.v78ka'); if (a) a.textContent = m === 'blank' ? 'a grid each' : S.cfor === 'pairs' ? 'a card a pair' : S.cfor === 'teams' ? 'a card a team' : 'a card each';
  };
  /* Download: the cards and the grids as v76–v78 do; pages without cards (No printer, or Cards unticked) do not count as cards made */
  async function v79DlPages() {
    const m = $('v76Msg'), b = $('v76Dl'), pm = $('pdfMsg'); if (!m || !b || b.disabled) return;
    if (!window.jspdf) { m.className = 'v76msg bad'; m.textContent = 'The PDF maker did not load. Check the connection and try again.'; return; }
    b.disabled = true; m.className = 'v76msg'; m.removeAttribute('title'); m.textContent = 'Making the file…';
    try {
      const r = await v76Pdf(), name = slug() + '-caller-pages.pdf';
      pm.className = 'msg'; pm.textContent = ''; await saveFile(name, r.blob);
      const ok = pm.classList.contains('ok'), said = pm.textContent; pm.className = 'msg'; pm.textContent = '';
      if (!ok) { m.className = 'v76msg' + (/not available/.test(said) ? ' bad' : ''); m.textContent = said || 'Not saved.'; }
      else { m.className = 'v76msg ok'; m.title = said; m.textContent = '✓ Downloaded · ' + r.pages + (r.pages === 1 ? ' page, ' : ' pages, ') + (r.blob.size / 1048576).toFixed(1) + ' MB'; }
    } catch (e) { m.className = 'v76msg bad'; m.textContent = 'That file could not be made. Try again.'; }
    b.disabled = !v76Plan().length;
  }
  { const d0 = v76Download; v76Download = async function () { if (v79M() === 'hand' || S.v79cards === false) return v79DlPages(); return d0.apply(this, arguments); }; }

  /* ── 8. the call cards: who draws them and why the answer is on them ── */
  v76CallsPaint = function (x, W, H, s, a, b) {
    const P = pool(), kind = v76Kind(), cols = 4, rows = 5, M = 30, top = 84, tw = (W - 2 * M) / cols, th = (H - top - M) / rows, fam = v76Fam(), title = 'Call cards · ' + game().title;
    x.fillStyle = INK; x.textAlign = 'left'; v76Fit(x, title, '800 ', 20 * s, 12 * s, V76DISP, x.canvas.width - 2 * M * s); x.fillText(title, M * s, 40 * s);
    const l1 = 'For the caller — the teacher or a student. The players don’t see these cards.',
      l2 = 'Cut along the dashed lines, put the cards in a hat and draw one at a time. ' + (kind === 'clue' ? 'Read the clue aloud; the answer under it is for you to check. ' : 'Read the word aloud. ') + P.length + ' ' + v76Noun() + ' in all.';
    v76Fit(x, l1, '700 ', 10 * s, 6.5 * s, V76TXT, x.canvas.width - 2 * M * s); x.fillStyle = INK; x.fillText(l1, M * s, 56 * s);
    v76Fit(x, l2, '500 ', 9.5 * s, 6 * s, V76TXT, x.canvas.width - 2 * M * s); x.fillStyle = GREY; x.fillText(l2, M * s, 69 * s);
    P.slice(a, b).forEach((it, i) => {
      const cx = (M + (i % cols) * tw) * s, cy = (top + Math.floor(i / cols) * th) * s, cw = tw * s, ch = th * s, cl = v76Clue(it), sz = Math.min(cw, ch) * .56;
      x.setLineDash([4 * s, 4 * s]); x.strokeStyle = '#b8c0bb'; x.lineWidth = .8 * s; x.strokeRect(cx, cy, cw, ch); x.setLineDash([]);
      x.fillStyle = INK; x.textAlign = 'center';
      if (kind === 'pics' && v76Pic(x, it.a, cx + (cw - sz) / 2, cy + ch * .1, sz, 1.6)) { v76Fit(x, it.a, '700 ', 14 * s, 7 * s, fam, cw * .88); x.fillStyle = INK; x.fillText(it.a, cx + cw / 2, cy + ch * .86); }
      else if (cl) {   /* the clue to read out; under a line, the answer to check */
        let fs = 11 * s, L = [];
        do { x.font = '500 ' + fs + V76TXT; L = v76Wrap(x, cl, cw * .86); if (L.length > 4) fs *= .9; } while (L.length > 4 && fs > 6.5 * s);
        const L5 = L.slice(0, 5), y0 = cy + ch * .36 - L5.length * fs * .6;
        x.fillStyle = INK; L5.forEach((t, j) => x.fillText(t, cx + cw / 2, y0 + fs * (.85 + j * 1.2)));
        x.strokeStyle = '#d5dbd7'; x.lineWidth = .7 * s; x.beginPath(); x.moveTo(cx + cw * .2, cy + ch * .64); x.lineTo(cx + cw * .8, cy + ch * .64); x.stroke();
        x.font = '600 ' + 6.5 * s + V76TXT; x.fillStyle = GREY; x.fillText('ANSWER', cx + cw / 2, cy + ch * .64 + 9 * s);
        v76Fit(x, it.a, '700 ', 15 * s, 8 * s, fam, cw * .86); x.fillStyle = INK; x.fillText(it.a, cx + cw / 2, cy + ch * .88); }
      else { const fs = v76Fit(x, it.a, '700 ', 22 * s, 8 * s, fam, cw * .84); x.fillText(it.a, cx + cw / 2, cy + ch / 2 + fs * .34); }
      x.textAlign = 'left';
    });
  };

  /* ── 6. the card large: card 1, the cards behind it, the maker's card — and the grids of the two other modes ── */
  function v79ZoomOne(src, line) {   /* one card, as it is: an empty grid or a grid to draw is the same for every student */
    let z = document.querySelector('.v61zoom'); if (z) z.remove();
    z = el('div', 'v61zoom v79z1'); z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'The card large');
    const box = el('div', 'v61zb'), card = src.cloneNode(true), x = el('button', 'v61zc', 'Close ✕'); x.type = 'button';
    card.style.removeProperty('--u'); card.removeAttribute('id'); card.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); card.querySelectorAll('.v63ln').forEach(e => e.classList.remove('v63ln'));
    box.append(card); z.append(box, x, el('p', 'v61zt', line));
    const back = document.activeElement, close = () => { z.remove(); document.removeEventListener('keydown', key, true); if (back && back.isConnected) back.focus({preventScroll: true}); };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
    x.addEventListener('click', e => { e.stopPropagation(); close(); }); z.addEventListener('click', e => { e.stopPropagation(); close(); });
    document.addEventListener('keydown', key, true); document.body.append(z); x.focus({preventScroll: true});
  }
  const v79OneLine = () => v79M() === 'blank' ? 'The same empty grid for every student: they copy words from the board into it' : 'Each student draws this grid on paper and copies words from the board';
  function v79Clickable(cw, fn, label) {
    if (!cw || cw.dataset.v79z) return; cw.dataset.v79z = '1'; cw.setAttribute('role', 'button'); cw.tabIndex = 0; cw.title = label; cw.setAttribute('aria-label', label);
    cw.addEventListener('click', e => { e.stopPropagation(); fn(); }); cw.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function v79CoverZoom() {
    const p = document.querySelector('#pCenter .v63p'); if (!p) return;
    const cw = p.querySelector(':scope > .v62cw:not(.v75pile)'), card = cw && cw.querySelector('.v55card');
    if (cw && card && v55Write()) v79Clickable(cw, () => v79ZoomOne(cw.querySelector('.v55card'), v79OneLine()), 'The grid large');
    const pile = p.querySelector(':scope > .v77pile'); if (!pile) return;
    if (v55Write()) { pile.inert = true; pile.classList.remove('v79pile'); return; }
    pile.inert = false; pile.classList.add('v79pile');   /* the cards behind card 1 answer a click too: that card large */
    if (!pile.dataset.v79) { pile.dataset.v79 = '1'; pile.addEventListener('click', e => { const b = e.target.closest('.v75bk'); if (!b || b.classList.contains('v77go') || v55Write()) return;
      e.stopPropagation(); const k = V77BK.findIndex(c => b.classList.contains(c)) + 1; if (k < 1) return; CK = Math.min(NC() - 1, k); v61Zoom(); }); }
  }
  { const p0 = v75Pile; v75Pile = function () { p0.apply(this, arguments); v79CoverZoom(); }; }
  { const c0 = v62Cover; v62Cover = function () { c0.apply(this, arguments); v79CoverZoom(); }; }
  /* the big card names its number of all */
  { const z0 = v61Zoom; v61Zoom = function () { z0.apply(this, arguments); const z = document.querySelector('.v61zoom'), no = z && z.querySelector('.v55ch .no'); if (no) no.textContent = 'Card ' + (CK + 1) + ' of ' + NC(); }; }

  /* ── 9. the maker: the switch on a row of its own, its names in one line; the line of what happens beside «② Cards» ── */
  { const p0 = v62Prep; v62Prep = function () {
      p0.apply(this, arguments);
      const B = document.querySelector('#pCenter .v69m .v59r .v69b.cards'), hd = B && B.querySelector(':scope > .v69hd'), seg = hd && hd.querySelector('.v69seg'), how = B && B.querySelector('#v78How');
      if (hd && seg) { const row = el('div', 'v79segrow'); row.append(seg); hd.after(row); hd.classList.add('v79hd'); if (how) hd.append(how); }
      const cw = B && B.querySelector('.v59card'); if (cw && v55Write()) v79Clickable(cw, () => v79ZoomOne(cw.querySelector('.v55card'), v79OneLine()), 'The grid large');
      v69FitCard();
    }; }

  /* ── 7. the board's light and dark: at once, no fading of colors ── */
  document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('.fmt button'); if (!b) return;
    const r = document.documentElement; r.classList.add('v79now'); requestAnimationFrame(() => requestAnimationFrame(() => r.classList.remove('v79now'))); }, true);
