  /* ══ v4.17 (02.12, the author: «визуально увеличить поле»): on a wide screen (≥ 1280 px) the ready sets stand in a column left of the
       board, ★ Final ✎ and the line under the board (tips, 25 / 25) in a column right of it — the board grows into the freed lines.
       The nodes move, their listeners go with them; narrower, or another view (cover, file), — everything back where v4.16 had it ══ */
  const JL = el('div', 'jl'), JR = el('div', 'jr'), JRT = el('div', 'jrt');
  JR.append(JRT); $('gamev').before(JL); $('gamev').after(JR);
  const NROW = document.querySelector('.bact .nrow'), BACT = NROW.parentNode, TMORE = document.querySelector('.tbar .tmore'), PINFO = $('pInfo');
  const JMQ = matchMedia('(min-width: 1280px)');
  function jside() {
    const on = JMQ.matches && $('wall').dataset.view === 'board', now = document.documentElement.dataset.jside === '1';
    if (on === now) return;
    if (on) { JL.append($('tchips')); JRT.append(fe, finPen); JR.append(NROW); document.documentElement.dataset.jside = '1'; }
    else { TMORE.before($('tchips')); PINFO.before(fe, finPen); BACT.prepend(NROW); delete document.documentElement.dataset.jside; }
    if (POP) placePop();
  }
  JMQ.addEventListener('change', jside);
  new MutationObserver(jside).observe($('wall'), {attributes: true, attributeFilter: ['data-view']});
  jside();
