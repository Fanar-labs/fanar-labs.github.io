  /* ══ v4.18 (02.12, the author's word for every page with material: «кнопка «Забрать себе на PowerPoint» тут тоже должна быть…
       это нужно внедрять сейчас везде, где возможно»; on Jeopardy: «Да, v4.18»): under the board the button names the file and its
       size — «⬇ PowerPoint · N slides» (narrower than 1280 px «⬇ PowerPoint», the size in its hint) — and one click downloads it (the home page's v7.27 does the same). The file view did not go:
       «Answer key…» next to it opens it on the answer key, and the slides can still be looked through there first. ══ */
  var PPBUSY = false;
  const nSlides = () => 2 + 2 * S.nc * S.nr + (hasFin() ? 3 : 0);   /* the title · the board · a question and its answer per square · the final: 3 */
  /* a key, no words: a word button here squeezed the game's name on the left into a narrow column (1440 px) */
  const KEYB = el('button', 'sbtn kbtn'); KEYB.type = 'button'; KEYB.id = 'keyBtn'; KEYB.hidden = true;
  KEYB.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 6l3 3"/><path d="M15 8l2 2"/></svg>';
  KEYB.title = 'The answer key (PDF), for you and not the class — or look through the PowerPoint slides before you download';
  KEYB.setAttribute('aria-label', 'Answer key');
  /* where it stands: on a wide screen (v4.17's side columns) — in the right column over the tips, with its words; narrower — a key in the bar */
  const keyHome = () => {
    if (document.documentElement.dataset.jside === '1') { KEYB.classList.remove('kbtn'); KEYB.innerHTML = KEYB.dataset.svg + '<span>Answer key…</span>'; JR.querySelector('.nrow').before(KEYB); }
    else { KEYB.classList.add('kbtn'); KEYB.innerHTML = KEYB.dataset.svg; $('dlBtn').after(KEYB); }
  };
  KEYB.dataset.svg = KEYB.innerHTML;
  new MutationObserver(() => { keyHome(); drawFoot(); }).observe(document.documentElement, {attributes: true, attributeFilter: ['data-jside']});
  keyHome();
  KEYB.addEventListener('click', () => { S.fmt = 'key'; save(); setView('file'); });
  async function ppNow() {
    if (PPBUSY) return;
    const b = $('dlBtn'), m = $('dlMsg');
    PPBUSY = true; b.disabled = true; b.innerHTML = DL + '<span>Making the slides…</span>';
    try { await saveFile(fname('.pptx'), await buildPptx()); if (m.classList.contains('ok')) doneSig.pptx = fsig(); }
    catch (e) { m.className = 'msg bad'; m.textContent = 'The slides could not be made. Try again.'; }
    finally { PPBUSY = false; drawFoot(); }
    const said = m.textContent;
    setTimeout(() => { if (m.textContent === said && VIEW === 'board') { m.textContent = ''; m.className = 'msg'; } }, 5000);
  }
