/* ── v7.27 (02.12): what is on the board goes with the teacher — «⬇ PowerPoint» in the sheet of every game that has one
   (author on v7.26: «кнопка «Забрать себе на PowerPoint» тут тоже должна быть… это нужно внедрять сейчас везде, где возможно… мы будем
   обеспечивать соответствие между тем, что у нас здесь на экране, и тем, что мы можем это взять с собой… удобство, которое нам ничего не
   стоит»). The file is the game as the board shows it: a first slide with How to play, then one slide per line in the board's look
   (Charades and Pictionary: «eyes closed» before every word, as the board does). PptxGenJS, the same as Classroom Bingo and GTKY,
   loaded only on the click. The label names the file and its size (rule 7 of the bingo session: «Download PDF · 1 page»). ── */
{
  const INK = '16201C', MUTED = '55625C', PAPER = 'F3F6F1', MARK = 'D9692C', LINE = '8FA39A';
  const FONT = 'Arial';
  const slidesOf = (g, rows) => g.play === 'secret' ? 2 + rows.length * 2 : 1 + rows.length;
  const loadScript = src => new Promise((res, rej) => { if (window.PptxGenJS) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); });
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  async function build(g, s, rows) {
    await loadScript('https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js');
    const p = new window.PptxGenJS(); p.layout = 'LAYOUT_16x9'; p.title = g.n;
    const v = view(g), n = rows.length, fc = g.id === 'four-corners';
    const base = () => { const sl = p.addSlide(); sl.background = {color: PAPER}; return sl; };
    const of = (sl, i) => sl.addText((i + 1) + ' of ' + n, {x: 8.2, y: 0.25, w: 1.4, h: 0.4, fontSize: 14, bold: true, color: MUTED, align: 'right', fontFace: FONT});
    const foot = sl => sl.addText('funclass.games', {x: 0.4, y: 5.15, w: 3, h: 0.3, fontSize: 10, color: MUTED, fontFace: FONT});
    /* 1 — the game and how to play it */
    const t = base();
    t.addText(g.n, {x: 0.5, y: 0.5, w: 9, h: 1.0, fontSize: 44, bold: true, color: INK, fontFace: FONT});
    t.addText(v.l, {x: 0.5, y: 1.45, w: 9, h: 0.7, fontSize: 18, color: MUTED, fontFace: FONT});
    t.addText(v.k.map((k, i) => ({text: (i + 1) + '   ' + k, options: {breakLine: true}})), {x: 0.5, y: 2.3, w: 9, h: 2.4, fontSize: 26, bold: true, color: INK, fontFace: FONT, paraSpaceAfter: 10, valign: 'top'});
    foot(t);
    rows.forEach((r, i) => {
      if (g.id === 'would-you-rather') {
        const sl = base(); of(sl, i);
        sl.addText('Would you rather…', {x: 0.5, y: 0.25, w: 7.5, h: 0.7, fontSize: 30, bold: true, color: INK, fontFace: FONT});
        [[r.a, 0.5, LINE, '← this side of the room'], [r.b, 5.15, MARK, 'that side of the room →']].forEach(([txt, x, c, cap]) => {
          sl.addShape(p.ShapeType.roundRect, {x, y: 1.15, w: 4.35, h: 3.85, fill: {color: 'FFFFFF'}, line: {color: c, width: 2.5}, rectRadius: 0.12});
          sl.addText(String(txt || ''), {x: x + 0.25, y: 1.3, w: 3.85, h: 2.9, fontSize: 30, bold: true, color: INK, fontFace: FONT, valign: 'top'});
          sl.addText(cap, {x: x + 0.25, y: 4.4, w: 3.85, h: 0.45, fontSize: 14, color: MUTED, fontFace: FONT});
        });
      } else if (fc) {
        const sl = base(); of(sl, i);
        sl.addText(String(r.t || ''), {x: 0.6, y: 0.7, w: 8.8, h: 2.3, fontSize: 38, bold: true, color: INK, fontFace: FONT, align: 'center', valign: 'middle'});
        ['Strongly agree', 'Agree', 'Disagree', 'Strongly disagree'].forEach((c, j) => {
          sl.addShape(p.ShapeType.roundRect, {x: 0.5 + j * 2.3, y: 3.3, w: 2.1, h: 1.05, fill: {color: 'FFFFFF'}, line: {color: j < 2 ? LINE : MARK, width: 2}, rectRadius: 0.1});
          sl.addText(c, {x: 0.5 + j * 2.3, y: 3.3, w: 2.1, h: 1.05, fontSize: 17, bold: true, color: INK, fontFace: FONT, align: 'center', valign: 'middle'});
        });
        sl.addText('One from each corner: why?', {x: 0.5, y: 4.6, w: 9, h: 0.45, fontSize: 16, color: MUTED, fontFace: FONT, align: 'center'});
      } else {
        const word = String(r.w || ''), hot = g.play === 'hotseat';
        const who = g.id === 'pictionary' ? 'drawer' : 'actor';
        if (!hot && i === 0) {   /* the class closes their eyes before the word, as the board does */
          const e = base();
          e.addText('Class — eyes closed!', {x: 0.5, y: 1.5, w: 9, h: 1.2, fontSize: 48, bold: true, color: INK, fontFace: FONT, align: 'center'});
          e.addText('Only the ' + who + ' looks at the next slide', {x: 0.5, y: 2.8, w: 9, h: 0.6, fontSize: 20, color: MUTED, fontFace: FONT, align: 'center'});
        }
        const sl = base(); of(sl, i);
        sl.addText(hot ? 'Explain it — don’t say it!' : g.id === 'pictionary' ? 'Draw it — no letters, no words!' : 'Act it out — no sounds!',
          {x: 0.5, y: 0.25, w: 7.5, h: 0.7, fontSize: 28, bold: true, color: INK, fontFace: FONT});
        sl.addShape(p.ShapeType.roundRect, {x: 0.5, y: 1.15, w: 9, h: 3.85, fill: {color: 'FFFFFF'}, line: {color: MARK, width: 2.5}, rectRadius: 0.12});
        sl.addText(word, {x: 0.7, y: 1.3, w: 8.6, h: 3.0, fontSize: word.length > 18 ? 48 : 66, bold: true, color: INK, fontFace: FONT, align: 'center', valign: 'middle'});
        sl.addText(hot ? 'The one in the hot seat has their back to the board' : 'Got it? Next slide — the word hides',
          {x: 0.7, y: 4.35, w: 8.6, h: 0.5, fontSize: 15, color: MUTED, fontFace: FONT, align: 'center'});
        if (!hot) {   /* the word hides, the class opens their eyes and guesses; then eyes closed for the next one */
          const gs = base(); of(gs, i);
          gs.addText('Eyes open — guess!', {x: 0.5, y: 1.3, w: 9, h: 1.2, fontSize: 54, bold: true, color: INK, fontFace: FONT, align: 'center'});
          gs.addText(g.id === 'pictionary' ? 'The drawer draws on the whiteboard — no letters, no words' : 'The actor acts it out — no sounds', {x: 0.5, y: 2.6, w: 9, h: 0.6, fontSize: 22, color: MUTED, fontFace: FONT, align: 'center'});
          if (i < n - 1) gs.addText('Guessed? Class — eyes closed: the next ' + who + ' looks at the next slide', {x: 0.5, y: 4.2, w: 9, h: 0.6, fontSize: 18, bold: true, color: MARK, fontFace: FONT, align: 'center'});
        }
      }
    });
    return p.write({outputType: 'blob'});
  }
  const head26 = FC25head;
  FC25head = function (s, get, close) {
    const wrap = head26(s, get, close), g = cur;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sdone s27pp';
    let busy = false;
    const label = rows => { const k = slidesOf(g, rows); b.textContent = '⬇ PowerPoint · ' + k + (k === 1 ? ' slide' : ' slides');
      b.title = 'Download ' + g.n + ' as a PowerPoint file: How to play, then ' + (g.play === 'secret' ? 'two slides for every ' + s.noun[0] + ' (the ' + s.noun[0] + ' for the ' + (g.id === 'pictionary' ? 'drawer' : 'actor') + ', then «eyes open — guess!»)' : 'one slide for every ' + s.noun[0]) + '. It opens in Google Slides too';
      b.disabled = !rows.length; };
    b.onclick = async () => {
      const sh = get(); if (!sh || busy) return; const rows = sh.rows().filter(r => s.cols.some(c => String(r[c.k] || '').trim())); if (!rows.length) return;
      busy = true; const was = b.textContent; b.textContent = 'Making the slides…';
      try {
        const blob = await build(g, s, rows), name = slug(g.n) + '-' + rows.length + '-' + s.noun[rows.length === 1 ? 0 : 1] + '.pptx';
        const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        b.textContent = '✓ ' + name; setTimeout(() => { busy = false; label(get() ? get().rows() : rows); }, 2600);
      } catch (e) { b.textContent = 'Could not make the file — try again'; setTimeout(() => { busy = false; b.textContent = was; }, 3500); }
    };
    const bk = wrap.querySelector('.s25bk'); wrap.insertBefore(b, bk);
    const mark = FC25.mark; FC25.mark = rows => { mark(rows); if (!busy) label(rows); };
    label([]);
    return wrap;
  };
}
