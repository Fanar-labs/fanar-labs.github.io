/* ── v7.28 (02.12): «⬇ PowerPoint» opens the window of the file, as the download of the other games does (rule 24 of the common rules:
   «скачивание не вслепую: кнопка открывает окно файла, там же скачивает»; Classroom Bingo — the page on the left, the column on the right,
   the Download button under the column). Author on v7.27: «на других виджетах, там, где можно скачать, у нас иначе устроена… логика с
   кнопкой скачивания… мы должны приучать пользователей к одному дизайну, потому что в будущих этапах… мы будем объединять пользователей
   в один продукт».
   One list of slides makes both the picture in the window and the file: every slide is a list of boxes in inches of a 16:9 slide
   (10 × 5.625), so what the teacher sees is what PowerPoint gets. Replaces the direct download of v7.27 (glavnaya-v727-pptx.js). ── */
{
  const INK = '16201C', MUTED = '55625C', PAPER = 'F3F6F1', MARK = 'D9692C', LINE = '8FA39A', FONT = 'Arial', SW = 10, SH = 5.625;
  const OPT_KEY = 'funclass-pptx';
  const opts = () => { let o = null; try { o = JSON.parse(ls.get(OPT_KEY) || 'null'); } catch (e) {} return Object.assign({how: true, num: true}, o || {}); };
  const setOpt = (k, v) => { const o = opts(); o[k] = v; ls.set(OPT_KEY, JSON.stringify(o)); };
  const loadScript = src => new Promise((res, rej) => { if (window.PptxGenJS) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); });
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const T = (x, y, w, h, t, pt, more) => Object.assign({k: 't', x, y, w, h, t, pt, c: INK}, more || {});
  const R = (x, y, w, h, line, lw, r, fill) => ({k: 'r', x, y, w, h, line, lw, r: r || .12, fill: fill || 'FFFFFF'});

  /* the game as slides: [[box…], …] */
  function slides(g, s, rows, o) {
    const v = view(g), n = rows.length, out = [], who = g.id === 'pictionary' ? 'drawer' : 'actor', hot = g.play === 'hotseat';
    const num = i => o.num ? [T(8.2, .25, 1.4, .4, (i + 1) + ' of ' + n, 14, {b: 1, c: MUTED, al: 'right'})] : [];
    if (o.how) out.push([T(.5, .5, 9, 1, g.n, 44, {b: 1}), T(.5, 1.45, 9, .7, v.l, 18, {c: MUTED}),
      T(.5, 2.3, 9, 2.4, v.k.map((k, i) => (i + 1) + '   ' + k), 26, {b: 1, va: 'top', sp: 10}), T(.4, 5.15, 3, .3, 'funclass.games', 10, {c: MUTED})]);
    rows.forEach((r, i) => {
      if (s.ad) {   /* v7.29 · Four corners A–D: the question, then the same slide with the answer lit */
        const face = lit => { const sl = num(i).concat([T(.5, .65, 9, 1.15, String(r.q || ''), 30, {b: 1, al: 'center'})]);
          adOrder(r, i).forEach((x, j) => { const X = .5 + (j % 2) * 4.6, Y = 1.95 + Math.floor(j / 2) * 1.6, on = lit && x.ok;
            sl.push(R(X, Y, 4.4, 1.4, on ? MARK : LINE, on ? 5 : 2, .1, on ? 'FBE3D3' : 'FFFFFF'), T(X + .1, Y, .65, 1.4, 'ABCD'[j], 30, {b: 1, c: MARK, al: 'center'}),
              T(X + .75, Y, 3.55, 1.4, x.t, 22, {b: 1})); });
          sl.push(T(.5, 5.08, 9, .4, lit ? '✓ The answer: ' + 'ABCD'[adOrder(r, i).findIndex(x => x.ok)] : 'Walk to the corner of your answer!', 15, {b: !!lit, c: lit ? MARK : MUTED, al: 'center'}));
          return sl; };
        out.push(face(false), face(true));
      } else if (g.id === 'would-you-rather') {
        const sl = num(i).concat([T(.5, .25, 7.5, .7, 'Would you rather…', 30, {b: 1})]);
        [[r.a, .5, LINE, '← this side of the room'], [r.b, 5.15, MARK, 'that side of the room →']].forEach(([txt, x, c, cap]) =>
          sl.push(R(x, 1.15, 4.35, 3.85, c, 2.5), T(x + .25, 1.3, 3.85, 2.9, String(txt || ''), 30, {b: 1, va: 'top'}), T(x + .25, 4.4, 3.85, .45, cap, 14, {c: MUTED})));
        out.push(sl);
      } else if (g.id === 'four-corners') {
        const sl = num(i).concat([T(.6, .7, 8.8, 2.3, String(r.t || ''), 38, {b: 1, al: 'center'})]);
        ['Strongly agree', 'Agree', 'Disagree', 'Strongly disagree'].forEach((c, j) =>
          sl.push(R(.5 + j * 2.3, 3.3, 2.1, 1.05, j < 2 ? LINE : MARK, 2, .1), T(.5 + j * 2.3, 3.3, 2.1, 1.05, c, 17, {b: 1, al: 'center'})));
        sl.push(T(.5, 4.6, 9, .45, 'One from each corner: why?', 16, {c: MUTED, al: 'center'}));
        out.push(sl);
      } else {
        const word = String(r.w || '');
        if (!hot && i === 0) out.push([T(.5, 1.5, 9, 1.2, 'Class — eyes closed!', 48, {b: 1, al: 'center'}),
          T(.5, 2.8, 9, .6, 'Only the ' + who + ' looks at the next slide', 20, {c: MUTED, al: 'center'})]);
        out.push(num(i).concat([T(.5, .25, 7.5, .7, hot ? 'Explain it — don’t say it!' : g.id === 'pictionary' ? 'Draw it — no letters, no words!' : 'Act it out — no sounds!', 28, {b: 1}),
          R(.5, 1.15, 9, 3.85, MARK, 2.5), T(.7, 1.3, 8.6, 3, word, word.length > 18 ? 48 : 66, {b: 1, al: 'center'}),
          T(.7, 4.35, 8.6, .5, hot ? 'The one in the hot seat has their back to the board' : 'Got it? Next slide — the word hides', 15, {c: MUTED, al: 'center'})]));
        if (!hot) {
          const sl = num(i).concat([T(.5, 1.3, 9, 1.2, 'Eyes open — guess!', 54, {b: 1, al: 'center'}),
            T(.5, 2.6, 9, .6, g.id === 'pictionary' ? 'The drawer draws on the whiteboard — no letters, no words' : 'The actor acts it out — no sounds', 22, {c: MUTED, al: 'center'})]);
          if (i < n - 1) sl.push(T(.5, 4.2, 9, .6, 'Guessed? Class — eyes closed: the next ' + who + ' looks at the next slide', 18, {b: 1, c: MARK, al: 'center'}));
          out.push(sl);
        }
      }
    });
    return out;
  }

  /* the same boxes, twice: into PowerPoint and into the window */
  async function pptxOf(g, list) {
    await loadScript('https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js');
    const p = new window.PptxGenJS(); p.layout = 'LAYOUT_16x9'; p.title = g.n;
    list.forEach(boxes => {
      const sl = p.addSlide(); sl.background = {color: PAPER};
      boxes.forEach(e => {
        if (e.k === 'r') return sl.addShape(p.ShapeType.roundRect, {x: e.x, y: e.y, w: e.w, h: e.h, fill: {color: e.fill || 'FFFFFF'}, line: {color: e.line, width: e.lw}, rectRadius: e.r});
        const o = {x: e.x, y: e.y, w: e.w, h: e.h, fontSize: e.pt, bold: !!e.b, color: e.c, fontFace: FONT, align: e.al || 'left', valign: e.va || 'middle'};
        if (e.sp) o.paraSpaceAfter = e.sp;
        sl.addText(Array.isArray(e.t) ? e.t.map(x => ({text: x, options: {breakLine: true}})) : e.t, o);
      });
    });
    return p.write({outputType: 'blob'});
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const pc = (a, b) => (a / b * 100).toFixed(3) + '%';
  function slideHTML(boxes) {   /* sizes in cqw of the slide: 720 points across */
    return '<div class="fws">' + boxes.map(e => {
      const at = 'left:' + pc(e.x, SW) + ';top:' + pc(e.y, SH) + ';width:' + pc(e.w, SW) + ';height:' + pc(e.h, SH) + ';';
      if (e.k === 'r') return '<i class="fwr" style="' + at + 'background:#' + (e.fill || 'FFFFFF') + ';border:' + (e.lw / 7.2).toFixed(3) + 'cqw solid #' + e.line + ';border-radius:' + (e.r * 10).toFixed(2) + 'cqw"></i>';
      const lines = Array.isArray(e.t) ? e.t : [e.t];
      return '<span class="fwt" style="' + at + 'font-size:' + (e.pt / 7.2).toFixed(3) + 'cqw;font-weight:' + (e.b ? 700 : 400) + ';color:#' + e.c +
        ';text-align:' + (e.al || 'left') + ';justify-content:' + ({top: 'flex-start', bottom: 'flex-end'}[e.va] || 'center') + '">' +
        lines.map(l => '<span style="margin-bottom:' + ((e.sp || 0) / 7.2).toFixed(3) + 'cqw">' + esc(l) + '</span>').join('') + '</span>';
    }).join('') + '</div>';
  }

  /* ── the window ── */
  const board = $('board'), frame = $('frame');   /* the window lies over the board, in its frame: on a phone it takes the board's place */
  frame.insertAdjacentHTML('beforeend', '<div class="fwin" id="fWin" role="dialog" aria-label="The file to download" hidden>' +
    '<div class="fwpv"><div class="fwbig" id="fwBig"></div><div class="fwnav"><button type="button" id="fwPrev" aria-label="The slide before">‹</button>' +
    '<span id="fwN"></span><button type="button" id="fwNext" aria-label="The next slide">›</button></div><div class="fwstrip" id="fwStrip" role="list" aria-label="All the slides"></div></div>' +
    '<div class="fwcol"><div class="fwh"><b>Your file</b><button type="button" class="fwx" id="fwX" title="Close — back to the list" aria-label="Close the file window">×</button></div>' +
    '<div class="fwsec"><span class="fwl">What to download</span><div class="fwfmt" aria-current="true">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="13" rx="1.5"/><path d="M12 17v3M8.5 21h7"/><path d="M6 8.5h8M6 12h5"/></svg>' +
    '<b id="fwFmt"></b><small>Edit it, or open it in Google Slides</small></div></div>' +
    '<div class="fwsec"><span class="fwl">On the slides</span>' +
    '<label class="fwck" title="The first slide: the name of the game and its three steps"><input type="checkbox" id="fwHow"><span>How to play — the first slide</span></label>' +
    '<label class="fwck" title="«1 of 8» in the corner of every slide"><input type="checkbox" id="fwNum"><span>Numbers — «1 of 8»</span></label></div>' +
    '<p class="fwtip" id="fwTip"></p>' +
    '<button type="button" class="fwgo" id="fwGo"></button><p class="fwmsg" id="fwMsg" aria-live="polite"></p></div></div>');
  const W = $('fWin');
  let at = null, k = 0;   /* at: {g, s, get} of the open sheet */
  const rowsNow = () => { const sh = at && at.get(); return sh ? sh.rows().filter(r => at.s.cols.some(c => String(r[c.k] || '').trim())) : []; };
  const listNow = () => at ? slides(at.g, at.s, rowsNow(), opts()) : [];
  const nameOf = rows => slug(at.g.n) + '-' + rows.length + '-' + at.s.noun[rows.length === 1 ? 0 : 1] + '.pptx';
  const many = n => n + (n === 1 ? ' slide' : ' slides');
  function render() {
    if (W.hidden || !at) return;
    const L = listNow(), o = opts(); k = Math.max(0, Math.min(k, L.length - 1));
    $('fwBig').innerHTML = L.length ? slideHTML(L[k]) : '';
    $('fwN').textContent = L.length ? (k + 1) + ' of ' + L.length : 'No slides';
    $('fwPrev').disabled = k <= 0; $('fwNext').disabled = k >= L.length - 1;
    const st = $('fwStrip'); st.textContent = '';
    L.forEach((b, j) => { const t = document.createElement('button'); t.type = 'button'; t.className = 'fwth'; t.setAttribute('role', 'listitem');
      t.setAttribute('aria-label', 'Slide ' + (j + 1)); t.setAttribute('aria-current', String(j === k)); t.innerHTML = slideHTML(b);
      t.onclick = () => { k = j; render(); }; st.append(t); });
    const cur = st.children[k]; if (cur) cur.scrollIntoView({block: 'nearest', inline: 'nearest'});
    $('fwFmt').textContent = 'PowerPoint · ' + many(L.length);
    $('fwHow').checked = o.how; $('fwNum').checked = o.num;
    $('fwTip').textContent = at.s.ad ? 'For every question: the question, then the same slide with the answer lit' : at.g.play === 'secret' ? 'For every ' + at.s.noun[0] + ': the slide for the ' + (at.g.id === 'pictionary' ? 'drawer' : 'actor') + ', then «Eyes open — guess!»'
      : 'One slide for every ' + at.s.noun[0] + ' — as the board shows it';
    $('fwGo').textContent = '⬇ Download ' + many(L.length); $('fwGo').disabled = !rowsNow().length;
    $('fwGo').title = 'Download ' + nameOf(rowsNow());
  }
  function openWin() { if (!at) return; W.hidden = false; frame.classList.add('filing'); k = 0; $('fwMsg').textContent = ''; $('fwMsg').className = 'fwmsg'; render(); $('fwGo').focus({preventScroll: true});
    if (window.innerWidth <= 900) frame.scrollIntoView({behavior: 'smooth', block: 'start'}); }
  function closeWin(back) { if (W.hidden) return; W.hidden = true; frame.classList.remove('filing'); if (back && at) { const b = document.querySelector('.bsheet .s27pp'); if (b) b.focus({preventScroll: true}); } }
  $('fwX').onclick = () => closeWin(true);
  $('fwPrev').onclick = () => { k--; render(); };
  $('fwNext').onclick = () => { k++; render(); };
  $('fwHow').onchange = e => { setOpt('how', e.target.checked); k = 0; render(); headLabel(); };
  $('fwNum').onchange = e => { setOpt('num', e.target.checked); render(); };
  W.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); closeWin(true); }
    else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.tagName !== 'INPUT') { k += e.key === 'ArrowRight' ? 1 : -1; render(); }
  });
  let busy = false;
  $('fwGo').onclick = async () => {
    const rows = rowsNow(); if (!rows.length || busy || !at) return;
    busy = true; const m = $('fwMsg'); m.className = 'fwmsg'; m.textContent = 'Making the slides…'; $('fwGo').disabled = true;
    try {
      const blob = await pptxOf(at.g, listNow()), name = nameOf(rows);
      const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      m.className = 'fwmsg ok'; m.textContent = '✓ Downloading: ' + name;
    } catch (e) { m.className = 'fwmsg bad'; m.textContent = 'The file could not be made. Check the connection and try again.'; }
    busy = false; $('fwGo').disabled = !rowsNow().length;
  };

  /* the button in the head of the sheet opens the window; its label says what is in the file */
  let headBtn = null;
  function headLabel() { if (!headBtn || !at) return; const n = listNow().length; headBtn.textContent = '⬇ PowerPoint · ' + many(n); headBtn.disabled = !rowsNow().length; }
  const head27 = FC25head;
  FC25head = function (s, get, close) {
    const wrap = head27(s, get, close);
    at = {g: cur, s, get}; closeWin(false);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sdone s27pp'; headBtn = b;
    b.title = 'Your file: see every slide, then download — a PowerPoint that opens in Google Slides too';
    b.setAttribute('aria-haspopup', 'dialog');
    b.onclick = () => W.hidden ? openWin() : closeWin(true);
    wrap.insertBefore(b, wrap.querySelector('.s25bk'));
    const mark = FC25.mark; FC25.mark = rows => { mark(rows); setTimeout(() => { headLabel(); render(); }); };
    setTimeout(headLabel);
    return wrap;
  };
  /* the window goes with its sheet: the sheet closed, another game, Play — and it closes */
  const making = () => board.closest('.tool').classList.contains('sheeting');
  const draw28 = draw;
  draw = function () { draw28.apply(this, arguments); if (!W.hidden && (!making() || !at || cur !== at.g || board.classList.contains('live'))) closeWin(false); };
}
