/* ── v7.23 (02.12): the game on the projector holds (author on v7.22, Four corners Agree–disagree: «Next Statement… ничего не
   переключается… Play these 10 Statements у меня ничего не происходит… Start Over уводит… в черный экран»).
   (1) The board's own redraw (v6 draw) writes its class list anew and keeps only «live». Since v7.15 the feed counts its covers when
       its size changes — and going full screen changes it, so the redraw came while the game was on and took «hasplay» (the line of
       the game: the statement, the question, the word) and «over» (time is up) away. The class saw the rules only, and Next changed a
       line nobody could see. Was on the site too (v7.18). Now the redraw keeps the state of the game while it is on.
   (2) Start over asked through the browser's own confirm window: over the full screen it throws the page out of full screen (the
       black screen), and leaving full screen closes the game. Now the button asks itself: the first press — «Sure? ↻»,
       the second — starts over; five seconds without it, and the button is as it was. ── */
{
  const LIVE = ['hasplay', 'over'];
  const draw23 = draw;
  draw = function () {
    const keep = board.classList.contains('live') ? LIVE.filter(c => board.classList.contains(c)) : [];
    draw23.apply(this, arguments);
    if (board.classList.contains('live')) keep.forEach(c => board.classList.add(c));
  };
  const O = $('tOver'), O0 = O.innerHTML;
  let sure = 0;
  /* the button keeps its width while it asks: a longer word wrapped the row of seven buttons (Charades) and moved it from under the finger */
  const calm = () => { clearTimeout(sure); sure = 0; O.innerHTML = O0; O.classList.remove('sure'); O.style.minWidth = ''; };
  O.onclick = () => {
    if (!sure) { O.style.minWidth = O.offsetWidth + 'px'; O.innerHTML = 'Sure? ↻'; O.classList.add('sure'); sure = setTimeout(calm, 5000); return; }
    calm(); score = [0, 0]; playBoard(cur); resetClock();
  };
  $('tClose').addEventListener('click', calm);
}
