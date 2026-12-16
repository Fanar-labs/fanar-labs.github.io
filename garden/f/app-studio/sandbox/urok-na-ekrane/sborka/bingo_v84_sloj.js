  /* ══ v84 (14.12): by the author's word of 14.12 on v83 — «может быть, тоже ее здесь оставить неактивной… будет создавать сразу понимание…
     cards printed, вопрос, и неактивная кнопка. Если карточки распечатал, то становится активной».
     «Cards printed? ▶ Play on the board» stands under Download from the start, grey; Download turns it on. No printer keeps its own Play. ══ */
  v77PrintPlay = function () {
    const r = $('v77Pr'); if (!r) return; const b = r.querySelector('button'), e = v78E(), ok = e ? !v71Short() && S.blankDl === v69Sig() : cardsInHand(), was = b.disabled;
    r.hidden = v79M() === 'hand'; b.disabled = !ok; r.classList.toggle('v84wait', !ok);
    r.title = ok ? '' : 'Turns on after “Download PDF”';
    b.title = ok ? 'The whole screen: it calls, keeps what was called and checks a card by its number (Esc to come back)' : r.title;
    if (ok && was && r.dataset.v84 === '1') { b.classList.remove('v84on'); void b.offsetWidth; b.classList.add('v84on'); }   /* it has just turned on: a glow */
    r.dataset.v84 = '1';
  };
  /* the panel of the cards window goes on under Download (a low screen, a tablet on its side): the last row fades */
  const v84More = () => { const p = document.querySelector('#pCenter .v76panel'), d = p && p.querySelector('.v76dlw'); if (d) d.classList.toggle('v84more', getComputedStyle(d).position === 'sticky' && p.scrollTop + p.clientHeight < p.scrollHeight - 6); };
  document.addEventListener('scroll', e => { if (e.target && e.target.classList && e.target.classList.contains('v76panel')) v84More(); }, true);
  addEventListener('resize', () => setTimeout(v84More, 200));
  { const p0 = v77PrintPlay; v77PrintPlay = function () { p0.apply(this, arguments); requestAnimationFrame(v84More); }; }
