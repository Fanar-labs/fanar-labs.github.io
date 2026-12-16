/* ── v7.19: the width of the board, for its height (CSS can not take a height from the element's own width without aspect-ratio) ── */
{ const f=document.querySelector('.tool.first .pick .frame'),fw=()=>f.style.setProperty('--fw',f.clientWidth+'px');
  if(f){if(window.ResizeObserver)new ResizeObserver(fw).observe(f);fw()} }
