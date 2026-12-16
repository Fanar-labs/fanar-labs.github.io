  /* ══ v4.20 (02.12): the file button and the sign as Morning Meeting 2.22 (the author: «вот эта вот белая кнопка PowerPoint 5 Slides
       и стрелочка вниз… именно в таком формате я хочу и ее размер, и содержимое… И то, что она не конкурирует»).
       - On the board the file button is a white pill «⬇ PowerPoint · 55 slides»: the format and how many, no word Download (the arrow says it);
         it opens the file view on the PowerPoint, where the orange button downloads; the number follows the size of the board.
       - Back to the board (the button or Esc) puts the focus on the pill again.
       - The sign on the board: funclass.games in black text, no tile (CSS). ══ */
  const DLB = $('dlBtn'); DLB.setAttribute('aria-haspopup', 'dialog');
  const drawFoot420 = drawFoot;
  drawFoot = function () {
    drawFoot420();
    const on = VIEW === 'board'; DLB.classList.toggle('pp', on);
    if (on) { DLB.textContent = '⬇ PowerPoint · ' + nSlides() + ' slides'; DLB.title = 'Your file: see every slide, then download — a PowerPoint that opens in Google Slides too. The answer key is there as well'; }
  };
  DLB.addEventListener('click', e => {   /* runs before the old handler: the pill names PowerPoint, so the window opens on it */
    if (VIEW !== 'board') return;
    if (S.fmt !== 'pptx') { S.fmt = 'pptx'; PGI = 1; save(); }
  }, true);
  let wasFile420 = false;
  document.addEventListener('keydown', () => { wasFile420 = VIEW === 'file'; }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && wasFile420 && VIEW === 'board') DLB.focus({preventScroll: true}); });
  BACKB.addEventListener('click', () => { if (VIEW === 'board') DLB.focus({preventScroll: true}); });
