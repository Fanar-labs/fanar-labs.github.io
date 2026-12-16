  /* ══ v4.19 (02.12, the author over v4.18 — «по мастер-дизайну пройдись»; on the plan: «Да, собирай»). Built over v4.17: v4.18's
       download at one click is gone («нажатие на кнопку PowerPoint сразу их скачивает? Да ну… у нас же там целый download должен быть»).
       - Topic is one field, as the top of Get to Know You Bingo v5.11 («вот эта верхушка… перенеси в остальные»): Focus has gone — its words
         go into the topic itself («British literature, 16th century, women writers») or into a column's «About what?»; under the field,
         on a touch, «Try:» topics for the class; ✨ Write the board is outlined and lights up when a new topic waits (rule 30).
       - ✨ over a column opens the column's «About what?» — the author wanted his own idea for a whole category («что-то подобное хочется
         и для всей категории… ненавязчиво»): it was there, behind a click on the name; empty + Enter writes on the name, as before.
       - Download opens the file view (rule 24: no download in the dark); the orange button there names the file and its size;
         «‹ Back to the board» stands in the row of buttons (it was a link in the file column); ☆ Save only on the board. ══ */
  const nSlides = () => 2 + 2 * S.nc * S.nr + (hasFin() ? 3 : 0);   /* the title · the board · a question and its answer per square · the final: 3 */

  /* ── Topic: one field; the old Focus is emptied, so no hidden words go on with ✨ ── */
  { const n = $('topicNote'), nl = n && n.closest('label'); if (nl) nl.remove(); if (S.note) { S.note = ''; save(); } }
  const TIN = $('topicIn'), TAI = $('topicAI');
  TIN.placeholder = 'Any topic — PE, a book…';
  TIN.title = 'The topic of the board, in your words — as wide or as narrow as you like («British poets», «the heart for grade 6»). ✨ writes on it; the class sees it as the name of the game';
  const aiReady = () => {
    const t = TIN.value.trim();
    TAI.classList.toggle('ready', !S.tsrc && !BBUSY && t.length >= 2 && t.toLowerCase() !== String(S.ait || '').trim().toLowerCase());
  };
  TIN.addEventListener('input', aiReady);
  const drawTbar419 = drawTbar;
  drawTbar = function () { drawTbar419(); aiReady(); };

  /* «Try:» — topics for the class, under the field when the teacher touches it (pointerdown and the keyboard's focus, never :focus-within) */
  const TRYB = el('div', 'tryb'); TRYB.hidden = true; TRYB.setAttribute('role', 'group'); TRYB.setAttribute('aria-label', 'Topics to try');
  TIN.closest('label').append(TRYB);
  function tryOpen() {
    if (NOAI || !TRYB.hidden) return;
    TRYB.textContent = ''; TRYB.append(el('span', '', 'Try:'));
    (TRY[aiGrade()] || []).forEach(t => {
      const b = el('button', '', t); b.type = 'button'; b.title = 'Put «' + t + '» in Topic — then ✨ Write the board';
      b.addEventListener('pointerdown', e => e.preventDefault());   /* the field keeps its focus */
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); TIN.value = t; TIN.dispatchEvent(new Event('input', {bubbles: true})); tryClose(); TAI.focus(); });
      TRYB.append(b);
    });
    TRYB.hidden = false;
  }
  function tryClose() { TRYB.hidden = true; }
  TIN.addEventListener('pointerdown', tryOpen);
  TIN.addEventListener('focus', tryOpen);
  TIN.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') tryClose(); });
  document.addEventListener('pointerdown', e => { if (!TRYB.hidden && !TIN.closest('label').contains(e.target)) tryClose(); });
  TAI.addEventListener('click', tryClose);

  /* ── ✨ over a column: its «About what?» first ── */
  function colAsk(ci) {
    if (isGen() && cat(ci).kind) { colAI(ci); return; }   /* a kind of problems: the code writes it, there is nothing to ask */
    popOpen(ci, -1);
    if (!String(cat(ci).name || '').trim()) return;          /* no name yet: the name field has the cursor, as before */
    const i = pop.querySelector('.askin'); if (i) { i.focus(); try { i.select(); } catch (e) {} }
  }

  /* ── the file: «‹ Back to the board» in the row; the orange button names the file and its size; Save only on the board ── */
  const BACKB = el('button', 'sbtn'); BACKB.type = 'button'; BACKB.id = 'backBtn'; BACKB.hidden = true;
  BACKB.innerHTML = '<span aria-hidden="true">‹</span><span>Back to the board</span>';
  BACKB.title = 'Back to the board — the questions, the teams, Save';
  BACKB.addEventListener('click', () => setView('board'));
  $('howBtn2').before(BACKB);
  const keyPages = () => { const m = /of (\d+)$/.exec($('pgCap').textContent.trim()); return m ? +m[1] : 0; };
  function dlName(id) {
    if (id === 'pptx') return 'Download PowerPoint · ' + nSlides() + ' slides';
    const k = keyPages(), w = id === 'key' ? 'the answer key' : 'the sheet';
    return 'Download ' + w + (k ? ' · ' + k + (k === 1 ? ' page' : ' pages') : '');
  }
  const drawFoot419 = drawFoot;
  drawFoot = function () {
    drawFoot419();
    svb.hidden = VIEW !== 'board'; BACKB.hidden = VIEW !== 'file';
  };
  const drawPages419 = drawPages;
  drawPages = async function () { await drawPages419(); if (VIEW === 'file') drawFoot(); };   /* the answer key's pages are known once drawn */
